import type { Place, PlaceCategory } from '@/types/place';
import type { BudgetTier, GeneratedItinerary, PaceMode, TravelMode } from '@/types/planner';
import type {
  AgentToolTrace,
  AiConciergeContext,
  StateGuideSummary,
  TripBudgetBreakdown,
} from '@/types/ai';
import type { StayRecommendation } from '@/data/staysAndHubs';
import { generateItinerary } from '@/engines/planner';
import { estimateTripBudget } from '@/engines/ai/budgetEngine';
import {
  detectCategoryFromText,
  detectCityFromText,
  detectMonthFromText,
  detectStateSlugFromText,
  getFullPlaceCorpus,
  retrievePlacesRag,
  retrieveStateGuideRag,
  retrieveStaysRag,
} from '@/engines/ai/ragEngine';
import { INDIA_REGIONS } from '@/lib/regions';

export interface AgentActionRequest {
  name: string;
  arguments: Record<string, unknown>;
}

export interface ExecutedAgentState {
  toolTraces: AgentToolTrace[];
  places: Place[];
  stays: StayRecommendation[];
  stateGuide?: StateGuideSummary;
  generatedItinerary?: GeneratedItinerary;
  budgetEstimate?: TripBudgetBreakdown;
  savedPlaceIds: string[];
  narratives: string[];
}

export const AGENT_TOOL_SCHEMAS = [
  {
    type: 'function',
    name: 'search_places',
    description:
      'Search the 551+ curated Indian destinations catalog by query, state slug, city, vibe category, travel month (1-12), or budget fee limit.',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search terms like fort, tea hills, waterfall, market, etc.' },
        stateSlug: { type: 'string', description: 'State/UT kebab-case slug like rajasthan, kerala, ladakh.' },
        city: { type: 'string', description: 'City name like Jaipur, Kochi, Varanasi.' },
        category: {
          type: 'string',
          enum: ['heritage', 'beaches', 'mountains', 'wildlife', 'spiritual', 'food', 'adventure', 'offbeat'],
        },
        month: { type: 'number', description: 'Month number 1-12 for best-season filtering.' },
        freeOnly: { type: 'boolean', description: 'If true, only free-entry attractions.' },
        limit: { type: 'number', description: 'Maximum places to return (default 6).' },
      },
    },
  },
  {
    type: 'function',
    name: 'get_state_travel_guide',
    description: 'Fetch editorial travel logistics for an Indian state or union territory: airports, railhead, highways, foods, and climate.',
    parameters: {
      type: 'object',
      properties: {
        state: { type: 'string', description: 'State name or slug, e.g. kerala, Rajasthan, himachal-pradesh.' },
      },
      required: ['state'],
    },
  },
  {
    type: 'function',
    name: 'recommend_stays',
    description: 'Find curated Indian hotels, heritage havelis, boutique inns, homestays, or hostels matching destination and budget tier.',
    parameters: {
      type: 'object',
      properties: {
        location: { type: 'string', description: 'City or state name.' },
        budgetTier: { type: 'string', enum: ['budget', 'mid', 'premium'] },
        limit: { type: 'number' },
      },
    },
  },
  {
    type: 'function',
    name: 'generate_live_itinerary',
    description:
      'Build a timed day-by-day route and INR budget breakdown using Itinero Planner Engine for the consumer to inspect and load into /planner.',
    parameters: {
      type: 'object',
      properties: {
        fromCity: { type: 'string', description: 'Starting city such as New Delhi, Mumbai, Bengaluru.' },
        destination: { type: 'string', description: 'Target city or state such as Jaipur, Kerala, Udaipur, Goa.' },
        days: { type: 'number', description: 'Number of trip days (1-10).' },
        pace: { type: 'string', enum: ['relaxed', 'normal', 'packed'] },
        budgetTier: { type: 'string', enum: ['budget', 'mid', 'premium'] },
        travelMode: { type: 'string', enum: ['car', 'train', 'bus', 'flight'] },
        category: {
          type: 'string',
          enum: ['heritage', 'beaches', 'mountains', 'wildlife', 'spiritual', 'food', 'adventure', 'offbeat'],
        },
      },
      required: ['destination'],
    },
  },
  {
    type: 'function',
    name: 'save_place_bookmark',
    description: 'Save a specific place by name or slug into the traveler Saved Places shortlist.',
    parameters: {
      type: 'object',
      properties: {
        placeQuery: { type: 'string', description: 'Exact place name or slug to save.' },
      },
      required: ['placeQuery'],
    },
  },
] as const;

