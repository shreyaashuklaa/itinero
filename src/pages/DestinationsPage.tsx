import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { INDIA_REGIONS } from '@/lib/regions';
import { usePlaces } from '@/hooks/usePlaces';
import type { PlaceCategory } from '@/types/place';
import { DestinationCard } from '@/components/explore/DestinationCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

const CATEGORIES: { id: 'all' | PlaceCategory; label: string }[] = [
  { id: 'all', label: 'All Vibes' },
  { id: 'heritage', label: 'Heritage' },
  { id: 'beaches', label: 'Beaches' },
  { id: 'mountains', label: 'Mountains' },
  { id: 'wildlife', label: 'Wildlife' },
  { id: 'spiritual', label: 'Spiritual' },
  { id: 'food', label: 'Food' },
  { id: 'adventure', label: 'Adventure' },
  { id: 'offbeat', label: 'Offbeat' },
];

type SeasonFilter = 'all' | 'now' | 'winter' | 'summer' | 'monsoon';
type FeeFilter = 'all' | 'free' | 'paid';
type SortOption = 'featured' | 'shortest' | 'free-first' | 'alpha';

const BATCH_SIZE = 24;

export function DestinationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: places = [], isLoading } = usePlaces();

  const initialVibe = (searchParams.get('vibe') as PlaceCategory | null) || 'all';
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [category, setCategory] = useState<'all' | PlaceCategory>(initialVibe);
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [seasonFilter, setSeasonFilter] = useState<SeasonFilter>('all');
  const [feeFilter, setFeeFilter] = useState<FeeFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);

  const searchBoxRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const paramVibe = searchParams.get('vibe') as PlaceCategory | null;
    if (paramVibe) setCategory(paramVibe);
  }, [searchParams]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const currentMonth = new Date().getMonth() + 1;

  const autocompleteMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return places
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.stateName.toLowerCase().includes(q)
      )
      .slice(0, 7);
  }, [places, query]);

  const filteredPlaces = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = places.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (stateFilter !== 'all' && p.stateSlug !== stateFilter) return false;
      if (feeFilter === 'free' && p.entryFeeIndian !== 0) return false;
      if (feeFilter === 'paid' && p.entryFeeIndian === 0) return false;

      if (seasonFilter === 'now' && !p.bestMonths.includes(currentMonth)) return false;
      if (
        seasonFilter === 'winter' &&
        !p.bestMonths.some((m) => [10, 11, 12, 1, 2, 3].includes(m))
      )
        return false;
      if (seasonFilter === 'summer' && !p.bestMonths.some((m) => [4, 5, 6].includes(m)))
        return false;
      if (seasonFilter === 'monsoon' && !p.bestMonths.some((m) => [7, 8, 9].includes(m)))
        return false;

      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.stateName.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === 'shortest') {
      return [...list].sort((a, b) => a.visitDurationMin - b.visitDurationMin);
    }
    if (sortBy === 'free-first') {
      return [...list].sort((a, b) => a.entryFeeIndian - b.entryFeeIndian);
    }
    if (sortBy === 'alpha') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [places, category, stateFilter, feeFilter, seasonFilter, currentMonth, query, sortBy]);

  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [category, stateFilter, feeFilter, seasonFilter, query, sortBy]);

  // Infinite scroll IntersectionObserver
  useEffect(() => {
    const target = sentinelRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(filteredPlaces.length, prev + BATCH_SIZE));
        }
      },
      { rootMargin: '240px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [filteredPlaces.length]);

  const visiblePlaces = filteredPlaces.slice(0, visibleCount);

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setStateFilter('all');
    setSeasonFilter('all');
    setFeeFilter('all');
    setSortBy('featured');
    setSearchParams({});
  };

  return (
    <div className="pb-20">
      {/* Editorial Directory Header */}
      <section className="border-b border-border bg-surface/60 py-12 sm:py-16">
        <div className="container space-y-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
              36 States &amp; Union Territories · {places.length} Curated Places
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold">
              Explore India
            </h1>
            <p className="text-base sm:text-lg text-muted-ink leading-relaxed">
              Filter forts, waterfalls, alpine passes, beaches, and spice bazaars across every
              corner of India.
            </p>
          </div>

          {/* Autocomplete Search Box */}
          <div ref={searchBoxRef} className="relative max-w-2xl">
            <div className="relative flex items-center">
              <Search className="absolute left-4 h-4 w-4 text-muted-ink" />
              <input
                type="text"
                value={query}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Search Amber Fort, Munnar, Ladakh, beaches, waterfalls..."
                aria-label="Search Indian places, cities, and states"
                className="h-12 w-full rounded-2xl border border-border bg-background pl-11 pr-10 text-sm text-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-saffron"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 rounded-full p-1 text-muted-ink hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {showSuggestions && autocompleteMatches.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-40 mt-2 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-xl">
                {autocompleteMatches.map((match) => (
                  <Link
                    key={match.id}
                    to={`/places/${match.slug}`}
                    onClick={() => setShowSuggestions(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MapPin className="h-4 w-4 shrink-0 text-saffron" />
                      <span className="font-medium truncate">{match.name}</span>
                      <span className="text-xs text-muted-ink truncate">
                        {match.city}, {match.stateName}
                      </span>
                    </div>
                    <span className="text-[11px] capitalize text-teal shrink-0 ml-2">
                      {match.category}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Category / Vibe Pills */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.id);
                    if (cat.id === 'all') setSearchParams({});
                    else setSearchParams({ vibe: cat.id });
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                    active
                      ? 'bg-ink text-paper dark:bg-saffron dark:text-ink shadow-sm'
                      : 'border border-border bg-background text-muted-ink hover:text-foreground'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Secondary Filter Controls */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-ink">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Refine
            </span>

            <select
              aria-label="Filter by state or union territory"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground"
            >
              <option value="all">All 36 States &amp; UTs</option>
              {INDIA_REGIONS.map((r) => (
                <option key={r.id} value={r.slug}>
                  {r.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by best season"
              value={seasonFilter}
              onChange={(e) => setSeasonFilter(e.target.value as SeasonFilter)}
              className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground"
            >
              <option value="all">All Seasons</option>
              <option value="now">Best This Month</option>
              <option value="winter">Winter (Oct – Mar)</option>
              <option value="summer">Summer (Apr – Jun)</option>
              <option value="monsoon">Monsoon (Jul – Sep)</option>
            </select>

            <select
              aria-label="Filter by entry fee"
              value={feeFilter}
              onChange={(e) => setFeeFilter(e.target.value as FeeFilter)}
              className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground"
            >
              <option value="all">Free &amp; Ticketed</option>
              <option value="free">Free Entry Only</option>
              <option value="paid">Ticketed Monuments</option>
            </select>

            <select
              aria-label="Sort places"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground"
            >
              <option value="featured">Sort: Editorial Order</option>
              <option value="shortest">Sort: Shortest Visit</option>
              <option value="free-first">Sort: Free First</option>
              <option value="alpha">Sort: A → Z</option>
            </select>

            <span className="ml-auto text-xs font-medium text-muted-ink tabular-nums">
              Showing {visiblePlaces.length} of {filteredPlaces.length} places
            </span>
          </div>
        </div>
      </section>

      {/* Results Grid + Infinite Scroll */}
      <section className="container pt-10">
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/5] rounded-2xl" />
            ))}
          </div>
        ) : filteredPlaces.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface p-12 text-center space-y-4">
            <h2 className="font-display text-2xl font-semibold">No matching places</h2>
            <p className="text-sm text-muted-ink max-w-md mx-auto">
              Try clearing one of your season, state, or category filters to see all 550+
              places across India.
            </p>
            <Button onClick={resetFilters} variant="outline" className="rounded-full">
              <RotateCcw className="h-4 w-4" />
              Reset all filters
            </Button>
          </div>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visiblePlaces.map((place) => (
                <DestinationCard key={place.id} place={place} />
              ))}
            </div>

            <div ref={sentinelRef} className="mt-10 flex justify-center">
              {visibleCount < filteredPlaces.length && (
                <Button
                  variant="outline"
                  onClick={() =>
                    setVisibleCount((prev) => Math.min(filteredPlaces.length, prev + BATCH_SIZE))
                  }
                  className="rounded-full px-8"
                >
                  Load more places ({filteredPlaces.length - visibleCount} remaining)
                </Button>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
