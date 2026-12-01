import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Plane,
  Sparkles,
  Train,
  Utensils,
  Waypoints,
} from 'lucide-react';
import { getRegionBySlug } from '@/lib/regions';
import { STATE_EDITORIAL_GUIDES } from '@/data/catalog/stateGuides';
import { usePlaces } from '@/hooks/usePlaces';
import { useRegionAccent } from '@/contexts/RegionAccentContext';
import { usePlannerStore } from '@/stores/usePlannerStore';
import type { PlaceCategory } from '@/types/place';
import { DestinationCard } from '@/components/explore/DestinationCard';
import { MiniRouteMap } from '@/components/map/MiniRouteMap';
import { Button } from '@/components/ui/button';

export function StatePage() {
  const { slug = 'rajasthan' } = useParams();
  const navigate = useNavigate();
  const region = getRegionBySlug(slug);
  const guide = STATE_EDITORIAL_GUIDES[slug];
  const { setRegionAccent } = useRegionAccent();
  const { setDestinations } = usePlannerStore();
  const { data: allPlaces = [] } = usePlaces();

  const [selectedCategory, setSelectedCategory] = useState<'all' | PlaceCategory>('all');

  useEffect(() => {
    setRegionAccent(region?.regionAccent ?? 'india');
    return () => setRegionAccent('india');
  }, [region, setRegionAccent]);

  const statePlaces = useMemo(
    () => allPlaces.filter((p) => p.stateSlug === slug),
    [allPlaces, slug]
  );

  const availableCategories = useMemo(
    () => Array.from(new Set(statePlaces.map((p) => p.category))),
    [statePlaces]
  );

  const visiblePlaces = useMemo(() => {
    if (selectedCategory === 'all') return statePlaces;
    return statePlaces.filter((p) => p.category === selectedCategory);
  }, [statePlaces, selectedCategory]);

  if (!region) {
    return (
      <div className="container py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-semibold">State not found</h1>
        <Button asChild className="rounded-full">
          <Link to="/destinations">Browse All Destinations</Link>
        </Button>
      </div>
    );
  }

  const SIGNATURE_STATE_HEROES: Record<string, string> = {
    kerala:
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1600&q=80',
    rajasthan:
      'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1600&q=80',
    delhi:
      'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1600&q=80',
    goa:
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1600&q=80',
    ladakh:
      'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1600&q=80',
    'himachal-pradesh':
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1600&q=80',
    'uttar-pradesh':
      'https://commons.wikimedia.org/wiki/Special:FilePath/Dashashwamedh_Ghat_Varanasi.jpg?width=1600',
    karnataka:
      'https://images.unsplash.com/photo-1620766165457-a8025baa82e0?auto=format&fit=crop&w=1600&q=80',
    meghalaya:
      'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1600&q=80',
  };

  const heroImage =
    SIGNATURE_STATE_HEROES[slug] ||
    statePlaces[0]?.image ||
    'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1600&q=80';

  const handlePlanState = () => {
    setDestinations([region.capital === region.name ? region.name : region.capital]);
    navigate('/planner');
  };

  return (
    <div className="pb-20">
      {/* Full-Bleed State Photographic Hero */}
      <section className="relative overflow-hidden border-b border-border bg-ink text-paper">
        <img
          src={heroImage}
          alt={region.name}
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/65 to-ink/40" />

        <div className="relative z-10 container py-14 sm:py-20 space-y-6">
          <Link
            to="/destinations"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-paper/80 hover:text-paper"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All 36 States &amp; UTs
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-region-accent px-3 py-1 text-xs font-semibold text-white">
              {region.kind === 'ut' ? 'Union Territory' : 'State Guide'}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-paper/85">
              <Calendar className="h-3.5 w-3.5 text-saffron" />
              Best time: {region.bestSeasonLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-paper/85">
              <MapPin className="h-3.5 w-3.5 text-saffron" />
              Capital: {region.capital} · {statePlaces.length} curated places
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-semibold text-paper">
            {region.name}
          </h1>
          <p className="max-w-2xl text-base sm:text-lg text-paper/85 leading-relaxed">
            {region.tagline}
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <Button
              onClick={handlePlanState}
              className="rounded-full bg-saffron text-ink font-semibold hover:bg-saffron/90 px-6"
            >
              <Sparkles className="h-4 w-4" />
              Plan a {region.name} trip
            </Button>
          </div>
        </div>
      </section>

      {/* Practical Guide: Best Time, How to Reach, Local Food + Interactive State Map */}
      <section className="border-b border-border bg-region-tint/60 py-12 transition-colors duration-500">
        <div className="container grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 lg:col-span-6 space-y-5">
            {guide && (
              <>
                <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-3">
                  <h2 className="font-display text-xl font-semibold">Best time &amp; climate</h2>
                  <p className="text-sm text-muted-ink leading-relaxed">{guide.weatherNote}</p>
                </div>

                <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-3">
                  <h2 className="font-display text-xl font-semibold">How to reach</h2>
                  <ul className="space-y-2.5 text-sm text-muted-ink">
                    <li className="flex items-start gap-2.5">
                      <Plane className="h-4 w-4 shrink-0 text-region-accent mt-0.5" />
                      <span>
                        <strong className="text-foreground">By Air:</strong> {guide.airport}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Train className="h-4 w-4 shrink-0 text-region-accent mt-0.5" />
                      <span>
                        <strong className="text-foreground">By Rail:</strong> {guide.railhead}
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Waypoints className="h-4 w-4 shrink-0 text-region-accent mt-0.5" />
                      <span>
                        <strong className="text-foreground">Highways:</strong> {guide.highways}
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-3">
                  <h2 className="font-display text-xl font-semibold flex items-center gap-2">
                    <Utensils className="h-4 w-4 text-region-accent" />
                    Must-try local food
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {guide.foods.map((dish) => (
                      <span
                        key={dish}
                        className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground"
                      >
                        {dish}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="min-w-0 lg:col-span-6 space-y-2.5">
            <div className="overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-sm">
              <MiniRouteMap
                places={visiblePlaces.slice(0, 15)}
                className="h-[340px] sm:h-[420px] w-full rounded-xl z-0"
              />
            </div>
            <p className="text-xs text-muted-ink px-1">
              Map of {visiblePlaces.length} curated places across {region.name}. Click any pin
              to view its city.
            </p>
          </div>
        </div>
      </section>

      {/* Complete Places Grid for This State */}
      <section className="container pt-14 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold">
            Places to visit in {region.name} ({visiblePlaces.length})
          </h2>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-region-accent text-white'
                  : 'border border-border bg-surface text-muted-ink hover:text-foreground'
              }`}
            >
              All ({statePlaces.length})
            </button>
            {availableCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold capitalize transition-colors ${
                  selectedCategory === cat
                    ? 'bg-region-accent text-white'
                    : 'border border-border bg-surface text-muted-ink hover:text-foreground'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visiblePlaces.map((place) => (
            <DestinationCard key={place.id} place={place} />
          ))}
        </div>
      </section>
    </div>
  );
}
