import type { Place } from '@/types/place';
import type { GeneratedItinerary, PlannerInput } from '@/types/planner';
import { clusterPlacesByDay } from '@/engines/planner/cluster';
import { scheduleDay } from '@/engines/planner/scheduler';

export function generateItinerary(
  input: PlannerInput,
  candidatePlaces: Place[]
): GeneratedItinerary {
  const safeDays = Math.max(1, Math.min(14, input.days));
  const clusters = clusterPlacesByDay(candidatePlaces, safeDays);

  const days = Array.from({ length: safeDays }, (_, idx) => {
    const cluster = clusters[idx] ?? [];
    return scheduleDay(cluster, idx + 1, input.pace, input.travelMode);
  });

  const destLabel =
    input.destinations.length > 0 ? input.destinations.join(' & ') : 'India Discovery';

  return {
    id: `trip-${Date.now()}`,
    title: `${safeDays}-Day ${destLabel}`,
    fromCity: input.fromCity,
    destinations: input.destinations,
    daysCount: safeDays,
    nightsCount: input.nights,
    pace: input.pace,
    travelMode: input.travelMode,
    days,
  };
}
