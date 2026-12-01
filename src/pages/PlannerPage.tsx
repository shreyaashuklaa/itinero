import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BedDouble,
  Clock,
  Compass,
  IndianRupee,
  MapPin,
  Navigation,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { usePlannerStore } from '@/stores/usePlannerStore';
import { useAiStore } from '@/stores/useAiStore';
import { usePlaces } from '@/hooks/usePlaces';
import { generateItinerary } from '@/engines/planner';
import { estimateTripBudget } from '@/engines/ai/budgetEngine';
import {
  detectStateSlugFromText,
  retrievePlacesRag,
  retrieveStaysRag,
} from '@/engines/ai/ragEngine';
import { MiniRouteMap } from '@/components/map/MiniRouteMap';
import { MAJOR_START_CITIES } from '@/lib/regions';
import { Button } from '@/components/ui/button';
import type { BudgetTier, PaceMode, TravelMode } from '@/types/planner';
import type { Place } from '@/types/place';

const PACE_OPTIONS: { id: PaceMode; label: string }[] = [
  { id: 'relaxed', label: 'Relaxed' },
  { id: 'normal', label: 'Balanced' },
  { id: 'packed', label: 'Packed' },
];

const BUDGET_OPTIONS: { id: BudgetTier; label: string }[] = [
  { id: 'budget', label: 'Backpacker' },
  { id: 'mid', label: 'Mid-range' },
  { id: 'premium', label: 'Premium' },
];

const MODE_OPTIONS: { id: TravelMode; label: string }[] = [
  { id: 'car', label: 'Car / Cab' },
  { id: 'train', label: 'Rail' },
  { id: 'bus', label: 'Bus' },
  { id: 'flight', label: 'Flight + Local' },
];

