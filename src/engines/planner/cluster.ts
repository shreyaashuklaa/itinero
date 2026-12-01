import type { Place } from '@/types/place';
import { haversineDistanceKm } from '@/engines/routing/haversine';

/**
 * Spatial k-means / nearest-centroid clustering to group nearby sights onto the same day.
 */
export function clusterPlacesByDay(places: Place[], dayCount: number): Place[][] {
  const k = Math.max(1, Math.min(dayCount, places.length));
  if (places.length === 0) return Array.from({ length: dayCount }, () => []);
  if (k === 1) return [places];

  // Deterministic furthest-point initialization (k-means++)
  const centroids: { lat: number; lng: number }[] = [
    { lat: places[0].lat, lng: places[0].lng },
  ];

  while (centroids.length < k) {
    let bestPlace = places[0];
    let maxMinDist = -1;
    for (const p of places) {
      const minDist = Math.min(
        ...centroids.map((c) => haversineDistanceKm(p.lat, p.lng, c.lat, c.lng))
      );
      if (minDist > maxMinDist) {
        maxMinDist = minDist;
        bestPlace = p;
      }
    }
    centroids.push({ lat: bestPlace.lat, lng: bestPlace.lng });
  }

  let clusters: Place[][] = Array.from({ length: k }, () => []);

  for (let iter = 0; iter < 8; iter++) {
    clusters = Array.from({ length: k }, () => []);
    for (const place of places) {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < centroids.length; i++) {
        const d = haversineDistanceKm(
          place.lat,
          place.lng,
          centroids[i].lat,
          centroids[i].lng
        );
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      clusters[bestIdx].push(place);
    }

    for (let i = 0; i < k; i++) {
      if (clusters[i].length > 0) {
        const avgLat =
          clusters[i].reduce((sum, p) => sum + p.lat, 0) / clusters[i].length;
        const avgLng =
          clusters[i].reduce((sum, p) => sum + p.lng, 0) / clusters[i].length;
        centroids[i] = { lat: avgLat, lng: avgLng };
      }
    }
  }

  return clusters.filter((c) => c.length > 0);
}
