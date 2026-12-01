import { NORTH_INDIA_PLACES } from '@/data/catalog/northIndia';
import { WEST_CENTRAL_INDIA_PLACES } from '@/data/catalog/westCentralIndia';
import { SOUTH_ISLANDS_INDIA_PLACES } from '@/data/catalog/southIslandsIndia';
import { EAST_NORTHEAST_INDIA_PLACES } from '@/data/catalog/eastNortheastIndia';
import type { Place } from '@/types/place';

export const ALL_PLACES_CATALOG: Place[] = [
  ...NORTH_INDIA_PLACES,
  ...WEST_CENTRAL_INDIA_PLACES,
  ...SOUTH_ISLANDS_INDIA_PLACES,
  ...EAST_NORTHEAST_INDIA_PLACES,
];

export function getPlaceBySlug(slug: string): Place | undefined {
  return ALL_PLACES_CATALOG.find((p) => p.slug === slug);
}

export function getPlacesByStateSlug(stateSlug: string): Place[] {
  return ALL_PLACES_CATALOG.filter((p) => p.stateSlug === stateSlug);
}
