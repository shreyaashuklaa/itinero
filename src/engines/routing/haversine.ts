import type { TravelMode, TransitLeg } from '@/types/planner';

const EARTH_RADIUS_KM = 6371;

/** Road winding factor over straight-line Haversine distance in India */
const ROAD_CIRCUITY_FACTOR = 1.32;

const SPEED_KMH: Record<TravelMode, number> = {
  car: 36,
  bus: 28,
  train: 58,
  flight: 480,
};

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function estimateOfflineLeg(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  mode: TravelMode = 'car'
): TransitLeg {
  const straightKm = haversineDistanceKm(from.lat, from.lng, to.lat, to.lng);
  const roadKm = Math.max(0.4, straightKm * (mode === 'flight' ? 1.05 : ROAD_CIRCUITY_FACTOR));
  const speed = SPEED_KMH[mode];
  const baseMinutes = Math.round((roadKm / speed) * 60);
  const buffer = mode === 'car' || mode === 'bus' ? 4 : 30;

  return {
    distanceKm: Number(roadKm.toFixed(1)),
    durationMin: Math.max(5, baseMinutes + buffer),
    mode,
    source: 'offline-haversine',
  };
}
