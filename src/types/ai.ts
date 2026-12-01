import type { Place, PlaceCategory } from '@/types/place';
import type { GeneratedItinerary, PlannerInput } from '@/types/planner';
import type { StayRecommendation } from '@/data/staysAndHubs';

export interface AgentToolTrace {
  tool: string;
  label: string;
  summary: string;
}

export interface TripBudgetBreakdown {
  stayInr: number;
  foodInr: number;
  transitInr: number;
  ticketsInr: number;
  bufferInr: number;
  totalInr: number;
  perPersonInr: number;
  recommendedDailyInr: number;
}

export interface StateGuideSummary {
  slug: string;
  name: string;
  tagline: string;
  bestMonthsLabel: string;
  airport: string;
  railhead: string;
  highways: string;
  foods: string[];
  weatherNote: string;
}

export interface AiChatHistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface AiConciergeContext {
  currentPath: string;
  activeStateSlug?: string;
  activePlaceSlug?: string;
  fromCity: string;
  destinations: string[];
  days: number;
  nights: number;
  budgetTier: PlannerInput['budgetTier'];
  pace: PlannerInput['pace'];
  travellers: PlannerInput['travellers'];
  favoriteIds: string[];
}

export interface AiConciergeResponse {
  mode: 'gemini' | 'local-rag';
  reply: string;
  toolTraces: AgentToolTrace[];
  places: Place[];
  stays: StayRecommendation[];
  stateGuide?: StateGuideSummary;
  generatedItinerary?: GeneratedItinerary;
  budgetEstimate?: TripBudgetBreakdown;
  savedPlaceIds?: string[];
  followUps: string[];
}

export interface RagPlaceFilter {
  query?: string;
  stateSlug?: string;
  city?: string;
  category?: PlaceCategory;
  month?: number;
  freeOnly?: boolean;
  maxFeeInr?: number;
  limit?: number;
}
