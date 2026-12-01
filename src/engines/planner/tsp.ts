import type { Place } from '@/types/place';
import { haversineDistanceKm } from '@/engines/routing/haversine';

/**
 * Nearest-neighbor + 2-opt TSP ordering to minimize intra-day backtracking.
 */
export function orderPlacesTSP(places: Place[]): Place[] {
  if (places.length <= 2) return [...places];

  const remaining = [...places];
  // Start with the place that opens earliest (or first in list)
  remaining.sort((a, b) => a.openingHours.localeCompare(b.openingHours));
  const route: Place[] = [remaining.shift()!];

  while (remaining.length > 0) {
    const last = route[route.length - 1];
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = haversineDistanceKm(last.lat, last.lng, remaining[i].lat, remaining[i].lng);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    route.push(remaining.splice(bestIdx, 1)[0]);
  }

  // Light 2-opt pass
  let improved = true;
  let guard = 0;
  while (improved && guard < 20) {
    improved = false;
    guard++;
    for (let i = 0; i < route.length - 2; i++) {
      for (let j = i + 2; j < route.length - 1; j++) {
        const currentDist =
          haversineDistanceKm(route[i].lat, route[i].lng, route[i + 1].lat, route[i + 1].lng) +
          haversineDistanceKm(route[j].lat, route[j].lng, route[j + 1].lat, route[j + 1].lng);
        const swappedDist =
          haversineDistanceKm(route[i].lat, route[i].lng, route[j].lat, route[j].lng) +
          haversineDistanceKm(
            route[i + 1].lat,
            route[i + 1].lng,
            route[j + 1].lat,
            route[j + 1].lng
          );
        if (swappedDist + 0.05 < currentDist) {
          const reversed = route.slice(i + 1, j + 1).reverse();
          route.splice(i + 1, j - i, ...reversed);
          improved = true;
        }
      }
    }
  }

  return route;
}
