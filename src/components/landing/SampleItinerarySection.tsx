import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Car, Clock, Coffee, Utensils } from 'lucide-react';
import { FEATURED_PLACES } from '@/data/featuredPlaces';
import { generateItinerary } from '@/engines/planner';
import type { PaceMode } from '@/types/planner';
import { useI18n } from '@/i18n';
import { MiniRouteMap } from '@/components/map/MiniRouteMap';
import { Button } from '@/components/ui/button';

export function SampleItinerarySection() {
  const { t } = useI18n();
  const [pace, setPace] = useState<PaceMode>('normal');
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);

  const jaipurPlaces = useMemo(
    () => FEATURED_PLACES.filter((p) => p.city === 'Jaipur'),
    []
  );

  // Real planner engine execution (clustering + TSP + 08:30–20:00 fitting + road time)
  const itinerary = useMemo(
    () =>
      generateItinerary(
        {
          fromCity: 'New Delhi',
          destinations: ['Jaipur'],
          days: 2,
          nights: 1,
          travellers: { type: 'couple', adults: 2, kids: 0 },
          budgetTier: 'mid',
          pace,
          travelMode: 'car',
          interests: ['heritage'],
        },
        jaipurPlaces
      ),
    [jaipurPlaces, pace]
  );

  const activeDay = itinerary.days[selectedDayIdx] ?? itinerary.days[0];
  const dayPlaces = activeDay.slots
    .map((s) => s.place)
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <section className="border-y border-border bg-surface/60 py-16 md:py-24">
      <div className="container">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
              {t.sections.sampleKicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold">
              {t.sections.sampleTitle}
            </h2>
            <p className="text-base text-muted-ink leading-relaxed">
              {t.sections.sampleSub}
            </p>
          </div>

          {/* Live Engine Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl border border-border bg-background p-1">
              {itinerary.days.map((d, idx) => (
                <button
                  key={d.dayNumber}
                  type="button"
                  onClick={() => setSelectedDayIdx(idx)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selectedDayIdx === idx
                      ? 'bg-ink text-paper dark:bg-saffron dark:text-ink'
                      : 'text-muted-ink hover:text-foreground'
                  }`}
                >
                  Day {d.dayNumber}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-xl border border-border bg-background p-1">
              {(['relaxed', 'normal', 'packed'] as PaceMode[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPace(p)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                    pace === p
                      ? 'bg-saffron text-ink'
                      : 'text-muted-ink hover:text-foreground'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Day Timeline */}
          <div className="lg:col-span-7 rounded-2xl border border-border bg-surface p-5 sm:p-7 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-border">
              <div>
                <h3 className="font-display text-2xl font-semibold">{activeDay.title}</h3>
                <p className="text-xs text-muted-ink mt-1 tabular-nums">
                  {dayPlaces.length} clustered sights · {activeDay.totalDistanceKm} km total ·{' '}
                  {activeDay.totalDriveMin} min road time
                </p>
              </div>
              <Button size="sm" variant="outline" asChild className="rounded-full">
                <Link to="/planner">
                  Customize in Planner
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>

            <div className="mt-6 space-y-4">
              {activeDay.slots.map((slot) => (
                <div key={slot.id} className="space-y-2.5">
                  <div className="flex items-start gap-3.5 rounded-2xl border border-border/80 bg-background/70 p-4">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                        slot.kind === 'place'
                          ? 'bg-saffron text-ink'
                          : 'bg-teal/15 text-teal'
                      }`}
                    >
                      {slot.kind === 'meal' ? (
                        <Utensils className="h-3.5 w-3.5" />
                      ) : slot.kind === 'rest' ? (
                        <Coffee className="h-3.5 w-3.5" />
                      ) : (
                        slot.order
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-display text-base sm:text-lg font-semibold">
                          {slot.title}
                        </h4>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal tabular-nums">
                          <Clock className="h-3 w-3" />
                          {slot.startTime} – {slot.endTime}
                        </span>
                      </div>
                      <p className="mt-1 text-xs sm:text-sm text-muted-ink">
                        {slot.place ? slot.place.summary : slot.notes}
                      </p>
                      {slot.place && (
                        <p className="mt-2 text-[11px] font-medium text-muted-ink tabular-nums">
                          Open {slot.place.openingHours} · Entry{' '}
                          {slot.place.entryFeeIndian === 0
                            ? 'Free'
                            : `₹${slot.place.entryFeeIndian}`}
                        </p>
                      )}
                    </div>
                  </div>

                  {slot.transitToNext && (
                    <div className="ml-9 inline-flex items-center gap-2 rounded-full border border-teal/25 bg-teal/10 px-3 py-1 text-xs font-medium text-teal tabular-nums">
                      <Car className="h-3.5 w-3.5" />
                      {slot.transitToNext.durationMin} min ·{' '}
                      {slot.transitToNext.distanceKm.toFixed(1)} km by{' '}
                      {slot.transitToNext.mode}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Real Leaflet Mini-Map */}
          <div className="lg:col-span-5 space-y-3 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-sm">
              <MiniRouteMap
                places={dayPlaces}
                className="h-[340px] sm:h-[420px] w-full rounded-xl z-0"
              />
            </div>
            <p className="text-xs text-muted-ink px-1">
              Numbered markers follow the TSP-ordered route for Day {activeDay.dayNumber}.
              Switch pace above to watch slots and durations recalculate live.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
