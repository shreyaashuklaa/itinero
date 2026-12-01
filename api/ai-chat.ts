import { GoogleGenAI, type Interactions } from '@google/genai';

interface VercelRequestLike {
  method?: string;
  body?: unknown;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface GroundedPlaceInput {
  id: string;
  slug: string;
  name: string;
  city: string;
  stateSlug: string;
  stateName: string;
  category: string;
  openingHours: string;
  visitDurationMin: number;
  entryFeeIndian: number;
  bestMonthsLabel: string;
  summary: string;
}

interface GroundedStayInput {
  id: string;
  name: string;
  city: string;
  stateName: string;
  type: string;
  tier: string;
  pricePerNightInr: number;
  neighborhood: string;
}

interface AiChatRequestBody {
  message?: string;
  history?: { role: 'user' | 'assistant'; text: string }[];
  context?: {
    currentPath?: string;
    activeStateSlug?: string;
    activePlaceSlug?: string;
    fromCity?: string;
    destinations?: string[];
    days?: number;
    budgetTier?: string;
    pace?: string;
  };
  grounding?: {
    places?: GroundedPlaceInput[];
    stays?: GroundedStayInput[];
    stateGuide?: {
      slug: string;
      name: string;
      tagline: string;
      bestMonthsLabel: string;
      airport: string;
      railhead: string;
      highways: string;
      foods: string[];
      weatherNote: string;
    };
  };
}

const GEMINI_TOOLS: Interactions.Tool[] = [
  {
    type: 'function',
    name: 'search_places',
    description:
      'Search curated Indian destinations by query, stateSlug, city, category, month (1-12), or freeOnly.',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        stateSlug: { type: 'string' },
        city: { type: 'string' },
        category: {
          type: 'string',
          enum: ['heritage', 'beaches', 'mountains', 'wildlife', 'spiritual', 'food', 'adventure', 'offbeat'],
        },
        month: { type: 'number' },
        freeOnly: { type: 'boolean' },
        limit: { type: 'number' },
      },
    },
  },
  {
    type: 'function',
    name: 'get_state_travel_guide',
    description: 'Fetch airport, railhead, highway, food, and weather details for a state or UT.',
    parameters: {
      type: 'object',
      properties: {
        state: { type: 'string' },
      },
      required: ['state'],
    },
  },
  {
    type: 'function',
    name: 'recommend_stays',
    description: 'Find matching hotels, inns, heritage palaces, or hostels in a city or state.',
    parameters: {
      type: 'object',
      properties: {
        location: { type: 'string' },
        budgetTier: { type: 'string', enum: ['budget', 'mid', 'premium'] },
        limit: { type: 'number' },
      },
    },
  },
  {
    type: 'function',
    name: 'generate_live_itinerary',
    description:
      'Build a timed day-by-day route and INR budget breakdown inside the Itinero Trip Planner.',
    parameters: {
      type: 'object',
      properties: {
        fromCity: { type: 'string' },
        destination: { type: 'string' },
        days: { type: 'number' },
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
    description: 'Bookmark a place into Saved Places when the user asks to save it.',
    parameters: {
      type: 'object',
      properties: {
        placeQuery: { type: 'string' },
      },
      required: ['placeQuery'],
    },
  },
];

function summarizeGroundedToolResult(
  name: string,
  args: Record<string, unknown>,
  grounding: AiChatRequestBody['grounding']
): string {
  const places = grounding?.places ?? [];
  const stays = grounding?.stays ?? [];
  const stateGuide = grounding?.stateGuide;

  if (name === 'search_places') {
    const cityFilter = String(args.city || '').toLowerCase();
    const catFilter = String(args.category || '').toLowerCase();
    const freeOnly = Boolean(args.freeOnly);
    const filtered = places.filter((p) => {
      if (cityFilter && !p.city.toLowerCase().includes(cityFilter)) return false;
      if (catFilter && p.category !== catFilter) return false;
      if (freeOnly && p.entryFeeIndian !== 0) return false;
      return true;
    });
    const list = (filtered.length > 0 ? filtered : places).slice(0, 6);
    return JSON.stringify({
      matchedCount: list.length,
      places: list,
    });
  }

  if (name === 'get_state_travel_guide') {
    return JSON.stringify(stateGuide ?? { note: 'State guide loaded cleanly in UI.' });
  }

  if (name === 'recommend_stays') {
    return JSON.stringify({
      stays: stays.slice(0, 4),
    });
  }

  if (name === 'generate_live_itinerary') {
    return JSON.stringify({
      status: 'scheduled',
      destination: args.destination,
      days: args.days ?? 3,
      availableStopsSample: places.slice(0, 8).map((p) => ({
        name: p.name,
        city: p.city,
        hours: p.openingHours,
        feeInr: p.entryFeeIndian,
      })),
    });
  }

  if (name === 'save_place_bookmark') {
    return JSON.stringify({ saved: true, query: args.placeQuery });
  }

  return JSON.stringify({ ok: true });
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(200).json({ configured: false });
    return;
  }

  const body = (req.body ?? {}) as AiChatRequestBody;
  const userMessage = String(body.message ?? '').trim();
  if (!userMessage) {
    res.status(400).json({ error: 'Missing message' });
    return;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const historySteps: Interactions.Step[] = (body.history ?? []).slice(-6).map((turn) => ({
      type: turn.role === 'user' ? 'user_input' : 'model_output',
      content: [{ type: 'text', text: turn.text }],
    })) as Interactions.Step[];

    const groundingSummary = JSON.stringify({
      activeContext: body.context ?? {},
      retrievedPlaces: body.grounding?.places ?? [],
      retrievedStays: body.grounding?.stays ?? [],
      stateGuide: body.grounding?.stateGuide ?? null,
    });

    const systemInstruction = [
      'You are Itinero AI, an editorial India travel concierge inside the Itinero web app.',
      'Only cite places, opening hours, entry fees (INR), stays, airports, railheads, and dishes present in the Grounded Catalog Context or returned by tools. Never invent attractions.',
      'Call tools proactively whenever the user asks to plan a trip/itinerary, find places, check stays, ask how to reach a state, or bookmark a destination.',
      'Keep replies concise, practical, and warm (bulleted highlights + clear next step). Remember UI cards render automatically alongside your answer.',
    ].join(' ');

    const conversation: Interactions.Step[] = [
      ...historySteps,
      {
        type: 'user_input',
        content: [
          {
            type: 'text',
            text: `Grounded Catalog Context:\n${groundingSummary}\n\nTraveler question:\n${userMessage}`,
          },
        ],
      },
    ];

    const executedActions: { name: string; arguments: Record<string, unknown> }[] = [];

    let response = await ai.interactions.create({
      model: 'gemini-3.8-flash',
      system_instruction: systemInstruction,
      input: conversation,
      tools: GEMINI_TOOLS,
    });

    for (let round = 0; round < 2; round++) {
      const steps = response.steps ?? [];
      const calls = steps.filter((s) => s.type === 'function_call');
      if (calls.length === 0) break;

      conversation.push(...steps);
      for (const call of calls) {
        if (call.type !== 'function_call') continue;
        const toolName = call.name ?? 'search_places';
        const args = (call.arguments ?? {}) as Record<string, unknown>;
        executedActions.push({ name: toolName, arguments: args });

        conversation.push({
          type: 'function_result',
          name: toolName,
          call_id: call.id ?? `${toolName}-${round}`,
          result: summarizeGroundedToolResult(toolName, args, body.grounding),
        });
      }

      response = await ai.interactions.create({
        model: 'gemini-3.8-flash',
        system_instruction: systemInstruction,
        input: conversation,
        tools: GEMINI_TOOLS,
      });
    }

    const replyText =
      (typeof response.output_text === 'string' && response.output_text.trim()) ||
      'Here are verified recommendations and actions grounded in our India catalog.';

    res.status(200).json({
      configured: true,
      mode: 'gemini',
      reply: replyText,
      actions: executedActions,
    });
  } catch (err) {
    console.error('[api/ai-chat] Gemini fallback trigger:', err);
    res.status(200).json({ configured: false });
  }
}
