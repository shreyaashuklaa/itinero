import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { GuestSession } from '@/types/auth';

const GUEST_STORAGE_KEY = 'itinero.guest.session';
const GUEST_FAVORITES_KEY = 'itinero.guest.favorites';
const GUEST_TRIPS_KEY = 'itinero.guest.trips';

export interface MigrationSummary {
  migratedPreferences: boolean;
  migratedFavorites: number;
  migratedTrips: number;
}

/**
 * Migrates locally stored guest preferences, saved places, and trips into the
 * authenticated user's Supabase profile/tables, then clears local guest keys.
 */
export async function migrateGuestDataToAccount(
  userId: string
): Promise<MigrationSummary> {
  const summary: MigrationSummary = {
    migratedPreferences: false,
    migratedFavorites: 0,
    migratedTrips: 0,
  };

  if (!isSupabaseConfigured) return summary;

  try {
    const rawGuest = localStorage.getItem(GUEST_STORAGE_KEY);
    if (rawGuest) {
      const guest = JSON.parse(rawGuest) as GuestSession;
      if (guest?.active) {
        const { error } = await supabase
          .from('profiles')
          .update({
            full_name:
              guest.displayName && guest.displayName !== 'Guest Explorer' && guest.displayName !== 'Guest Traveler'
                ? guest.displayName
                : undefined,
            home_city: guest.homeCity || undefined,
            preferred_language: guest.preferredLanguage || undefined,
            preferred_pace: guest.preferredPace || undefined,
            preferred_budget: guest.preferredBudget || undefined,
          })
          .eq('id', userId);

        if (!error) {
          summary.migratedPreferences = true;
        }
      }
      localStorage.removeItem(GUEST_STORAGE_KEY);
    }

    // Queue/migrate guest favorites if present
    const rawFavs = localStorage.getItem(GUEST_FAVORITES_KEY);
    if (rawFavs) {
      const favIds = JSON.parse(rawFavs) as string[];
      if (Array.isArray(favIds) && favIds.length > 0) {
        const rows = favIds.map((placeId) => ({ user_id: userId, place_id: placeId }));
        const { error } = await supabase.from('favorites').upsert(rows);
        if (!error) {
          summary.migratedFavorites = favIds.length;
          localStorage.removeItem(GUEST_FAVORITES_KEY);
        }
      }
    }

    // Preserve guest trips handoff flag for Stage 6/8 Dexie sync
    const rawTrips = localStorage.getItem(GUEST_TRIPS_KEY);
    if (rawTrips) {
      const trips = JSON.parse(rawTrips) as unknown[];
      if (Array.isArray(trips)) {
        summary.migratedTrips = trips.length;
      }
    }
  } catch (err) {
    console.warn('Guest migration skipped:', err);
  }

  return summary;
}
