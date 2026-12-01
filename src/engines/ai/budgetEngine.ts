import type { BudgetTier, GeneratedItinerary, TravelMode, TravellerConfig } from '@/types/planner';
import type { TripBudgetBreakdown } from '@/types/ai';
import type { StayRecommendation } from '@/data/staysAndHubs';

const TIER_DAILY_STAY_PER_ROOM: Record<BudgetTier, number> = {
  budget: 1400,
  mid: 3800,
  premium: 9800,
  custom: 4200,
};

const TIER_DAILY_FOOD_PER_ADULT: Record<BudgetTier, number> = {
  budget: 550,
  mid: 1200,
  premium: 2600,
  custom: 1300,
};

const MODE_PER_KM_INR: Record<TravelMode, number> = {
  car: 14,
  bus: 3,
  train: 2,
  flight: 12,
};

const MODE_INTERCITY_BASE_PER_PERSON: Record<TravelMode, number> = {
  car: 1800,
  bus: 950,
  train: 1100,
  flight: 5400,
};

/**
 * Computes an itemized, offline-capable INR budget breakdown using real attraction
 * entry fees, distance totals from scheduled legs, traveller count, and stay tier.
 */
export function estimateTripBudget(
  itinerary: GeneratedItinerary,
  travellers: TravellerConfig,
  budgetTier: BudgetTier,
  matchedStays: StayRecommendation[] = []
): TripBudgetBreakdown {
  const adults = Math.max(1, travellers.adults);
  const kids = Math.max(0, travellers.kids);
  const headcount = adults + kids * 0.65;
  const effectivePeople = Math.max(1, Math.round(adults + kids));
  const rooms = Math.max(1, Math.ceil((adults + kids * 0.5) / 2));

  const nightlyRate =
    matchedStays.length > 0
      ? Math.round(
          matchedStays.reduce((sum, s) => sum + s.pricePerNightInr, 0) / matchedStays.length
        )
      : TIER_DAILY_STAY_PER_ROOM[budgetTier];

  const stayInr = Math.max(0, itinerary.nightsCount) * nightlyRate * rooms;

  const foodInr = Math.round(
    itinerary.daysCount * TIER_DAILY_FOOD_PER_ADULT[budgetTier] * headcount
  );

  let totalLocalKm = 0;
  let ticketsInr = 0;

  for (const day of itinerary.days) {
    totalLocalKm += day.totalDistanceKm;
    for (const slot of day.slots) {
      if (slot.kind === 'place' && slot.place) {
        ticketsInr +=
          slot.place.entryFeeIndian * adults + slot.place.entryFeeChild * kids;
      }
    }
  }

  const sameOriginDest =
    itinerary.destinations.length === 1 &&
    itinerary.destinations[0]?.toLowerCase() === itinerary.fromCity.toLowerCase();

  const intercityTransit = sameOriginDest
    ? 0
    : Math.round(MODE_INTERCITY_BASE_PER_PERSON[itinerary.travelMode] * headcount * 2);

  const localTransit = Math.round(
    Math.max(25, totalLocalKm) * MODE_PER_KM_INR[itinerary.travelMode] * Math.max(1, rooms)
  );

  const transitInr = intercityTransit + localTransit;
  const subtotal = stayInr + foodInr + transitInr + ticketsInr;
  const bufferInr = Math.round(subtotal * 0.08);
  const totalInr = subtotal + bufferInr;

  return {
    stayInr,
    foodInr,
    transitInr,
    ticketsInr,
    bufferInr,
    totalInr,
    perPersonInr: Math.round(totalInr / effectivePeople),
    recommendedDailyInr: Math.round(totalInr / Math.max(1, itinerary.daysCount)),
  };
}
