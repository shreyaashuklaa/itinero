export type PreferredLanguage = 'en' | 'hi';
export type TravelPace = 'relaxed' | 'normal' | 'packed';
export type BudgetLevel = 'budget' | 'medium' | 'luxury';

export interface UserProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  home_city: string | null;
  preferred_language: PreferredLanguage;
  preferred_pace: TravelPace;
  preferred_budget: BudgetLevel;
  created_at: string;
  updated_at: string;
}

export interface GuestSession {
  active: boolean;
  provider?: 'guest' | 'google-preview' | 'email-preview';
  displayName: string;
  email?: string;
  avatarUrl?: string;
  homeCity: string;
  preferredLanguage?: PreferredLanguage;
  preferredPace: TravelPace;
  preferredBudget: BudgetLevel;
  createdAt: string;
}
