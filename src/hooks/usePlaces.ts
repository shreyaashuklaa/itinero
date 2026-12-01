import { useQuery } from '@tanstack/react-query';
import { ALL_PLACES_CATALOG } from '@/data/placesCatalog';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { Place, PlaceCategory } from '@/types/place';

interface SupabasePlaceRow {
  id: string;
  slug: string;
  name: string;
  state_slug: string;
  state_name: string;
  city: string;
  category: string;
  lat: number;
  lng: number;
  summary: string;
  description: string;
  image_url: string;
  image_credit: string;
  blur_color: string;
  best_months: number[];
  best_months_label: string;
  visit_duration_min: number;
  entry_fee_indian: number;
  entry_fee_foreign: number;
  entry_fee_child: number;
  opening_hours: string;
  closed_day: string | null;
  tips: string[];
}

function mapSupabaseRow(row: SupabasePlaceRow): Place {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    stateSlug: row.state_slug,
    stateName: row.state_name,
    city: row.city,
    category: row.category as PlaceCategory,
    lat: row.lat,
    lng: row.lng,
    summary: row.summary,
    description: row.description,
    image: row.image_url,
    imageCredit: row.image_credit,
    blurColor: row.blur_color || '#1E293B',
    bestMonths: row.best_months ?? [10, 11, 12, 1, 2, 3],
    bestMonthsLabel: row.best_months_label || 'Oct – Mar',
    visitDurationMin: row.visit_duration_min ?? 90,
    entryFeeIndian: row.entry_fee_indian ?? 0,
    entryFeeForeign: row.entry_fee_foreign ?? 0,
    entryFeeChild: row.entry_fee_child ?? 0,
    openingHours: row.opening_hours || '08:00-18:00',
    closedDay: row.closed_day ?? undefined,
    tips: row.tips ?? [],
  };
}

async function fetchCatalogPlaces(): Promise<Place[]> {
  if (!isSupabaseConfigured) {
    return ALL_PLACES_CATALOG;
  }

  try {
    const { data, error } = await supabase
      .from('places')
      .select('*')
      .limit(1000);

    if (error || !data || data.length === 0) {
      return ALL_PLACES_CATALOG;
    }

    return (data as SupabasePlaceRow[]).map(mapSupabaseRow);
  } catch {
    return ALL_PLACES_CATALOG;
  }
}

export function usePlaces() {
  return useQuery({
    queryKey: ['places-catalog'],
    queryFn: fetchCatalogPlaces,
    initialData: ALL_PLACES_CATALOG,
    staleTime: 1000 * 60 * 30,
  });
}
