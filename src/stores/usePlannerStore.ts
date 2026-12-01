import { create } from 'zustand';
import type { BudgetTier, GeneratedItinerary, PaceMode, TravelMode, TravellerConfig } from '@/types/planner';

interface PlannerState {
  fromCity: string;
  destinations: string[];
  days: number;
  nights: number;
  travellers: TravellerConfig;
  budgetTier: BudgetTier;
  customBudgetInr: number;
  pace: PaceMode;
  travelMode: TravelMode;
  itinerary: GeneratedItinerary | null;
  setFromCity: (city: string) => void;
  setDestinations: (destinations: string[]) => void;
  setDaysNights: (days: number, nights: number) => void;
  setTravellers: (travellers: TravellerConfig) => void;
  setBudgetTier: (tier: BudgetTier, customInr?: number) => void;
  setPace: (pace: PaceMode) => void;
  setTravelMode: (mode: TravelMode) => void;
  setItinerary: (itinerary: GeneratedItinerary | null) => void;
}

export const usePlannerStore = create<PlannerState>((set) => ({
  fromCity: 'New Delhi',
  destinations: ['Jaipur'],
  days: 3,
  nights: 2,
  travellers: { type: 'couple', adults: 2, kids: 0 },
  budgetTier: 'mid',
  customBudgetInr: 25000,
  pace: 'normal',
  travelMode: 'car',
  itinerary: null,

  setFromCity: (fromCity) => set({ fromCity }),
  setDestinations: (destinations) => set({ destinations }),
  setDaysNights: (days, nights) =>
    set({
      days: Math.max(1, Math.min(14, days)),
      nights: Math.max(0, Math.min(13, nights)),
    }),
  setTravellers: (travellers) => set({ travellers }),
  setBudgetTier: (budgetTier, customInr) =>
    set((state) => ({
      budgetTier,
      customBudgetInr: customInr ?? state.customBudgetInr,
    })),
  setPace: (pace) => set({ pace }),
  setTravelMode: (travelMode) => set({ travelMode }),
  setItinerary: (itinerary) => set({ itinerary }),
}));