export async function runAgentActions(
  actions: AgentActionRequest[],
  ctx: AiConciergeContext,
  toggleFavorite?: (placeId: string) => Promise<void>
): Promise<ExecutedAgentState> {
  const state: ExecutedAgentState = {
    toolTraces: [],
    places: [],
    stays: [],
    savedPlaceIds: [],
    narratives: [],
  };

  const seenPlaceIds = new Set<string>();
  const seenStayIds = new Set<string>();

  for (const action of actions) {
    const args = action.arguments ?? {};

    if (action.name === 'search_places') {
      const category = args.category as PlaceCategory | undefined;
      const stateSlug =
        (args.stateSlug as string | undefined) ||
        (args.state as string | undefined) ||
        undefined;

      const matches = retrievePlacesRag({
        query: args.query as string | undefined,
        stateSlug,
        city: args.city as string | undefined,
        category,
        month: typeof args.month === 'number' ? args.month : undefined,
        freeOnly: Boolean(args.freeOnly),
        limit: typeof args.limit === 'number' ? Math.min(8, Math.max(1, args.limit)) : 5,
      });

      for (const p of matches) {
        if (!seenPlaceIds.has(p.id)) {
          seenPlaceIds.add(p.id);
          state.places.push(p);
        }
      }

      state.toolTraces.push({
        tool: 'search_places',
        label: 'Catalog RAG Search',
        summary: `Matched ${matches.length} curated Indian spots`,
      });
    } else if (action.name === 'get_state_travel_guide') {
      const target = String(args.state || ctx.activeStateSlug || 'rajasthan');
      const guide = retrieveStateGuideRag(target);
      if (guide) {
        state.stateGuide = guide;
        state.toolTraces.push({
          tool: 'get_state_travel_guide',
          label: `${guide.name} Guide`,
          summary: `Loaded airports, railheads, weather & ${guide.foods.length} local dishes`,
        });
      }
    } else if (action.name === 'recommend_stays') {
      const location = (args.location as string | undefined) || ctx.destinations[0];
      const tier = (args.budgetTier as BudgetTier | undefined) || ctx.budgetTier;
      const stays = retrieveStaysRag(location, tier, typeof args.limit === 'number' ? args.limit : 3);
      for (const stay of stays) {
        if (!seenStayIds.has(stay.id)) {
          seenStayIds.add(stay.id);
          state.stays.push(stay);
        }
      }
      state.toolTraces.push({
        tool: 'recommend_stays',
        label: 'Stays & Inns Matcher',
        summary: `Selected ${stays.length} ${tier === 'premium' ? 'premium' : tier} stays near ${location || 'your route'}`,
      });
    } else if (action.name === 'generate_live_itinerary') {
      const destinationRaw = String(args.destination || ctx.destinations[0] || 'Jaipur');
      const days = Math.max(1, Math.min(10, Number(args.days || ctx.days || 3)));
      const nights = Math.max(0, days - 1);
      const fromCity = String(args.fromCity || ctx.fromCity || 'New Delhi');
      const pace = (args.pace as PaceMode | undefined) || ctx.pace || 'normal';
      const budgetTier = (args.budgetTier as BudgetTier | undefined) || ctx.budgetTier || 'mid';
      const travelMode = (args.travelMode as TravelMode | undefined) || 'car';
      const category = args.category as PlaceCategory | undefined;

      const resolvedStateSlug = detectStateSlugFromText(destinationRaw);
      const regionMatch = INDIA_REGIONS.find((r) => r.slug === resolvedStateSlug);
      const citySearch =
        regionMatch && destinationRaw.toLowerCase() === regionMatch.name.toLowerCase()
          ? undefined
          : destinationRaw;

      let candidates = retrievePlacesRag({
        query: destinationRaw,
        stateSlug: resolvedStateSlug,
        city: citySearch,
        category,
        limit: Math.max(days * 4, 10),
      });

      if (candidates.length < days * 2 && resolvedStateSlug) {
        candidates = retrievePlacesRag({
          stateSlug: resolvedStateSlug,
          category,
          limit: Math.max(days * 4, 12),
        });
      }

      if (candidates.length === 0) {
        candidates = getFullPlaceCorpus().slice(0, days * 3);
      }

      const itinerary = generateItinerary(
        {
          fromCity,
          destinations: [destinationRaw],
          days,
          nights,
          travellers: ctx.travellers,
          budgetTier,
          pace,
          travelMode,
          interests: category ? [category] : [],
        },
        candidates
      );

      const matchedStays = retrieveStaysRag(destinationRaw, budgetTier, 2);
      const budget = estimateTripBudget(itinerary, ctx.travellers, budgetTier, matchedStays);

      state.generatedItinerary = itinerary;
      state.budgetEstimate = budget;

      for (const stay of matchedStays) {
        if (!seenStayIds.has(stay.id)) {
          seenStayIds.add(stay.id);
          state.stays.push(stay);
        }
      }
      for (const p of candidates.slice(0, 4)) {
        if (!seenPlaceIds.has(p.id)) {
          seenPlaceIds.add(p.id);
          state.places.push(p);
        }
      }

      state.toolTraces.push({
        tool: 'generate_live_itinerary',
        label: 'Stage 5 Route & Budget Engine',
        summary: `Built ${itinerary.daysCount}D/${itinerary.nightsCount}N ${destinationRaw} plan (~₹${budget.totalInr.toLocaleString('en-IN')})`,
      });
    } else if (action.name === 'save_place_bookmark') {
      const placeQuery = String(args.placeQuery || '');
      const matches = retrievePlacesRag({ query: placeQuery, limit: 1 });
      const target = matches[0];
      if (target) {
        if (toggleFavorite && !ctx.favoriteIds.includes(target.id)) {
          await toggleFavorite(target.id);
        }
        state.savedPlaceIds.push(target.id);
        if (!seenPlaceIds.has(target.id)) {
          seenPlaceIds.add(target.id);
          state.places.push(target);
        }
        state.toolTraces.push({
          tool: 'save_place_bookmark',
          label: 'Bookmarks Updated',
          summary: `Saved ${target.name} to /saved`,
        });
      }
    }
  }

  return state;
}