export function PlannerPage() {
  const {
    fromCity,
    destinations,
    days,
    nights,
    travellers,
    budgetTier,
    pace,
    travelMode,
    itinerary,
    setFromCity,
    setDestinations,
    setDaysNights,
    setBudgetTier,
    setPace,
    setTravelMode,
    setItinerary,
  } = usePlannerStore();

  const { openDrawer } = useAiStore();
  const { data: allPlaces = [] } = usePlaces();

  const [destInput, setDestInput] = useState(destinations.join(', '));
  const [selectedDay, setSelectedDay] = useState(1);

  useEffect(() => {
    setDestInput(destinations.join(', '));
  }, [destinations]);

  const activeDestination = destinations[0] || 'Jaipur';

  const matchedStays = useMemo(
    () => retrieveStaysRag(activeDestination, budgetTier, 3),
    [activeDestination, budgetTier]
  );

  const rebuildRef = useRef<() => void>(() => {});

  const rebuildItinerary = () => {
    const query = destinations.join(' ').trim() || 'Jaipur';
    const stateSlug = detectStateSlugFromText(query);

    let candidates = retrievePlacesRag({
      query,
      stateSlug,
      limit: Math.max(days * 4, 12),
    });

    if (candidates.length < days * 2 && stateSlug) {
      candidates = allPlaces.filter((p) => p.stateSlug === stateSlug).slice(0, days * 4);
    }
    if (candidates.length === 0) {
      candidates = allPlaces.slice(0, days * 3);
    }

    const generated = generateItinerary(
      {
        fromCity,
        destinations,
        days,
        nights,
        travellers,
        budgetTier,
        pace,
        travelMode,
        interests: [],
      },
      candidates
    );
    setItinerary(generated);
    setSelectedDay(1);
  };

  rebuildRef.current = rebuildItinerary;

  useEffect(() => {
    if (!itinerary) {
      rebuildRef.current();
    }
  }, [itinerary]);

  const activeItinerary = useMemo(() => {
    if (itinerary) return itinerary;
    return generateItinerary(
      {
        fromCity,
        destinations,
        days,
        nights,
        travellers,
        budgetTier,
        pace,
        travelMode,
        interests: [],
      },
      retrievePlacesRag({ query: activeDestination, limit: 12 })
    );
  }, [itinerary, fromCity, destinations, days, nights, travellers, budgetTier, pace, travelMode, activeDestination]);

  const budget = useMemo(
    () => estimateTripBudget(activeItinerary, travellers, budgetTier, matchedStays),
    [activeItinerary, travellers, budgetTier, matchedStays]
  );

  const currentDay =
    activeItinerary.days.find((d) => d.dayNumber === selectedDay) ?? activeItinerary.days[0];

  const mapPlaces = useMemo<Place[]>(() => {
    if (!currentDay) return [];
    const dayPlaces = currentDay.slots
      .map((s) => s.place)
      .filter((p): p is Place => Boolean(p));
    if (dayPlaces.length > 0) return dayPlaces;
    return activeItinerary.days
      .flatMap((d) => d.slots.map((s) => s.place))
      .filter((p): p is Place => Boolean(p))
      .slice(0, 8);
  }, [currentDay, activeItinerary]);

  const handleApplyControls = () => {
    const parsed = destInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 4);
    const nextDest = parsed.length > 0 ? parsed : ['Jaipur'];
    setDestinations(nextDest);

    const stateSlug = detectStateSlugFromText(nextDest.join(' '));
    let candidates = retrievePlacesRag({
      query: nextDest.join(' '),
      stateSlug,
      limit: Math.max(days * 4, 12),
    });
    if (candidates.length === 0) candidates = allPlaces.slice(0, days * 3);

    setItinerary(
      generateItinerary(
        {
          fromCity,
          destinations: nextDest,
          days,
          nights,
          travellers,
          budgetTier,
          pace,
          travelMode,
          interests: [],
        },
        candidates
      )
    );
    setSelectedDay(1);
  };

  return (
    <div className="container py-10 sm:py-14 space-y-8 min-h-[75vh]">
      {/* Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
            Interactive Route Engine · {activeItinerary.daysCount}D / {activeItinerary.nightsCount}N
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold">
            {activeItinerary.title}
          </h1>
          <p className="text-sm sm:text-base text-muted-ink">
            Originating from <strong className="text-foreground">{activeItinerary.fromCity}</strong> ·{' '}
            {travellers.adults} {travellers.adults === 1 ? 'adult' : 'adults'}
            {travellers.kids > 0 ? `, ${travellers.kids} children` : ''} · Offline-capable TSP route
          </p>
        </div>

        <Button
          type="button"
          onClick={() =>
            openDrawer(
              `Optimize my ${days}-day ${activeDestination} trip from ${fromCity} with ${budgetTier} budget`
            )
          }
          className="rounded-full bg-saffron text-ink font-semibold hover:bg-saffron/90"
        >
          <Sparkles className="h-4 w-4" />
          Ask Itinero AI to Tweak Route
        </Button>
      </div>

      {/* Controls Strip */}
      <section className="rounded-2xl border border-border bg-surface p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        <div className="space-y-1 lg:col-span-2">
          <label htmlFor="planner-from" className="text-[11px] font-semibold uppercase tracking-wider text-muted-ink">
            From City
          </label>
          <select
            id="planner-from"
            value={fromCity}
            onChange={(e) => setFromCity(e.target.value)}
            className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground"
          >
            {MAJOR_START_CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1 lg:col-span-3">
          <label htmlFor="planner-dest" className="text-[11px] font-semibold uppercase tracking-wider text-muted-ink">
            Destination(s)
          </label>
          <input
            id="planner-dest"
            type="text"
            value={destInput}
            onChange={(e) => setDestInput(e.target.value)}
            placeholder="Jaipur, Udaipur, Kerala..."
            className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground"
          />
        </div>

        <div className="space-y-1 lg:col-span-2">
          <label htmlFor="planner-days" className="text-[11px] font-semibold uppercase tracking-wider text-muted-ink">
            Days
          </label>
          <select
            id="planner-days"
            value={days}
            onChange={(e) => {
              const d = Number(e.target.value);
              setDaysNights(d, Math.max(0, d - 1));
            }}
            className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((d) => (
              <option key={d} value={d}>
                {d} {d === 1 ? 'Day' : 'Days'} ({Math.max(0, d - 1)}N)
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1 lg:col-span-3">
          <label htmlFor="planner-budget" className="text-[11px] font-semibold uppercase tracking-wider text-muted-ink">
            Tier &amp; Pace
          </label>
          <div className="flex gap-2">
            <select
              id="planner-budget"
              value={budgetTier}
              onChange={(e) => setBudgetTier(e.target.value as BudgetTier)}
              className="h-10 flex-1 min-w-0 rounded-xl border border-border bg-background px-2.5 text-xs text-foreground"
            >
              {BUDGET_OPTIONS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
            <select
              aria-label="Pace"
              value={pace}
              onChange={(e) => setPace(e.target.value as PaceMode)}
              className="h-10 flex-1 min-w-0 rounded-xl border border-border bg-background px-2.5 text-xs text-foreground"
            >
              {PACE_OPTIONS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-2 lg:col-span-2">
          <select
            aria-label="Travel mode"
            value={travelMode}
            onChange={(e) => setTravelMode(e.target.value as TravelMode)}
            className="h-10 flex-1 min-w-0 rounded-xl border border-border bg-background px-2 text-xs text-foreground"
          >
            {MODE_OPTIONS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
          <Button
            type="button"
            onClick={handleApplyControls}
            className="h-10 rounded-xl bg-ink text-paper hover:bg-ink/90 shrink-0"
          >
            Update
          </Button>
        </div>
      </section>

      {/* Main Split: Day Timeline (7 cols) + Sticky Route Map & Budget (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5 min-w-0">
          {/* Day Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {activeItinerary.days.map((day) => (
              <button
                key={day.dayNumber}
                type="button"
                onClick={() => setSelectedDay(day.dayNumber)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  selectedDay === day.dayNumber
                    ? 'bg-ink text-paper'
                    : 'border border-border bg-surface text-muted-ink hover:text-foreground'
                }`}
              >
                Day {day.dayNumber} · {day.city}
              </button>
            ))}
          </div>

          {currentDay && (
            <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold">{currentDay.title}</h2>
                  <p className="text-xs text-muted-ink mt-0.5 tabular-nums">
                    {currentDay.slots.filter((s) => s.kind === 'place').length} stops ·{' '}
                    {currentDay.totalDistanceKm.toFixed(1)} km intra-city · ~{currentDay.totalDriveMin} min transit
                  </p>
                </div>
              </div>

              {currentDay.slots.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                  <Compass className="mx-auto h-8 w-8 text-saffron" />
                  <p className="text-sm text-muted-ink">
                    No timed stops fit in this day window — click Update or search another city.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {currentDay.slots.map((slot) => (
                    <div
                      key={slot.id}
                      className="rounded-xl border border-border bg-background p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-terracotta tabular-nums">
                          {slot.kind === 'meal' ? (
                            <Utensils className="h-3.5 w-3.5" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                          {slot.startTime} – {slot.endTime}
                        </span>
                        <span className="text-[11px] font-medium text-muted-ink capitalize">
                          {slot.kind === 'meal' ? 'Meal Break' : slot.place?.category || 'Stop'}
                        </span>
                      </div>

                      {slot.place ? (
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <Link
                              to={`/places/${slot.place.slug}`}
                              className="font-display text-lg font-semibold text-foreground hover:text-terracotta hover:underline"
                            >
                              {slot.title}
                            </Link>
                            <p className="text-xs text-muted-ink line-clamp-2">
                              {slot.place.summary}
                            </p>
                            <p className="text-[11px] text-muted-ink tabular-nums">
                              Entry: {slot.place.entryFeeIndian === 0 ? 'Free' : `₹${slot.place.entryFeeIndian}`} · Hours: {slot.place.openingHours}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <p className="font-display text-base font-semibold">{slot.title}</p>
                          {slot.notes && <p className="text-xs text-muted-ink">{slot.notes}</p>}
                        </div>
                      )}

                      {slot.transitToNext && (
                        <div className="pt-2 border-t border-border/60 flex items-center gap-2 text-[11px] text-muted-ink tabular-nums">
                          <Navigation className="h-3 w-3 text-teal" />
                          <span>
                            Next leg: {slot.transitToNext.distanceKm.toFixed(1)} km · ~
                            {slot.transitToNext.durationMin} min by {slot.transitToNext.mode}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Map, Budget & Stay Sidebar */}
        <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24 min-w-0">
          <div className="rounded-2xl border border-border bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                <MapPin className="h-4 w-4 text-terracotta" />
                Day {currentDay?.dayNumber ?? 1} Route Map
              </h3>
              <span className="text-xs text-muted-ink">{mapPlaces.length} pins</span>
            </div>
            <MiniRouteMap places={mapPlaces} className="h-64 w-full rounded-xl" />
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                <IndianRupee className="h-4 w-4 text-saffron" />
                Estimated Trip Budget
              </h3>
              <span className="font-display text-xl font-semibold text-foreground tabular-nums">
                ₹{budget.totalInr.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="space-y-2 text-xs tabular-nums">
              <div className="flex justify-between text-muted-ink">
                <span>Accommodation ({activeItinerary.nightsCount} nights)</span>
                <span className="font-semibold text-foreground">
                  ₹{budget.stayInr.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-muted-ink">
                <span>Meals &amp; local cafes</span>
                <span className="font-semibold text-foreground">
                  ₹{budget.foodInr.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-muted-ink">
                <span>Transit &amp; local transfers</span>
                <span className="font-semibold text-foreground">
                  ₹{budget.transitInr.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-muted-ink">
                <span>Monument &amp; park tickets</span>
                <span className="font-semibold text-foreground">
                  ₹{budget.ticketsInr.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-muted-ink">
                <span>Per traveler average</span>
                <span className="font-semibold text-terracotta">
                  ₹{budget.perPersonInr.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <h3 className="font-display text-lg font-semibold flex items-center gap-2">
              <BedDouble className="h-4 w-4 text-teal" />
              Matched Stays &amp; Inns
            </h3>
            <div className="space-y-2.5">
              {matchedStays.map((stay) => (
                <div
                  key={stay.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background p-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground truncate">{stay.name}</p>
                    <p className="text-[11px] text-muted-ink truncate">
                      {stay.type} · {stay.neighborhood} · ★ {stay.rating}
                    </p>
                  </div>
                  <span className="font-semibold text-foreground shrink-0 tabular-nums">
                    ₹{stay.pricePerNightInr.toLocaleString('en-IN')}/nt
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
