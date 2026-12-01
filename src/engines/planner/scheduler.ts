import type { Place } from '@/types/place';
import type { ItineraryDay, PaceMode, ScheduledSlot, TravelMode } from '@/types/planner';
import { estimateOfflineLeg } from '@/engines/routing/haversine';
import { orderPlacesTSP } from '@/engines/planner/tsp';

const PACE_MAX_STOPS: Record<PaceMode, number> = {
  relaxed: 3,
  normal: 4,
  packed: 5,
};

const PACE_BUFFER_MIN: Record<PaceMode, number> = {
  relaxed: 25,
  normal: 15,
  packed: 10,
};

const DAY_START_MIN = 8 * 60 + 30; // 08:30
const DAY_END_MIN = 20 * 60;       // 20:00
const LUNCH_TARGET_MIN = 12 * 60 + 45;

export function formatMinutesToTime(totalMin: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMin)));
  const h24 = Math.floor(clamped / 60);
  const m = clamped % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

export function parseOpeningWindow(hours: string): { openMin: number; closeMin: number } {
  const match = hours.match(/^(\d{2}):(\d{2})-(\d{2}):(\d{2})$/);
  if (!match) return { openMin: 6 * 60, closeMin: 21 * 60 };
  const openMin = Number(match[1]) * 60 + Number(match[2]);
  const closeMin = Number(match[3]) * 60 + Number(match[4]);
  return { openMin, closeMin };
}

export function scheduleDay(
  places: Place[],
  dayNumber: number,
  pace: PaceMode,
  travelMode: TravelMode
): ItineraryDay {
  const maxStops = PACE_MAX_STOPS[pace];
  const buffer = PACE_BUFFER_MIN[pace];
  const ordered = orderPlacesTSP(places).slice(0, maxStops);

  const slots: ScheduledSlot[] = [];
  let cursor = DAY_START_MIN;
  let lunchAdded = false;
  let totalDistanceKm = 0;
  let totalDriveMin = 0;
  let orderCounter = 1;

  for (let i = 0; i < ordered.length; i++) {
    const place = ordered[i];
    const { openMin, closeMin } = parseOpeningWindow(place.openingHours);

    if (!lunchAdded && cursor >= LUNCH_TARGET_MIN - 30 && i > 0) {
      slots.push({
        id: `d${dayNumber}-lunch`,
        order: orderCounter++,
        kind: 'meal',
        title: `Local Lunch in ${place.city}`,
        startTime: formatMinutesToTime(cursor),
        endTime: formatMinutesToTime(cursor + 60),
        durationMin: 60,
        notes: 'Regional cuisine break & rest before afternoon sightseeing',
      });
      cursor += 60 + 10;
      lunchAdded = true;
    }

    const startMin = Math.max(cursor, openMin);
    const visitDur = pace === 'relaxed'
      ? Math.round(place.visitDurationMin * 1.15)
      : pace === 'packed'
        ? Math.round(place.visitDurationMin * 0.85)
        : place.visitDurationMin;

    const endMin = startMin + visitDur;
    if (endMin > Math.min(DAY_END_MIN, closeMin)) {
      continue;
    }

    const nextPlace = ordered[i + 1];
    const leg = nextPlace
      ? estimateOfflineLeg(
          { lat: place.lat, lng: place.lng },
          { lat: nextPlace.lat, lng: nextPlace.lng },
          travelMode === 'flight' || travelMode === 'train' ? 'car' : travelMode
        )
      : undefined;

    if (leg) {
      totalDistanceKm += leg.distanceKm;
      totalDriveMin += leg.durationMin;
    }

    slots.push({
      id: `d${dayNumber}-${place.id}`,
      order: orderCounter++,
      kind: 'place',
      title: place.name,
      startTime: formatMinutesToTime(startMin),
      endTime: formatMinutesToTime(endMin),
      durationMin: visitDur,
      place,
      transitToNext: leg,
    });

    cursor = endMin + (leg ? leg.durationMin : 0) + buffer;
  }

  // Attach a calming evening rest slot if time remains before 20:00
  if (slots.length > 0 && cursor + 45 <= DAY_END_MIN) {
    const mainCity = ordered[0]?.city || 'Town Center';
    slots.push({
      id: `d${dayNumber}-evening`,
      order: orderCounter++,
      kind: 'rest',
      title: `Evening Stroll & Dinner in ${mainCity}`,
      startTime: formatMinutesToTime(cursor),
      endTime: formatMinutesToTime(Math.min(DAY_END_MIN, cursor + 75)),
      durationMin: 75,
      notes: 'Local bazaar walk, chai & regional dinner',
    });
  }

  const city = ordered[0]?.city || 'Explore';
  return {
    dayNumber,
    city,
    title: `Day ${dayNumber}: ${city} Highlights`,
    totalDistanceKm: Number(totalDistanceKm.toFixed(1)),
    totalDriveMin,
    slots,
  };
}
