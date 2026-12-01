import type { Place } from '@/types/place';

export type PaceMode = 'relaxed' | 'normal' | 'packed';
export type TravelMode = 'car' | 'bus' | 'train' | 'flight';
export type TravellerType = 'solo' | 'couple' | 'family';
export type BudgetTier = 'budget' | 'mid' | 'premium' | 'custom';

export interface TravellerConfig {
  type: TravellerType;
  adults: number;
  kids: number;
}

export interface PlannerInput {
  fromCity: string;
  destinations: string[];
  days: number;
  nights: number;
  travellers: TravellerConfig;
  budgetTier: BudgetTier;
  customBudgetInr?: number;
  pace: PaceMode;
  travelMode: TravelMode;
  interests: string[];
}

export interface TransitLeg {
  distanceKm: number;
  durationMin: number;
  mode: TravelMode;
  source: 'osrm' | 'cached-matrix' | 'offline-haversine';
}

export interface ScheduledSlot {
  id: string;
  order: number;
  kind: 'place' | 'meal' | 'rest' | 'transit-day';
  title: string;
  startTime: string;
  endTime: string;
  durationMin: number;
  place?: Place;
  transitToNext?: TransitLeg;
  notes?: string;
}

export interface ItineraryDay {
  dayNumber: number;
  city: string;
  title: string;
  totalDistanceKm: number;
  totalDriveMin: number;
  slots: ScheduledSlot[];
}

export interface GeneratedItinerary {
  id: string;
  title: string;
  fromCity: string;
  destinations: string[];
  daysCount: number;
  nightsCount: number;
  pace: PaceMode;
  travelMode: TravelMode;
  days: ItineraryDay[];
}
