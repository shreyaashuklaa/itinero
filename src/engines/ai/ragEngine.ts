import { ALL_PLACES_CATALOG } from '@/data/placesCatalog';
import { FEATURED_PLACES } from '@/data/featuredPlaces';
import { CURATED_STAYS, EXTRA_HUB_PLACES, type StayRecommendation } from '@/data/staysAndHubs';
import { STATE_EDITORIAL_GUIDES } from '@/data/catalog/stateGuides';
import { INDIA_REGIONS } from '@/lib/regions';
import type { Place, PlaceCategory } from '@/types/place';
import type { RagPlaceFilter, StateGuideSummary } from '@/types/ai';
import type { BudgetTier } from '@/types/planner';

const MONTH_KEYWORDS: Record<string, number> = {
  january: 1,
  jan: 1,
  february: 2,
  feb: 2,
  march: 3,
  mar: 3,
  april: 4,
  apr: 4,
  may: 5,
  june: 6,
  jun: 6,
  july: 7,
  jul: 7,
  august: 8,
  aug: 8,
  september: 9,
  sep: 9,
  sept: 9,
  october: 10,
  oct: 10,
  november: 11,
  nov: 11,
  december: 12,
  dec: 12,
};

const SYNONYM_MAP: Record<string, string[]> = {
  fort: ['heritage', 'citadel', 'palace', 'mahal', 'qila'],
  temple: ['spiritual', 'ghat', 'shrine', 'monastery', 'mosque', 'church', 'gurudwara'],
  beach: ['beaches', 'coast', 'island', 'cove', 'lagoon', 'reef'],
  mountain: ['mountains', 'hill', 'pass', 'glacier', 'tea', 'valley', 'peak', 'snow'],
  hills: ['mountains', 'tea', 'mist', 'ridge', 'viewpoint'],
  trek: ['adventure', 'peak', 'trail', 'rapids', 'canyon'],
  waterfall: ['adventure', 'offbeat', 'falls', 'cascade'],
  safari: ['wildlife', 'tiger', 'national park', 'bird', 'sanctuary', 'reserve'],
  food: ['food', 'chaat', 'thali', 'bazaar', 'market', 'biryani', 'sadya', 'dosa', 'street'],
  backwaters: ['offbeat', 'kerala', 'alappuzha', 'kumarakom', 'houseboat'],
  cheap: ['free', 'budget'],
  free: ['free'],
  winter: ['october', 'november', 'december', 'january', 'february'],
  monsoon: ['july', 'august', 'september'],
  summer: ['april', 'may', 'june'],
};

const CATEGORY_HINTS: { category: PlaceCategory; words: string[] }[] = [
  { category: 'heritage', words: ['heritage', 'fort', 'palace', 'tomb', 'museum', 'monument', 'ruins', 'unesco'] },
  { category: 'beaches', words: ['beach', 'beaches', 'island', 'coast', 'snorkeling', 'lagoon', 'sea'] },
  { category: 'mountains', words: ['mountain', 'mountains', 'hill', 'hills', 'pass', 'snow', 'tea', 'valley', 'alp'] },
  { category: 'wildlife', words: ['wildlife', 'safari', 'tiger', 'bird', 'national park', 'reserve', 'rhino'] },
  { category: 'spiritual', words: ['spiritual', 'temple', 'ghat', 'aarti', 'monastery', 'gurudwara', 'mosque', 'shrine'] },
  { category: 'food', words: ['food', 'eat', 'cuisine', 'street food', 'market', 'bazaar', 'chaat', 'thali', 'coffee'] },
  { category: 'adventure', words: ['adventure', 'trek', 'rafting', 'waterfall', 'falls', 'paragliding', 'cave'] },
  { category: 'offbeat', words: ['offbeat', 'hidden', 'quiet', 'bridge', 'village', 'backwaters', 'crater'] },
];

let cachedCorpus: Place[] | null = null;

/**
 * Returns the deduplicated, full-India place corpus across catalog, featured highlights,
 * and major transit hub landmarks.
 */
