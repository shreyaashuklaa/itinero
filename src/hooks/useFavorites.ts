import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

const FAVORITES_KEY = 'itinero.guest.favorites';

function readLocalFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useFavorites() {
  const { user, isSignedIn } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<string[]>(readLocalFavorites);

  useEffect(() => {
    if (!isSignedIn || !user || !isSupabaseConfigured) return;

    let active = true;
    void (async () => {
      try {
        const { data, error } = await supabase
          .from('favorites')
          .select('place_id')
          .eq('user_id', user.id);

        if (!error && data && active) {
          const remoteIds = data.map((row: { place_id: string }) => row.place_id);
          const merged = Array.from(new Set([...readLocalFavorites(), ...remoteIds]));
          setFavoriteIds(merged);
          localStorage.setItem(FAVORITES_KEY, JSON.stringify(merged));
        }
      } catch {
        // Fallback to local favorites when offline or table not yet migrated
      }
    })();

    return () => {
      active = false;
    };
  }, [isSignedIn, user]);

  const isFavorite = useCallback(
    (placeId: string) => favoriteIds.includes(placeId),
    [favoriteIds]
  );

  const toggleFavorite = useCallback(
    async (placeId: string) => {
      const exists = favoriteIds.includes(placeId);
      const next = exists
        ? favoriteIds.filter((id) => id !== placeId)
        : [...favoriteIds, placeId];

      setFavoriteIds(next);
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));

      if (isSignedIn && user && isSupabaseConfigured) {
        try {
          if (exists) {
            await supabase
              .from('favorites')
              .delete()
              .eq('user_id', user.id)
              .eq('place_id', placeId);
          } else {
            await supabase
              .from('favorites')
              .upsert({ user_id: user.id, place_id: placeId });
          }
        } catch {
          // Keeps local state cleanly
        }
      }
    },
    [favoriteIds, isSignedIn, user]
  );

  return { favoriteIds, isFavorite, toggleFavorite };
}