function stripFromClause(text: string): string {
  return text
    .replace(/\bfrom\s+[a-zA-Z\s]{2,24}(?=\s+(?:with|for|under|on|in|by|at|to)\b|$)/gi, '')
    .trim();
}

/**
 * Infers structured agent actions locally when offline or when running without a Gemini key.
 */
export function planLocalAgentActions(
  message: string,
  ctx: AiConciergeContext
): AgentActionRequest[] {
  const lower = message.toLowerCase();
  const actions: AgentActionRequest[] = [];

  const fromMatch = message.match(
    /\bfrom\s+([A-Z][a-zA-Z\s]{2,20})(?=\s+(?:with|for|under|on|in|by|at|to)\b|$)/i
  );
  const fromCity = fromMatch?.[1]?.trim() || ctx.fromCity || 'New Delhi';

  const destinationScope = stripFromClause(message) || message;
  const detectedState =
    detectStateSlugFromText(destinationScope) ||
    ctx.activeStateSlug ||
    detectStateSlugFromText(ctx.destinations[0] ?? '');
  const detectedCity = detectCityFromText(destinationScope);
  const detectedCategory = detectCategoryFromText(destinationScope);
  const detectedMonth = detectMonthFromText(destinationScope);
  const freeOnly = lower.includes('free') || lower.includes('no entry fee');

  const daysMatch = lower.match(/(\d{1,2})\s*(?:day|days|d\b)/);
  const requestedDays = daysMatch ? Math.max(1, Math.min(10, Number(daysMatch[1]))) : ctx.days || 3;

  let budgetTier: BudgetTier = ctx.budgetTier || 'mid';
  if (lower.includes('budget') || lower.includes('cheap') || lower.includes('backpack')) {
    budgetTier = 'budget';
  } else if (lower.includes('luxury') || lower.includes('premium') || lower.includes('5 star')) {
    budgetTier = 'premium';
  }

  let pace: PaceMode = ctx.pace || 'normal';
  if (lower.includes('relaxed') || lower.includes('slow')) pace = 'relaxed';
  else if (lower.includes('packed') || lower.includes('fast')) pace = 'packed';

  // Bookmark command
  if (/\bsave\b|\bbookmark\b|\bshortlist\b/.test(lower)) {
    const cleaned = message
      .replace(/save|bookmark|shortlist|this|place|to my|saved|please/gi, '')
      .trim();
    const targetName =
      cleaned ||
      (ctx.activePlaceSlug ? ctx.activePlaceSlug.replace(/-/g, ' ') : undefined);
    if (targetName) {
      actions.push({ name: 'save_place_bookmark', arguments: { placeQuery: targetName } });
    }
  }

  // Trip / itinerary planning intent
  const wantsPlan =
    /\bplan\b|\bitinerary\b|\bschedule\b|\broute\b|\btrip\b|\bday\s*by\s*day\b|\bweekend\b/.test(lower);

  if (wantsPlan) {
    const regionName = detectedState
      ? INDIA_REGIONS.find((r) => r.slug === detectedState)?.name
      : undefined;
    const destination = detectedCity || regionName || ctx.destinations[0] || 'Jaipur';
    actions.push({
      name: 'generate_live_itinerary',
      arguments: {
        fromCity,
        destination,
        days: requestedDays,
        pace,
        budgetTier,
        category: detectedCategory,
      },
    });
  }

  // Logistics / state guide intent
  const wantsGuide =
    /\breach\b|\bairport\b|\btrain\b|\brail\b|\bhighway\b|\bfood\b|\bweather\b|\bbest time\b|\bclimate\b|\bseason\b/.test(
      lower
    );
  if ((wantsGuide || wantsPlan) && detectedState) {
    actions.push({
      name: 'get_state_travel_guide',
      arguments: { state: detectedState },
    });
  }

  // Stays intent
  const wantsStays =
    /\bstay\b|\bstays\b|\bhotel\b|\binn\b|\bhostel\b|\bhomestay\b|\bresort\b|\baccommodation\b/.test(
      lower
    );
  if (wantsStays) {
    const regionName = detectedState
      ? INDIA_REGIONS.find((r) => r.slug === detectedState)?.name
      : undefined;
    actions.push({
      name: 'recommend_stays',
      arguments: {
        location: detectedCity || regionName || ctx.destinations[0] || 'Jaipur',
        budgetTier,
        limit: 3,
      },
    });
  }

  // General or place discovery fallback (always helpful if no plan already fetched enough places)
  if (!wantsPlan) {
    actions.push({
      name: 'search_places',
      arguments: {
        query: message,
        stateSlug: detectedState,
        city: detectedCity,
        category: detectedCategory,
        month: detectedMonth,
        freeOnly,
        limit: 5,
      },
    });
  }

  return actions;
}