export function getFullPlaceCorpus(): Place[] {
  if (cachedCorpus) return cachedCorpus;

  const byKey = new Map<string, Place>();
  for (const p of [...FEATURED_PLACES, ...EXTRA_HUB_PLACES, ...ALL_PLACES_CATALOG]) {
    const key = `${p.name.toLowerCase()}|${p.stateSlug}`;
    if (!byKey.has(key)) {
      byKey.set(key, p);
    }
  }
  cachedCorpus = Array.from(byKey.values());
  return cachedCorpus;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

function expandTokens(tokens: string[]): string[] {
  const expanded = new Set<string>(tokens);
  for (const token of tokens) {
    const syns = SYNONYM_MAP[token];
    if (syns) {
      for (const s of syns) expanded.add(s);
    }
  }
  return Array.from(expanded);
}

export function detectStateSlugFromText(text: string): string | undefined {
  const lower = text.toLowerCase();
  for (const region of INDIA_REGIONS) {
    if (
      lower.includes(region.name.toLowerCase()) ||
      lower.includes(region.slug.replace(/-/g, ' ')) ||
      lower.includes(region.capital.toLowerCase())
    ) {
      return region.slug;
    }
  }
  // Check major travel hubs / city names present in our catalog
  const corpus = getFullPlaceCorpus();
  for (const place of corpus) {
    if (place.city.length >= 4 && lower.includes(place.city.toLowerCase())) {
      return place.stateSlug;
    }
  }
  return undefined;
}

export function detectCityFromText(text: string): string | undefined {
  const lower = text.toLowerCase();
  const corpus = getFullPlaceCorpus();
  const seenCities = new Set<string>();
  for (const p of corpus) {
    if (!seenCities.has(p.city)) {
      seenCities.add(p.city);
      if (p.city.length >= 3 && new RegExp(`\\b${p.city.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(lower)) {
        return p.city;
      }
    }
  }
  return undefined;
}

export function detectMonthFromText(text: string): number | undefined {
  const lower = text.toLowerCase();
  for (const [label, num] of Object.entries(MONTH_KEYWORDS)) {
    if (new RegExp(`\\b${label}\\b`).test(lower)) return num;
  }
  if (lower.includes('right now') || lower.includes('this month')) {
    return new Date().getMonth() + 1;
  }
  return undefined;
}

export function detectCategoryFromText(text: string): PlaceCategory | undefined {
  const lower = text.toLowerCase();
  for (const hint of CATEGORY_HINTS) {
    if (hint.words.some((w) => lower.includes(w))) {
      return hint.category;
    }
  }
  return undefined;
}

/**
 * Grounded Hybrid RAG retrieval over 550+ Indian destinations.
 * Combines hard structured constraints with weighted lexical + semantic field scoring.
 */
export function retrievePlacesRag(filter: RagPlaceFilter): Place[] {
  const corpus = getFullPlaceCorpus();
  const rawTokens = filter.query ? tokenize(filter.query) : [];
  const terms = expandTokens(rawTokens);

  const scored: { place: Place; score: number }[] = [];

  for (const place of corpus) {
    if (filter.stateSlug && place.stateSlug !== filter.stateSlug) continue;
    if (filter.city && !place.city.toLowerCase().includes(filter.city.toLowerCase())) continue;
    if (filter.category && place.category !== filter.category) continue;
    if (filter.month && !place.bestMonths.includes(filter.month)) continue;
    if (filter.freeOnly && place.entryFeeIndian !== 0) continue;
    if (filter.maxFeeInr !== undefined && place.entryFeeIndian > filter.maxFeeInr) continue;

    let score = 1;
    const nameLower = place.name.toLowerCase();
    const cityLower = place.city.toLowerCase();
    const stateLower = place.stateName.toLowerCase();
    const haystack = `${nameLower} ${cityLower} ${stateLower} ${place.category} ${place.summary.toLowerCase()} ${place.tips.join(' ').toLowerCase()}`;

    for (const term of terms) {
      if (nameLower.includes(term)) score += 6;
      if (cityLower.includes(term)) score += 5;
      if (stateLower.includes(term)) score += 4;
      if (place.category === term) score += 3.5;
      if (haystack.includes(term)) score += 1.5;
    }

    if (filter.query && nameLower.includes(filter.query.toLowerCase().trim())) {
      score += 10;
    }

    // Prefer featured places slightly when scores tie
    if (FEATURED_PLACES.some((f) => f.id === place.id)) {
      score += 0.5;
    }

    scored.push({ place, score });
  }

  scored.sort((a, b) => b.score - a.score);

  const unique: Place[] = [];
  const seenKeys = new Set<string>();
  const targetLimit = filter.limit ?? 6;

  for (const { place } of scored) {
    const stem = place.name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 12);
    const dedupeKey = `${place.city.toLowerCase()}|${stem}`;
    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);
    unique.push(place);
    if (unique.length >= targetLimit) break;
  }

  return unique;
}

/**
 * Retrieves an editorial state guide grounded in our 36-state/UT knowledge base.
 */
export function retrieveStateGuideRag(stateSlugOrName: string): StateGuideSummary | undefined {
  const lower = stateSlugOrName.toLowerCase().trim();
  const region = INDIA_REGIONS.find(
    (r) =>
      r.slug === lower ||
      r.name.toLowerCase() === lower ||
      r.capital.toLowerCase() === lower ||
      r.name.toLowerCase().includes(lower)
  );
  if (!region) return undefined;

  const guide = STATE_EDITORIAL_GUIDES[region.slug];
  if (!guide) return undefined;

  return {
    slug: region.slug,
    name: region.name,
    tagline: region.tagline,
    bestMonthsLabel: region.bestSeasonLabel,
    airport: guide.airport,
    railhead: guide.railhead,
    highways: guide.highways,
    foods: executedFoodsFallback(guide.foods),
    weatherNote: guide.weatherNote,
  };
}

function executedFoodsFallback(foods: string[]): string[] {
  return foods;
}

/**
 * Retrieves verified stays & inns matched by city, state, and planner budget tier.
 */
export function retrieveStaysRag(
  cityOrState: string | undefined,
  budgetTier: BudgetTier = 'mid',
  limit = 4
): StayRecommendation[] {
  const mappedTier =
    budgetTier === 'premium' ? 'luxury' : budgetTier === 'budget' ? 'budget' : 'medium';
  const queryLower = cityOrState?.toLowerCase().trim() ?? '';

  const scored = CURATED_STAYS.map((stay) => {
    let score = 0;
    if (queryLower) {
      if (stay.city.toLowerCase().includes(queryLower)) score += 8;
      if (stay.stateName.toLowerCase().includes(queryLower)) score += 5;
      if (stay.neighborhood.toLowerCase().includes(queryLower)) score += 3;
    } else {
      score += 2;
    }

    if (stay.tier === mappedTier) score += 4;
    else if (stay.tier === 'medium') score += 1;

    return { stay, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return CURATED_STAYS.filter((s) => s.tier === mappedTier).slice(0, limit);
  }
  return scored.slice(0, limit).map((s) => s.stay);
}