/**
 * Builds a compact grounded RAG context packet to send to Vercel's Gemini API endpoint
 * so the LLM reasons strictly over real Itinero catalog data without inventing facts.
 */
export function buildServerGroundingPacket(message: string, ctx: AiConciergeContext) {
  const destinationScope = stripFromClause(message) || message;
  const detectedState =
    detectStateSlugFromText(destinationScope) ||
    ctx.activeStateSlug ||
    detectStateSlugFromText(ctx.destinations[0] ?? '');
  const detectedCity = detectCityFromText(destinationScope);
  const detectedCategory = detectCategoryFromText(destinationScope);
  const detectedMonth = detectMonthFromText(destinationScope);

  const primaryPlaces = retrievePlacesRag({
    query: message,
    stateSlug: detectedState,
    city: detectedCity,
    category: detectedCategory,
    month: detectedMonth,
    limit: 10,
  });

  const broadPlaces =
    primaryPlaces.length < 6
      ? retrievePlacesRag({ query: message, limit: 8 })
      : [];

  const mergedPlaces = Array.from(
    new Map([...primaryPlaces, ...broadPlaces].map((p) => [p.id, p])).values()
  ).slice(0, 12);

  const stateGuide = detectedState ? retrieveStateGuideRag(detectedState) : undefined;
  const stays = retrieveStaysRag(
    detectedCity || stateGuide?.name || ctx.destinations[0],
    ctx.budgetTier,
    4
  );

  return {
    places: mergedPlaces.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      city: p.city,
      stateSlug: p.stateSlug,
      stateName: p.stateName,
      category: p.category,
      openingHours: p.openingHours,
      visitDurationMin: p.visitDurationMin,
      entryFeeIndian: p.entryFeeIndian,
      bestMonthsLabel: p.bestMonthsLabel,
      summary: p.summary,
    })),
    stays: stays.map((s) => ({
      id: s.id,
      name: s.name,
      city: s.city,
      stateName: s.stateName,
      type: s.type,
      tier: s.tier,
      pricePerNightInr: s.pricePerNightInr,
      neighborhood: s.neighborhood,
    })),
    stateGuide,
  };
}
