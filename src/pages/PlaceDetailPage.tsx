import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Heart,
  IndianRupee,
  Lightbulb,
  MapPin,
  Navigation,
  Plane,
  Plus,
  Train,
} from 'lucide-react';
import { getRegionBySlug } from '@/lib/regions';
import { FEATURED_PLACES } from '@/data/featuredPlaces';
import { EXTRA_HUB_PLACES } from '@/data/staysAndHubs';
import { STATE_EDITORIAL_GUIDES } from '@/data/catalog/stateGuides';
import { haversineDistanceKm } from '@/engines/routing/haversine';
import { usePlaces } from '@/hooks/usePlaces';
import { useFavorites } from '@/hooks/useFavorites';
import { useRegionAccent } from '@/contexts/RegionAccentContext';
import { usePlannerStore } from '@/stores/usePlannerStore';
import { DestinationCard } from '@/components/explore/DestinationCard';
import { MiniRouteMap } from '@/components/map/MiniRouteMap';
import { Button } from '@/components/ui/button';

export function PlaceDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data: allPlaces = [] } = usePlaces();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { setRegionAccent } = useRegionAccent();
  const { destinations, setDestinations } = usePlannerStore();

  const [addedToTrip, setAddedToTrip] = useState(false);

  const place = useMemo(() => {
    const combined = [...allPlaces, ...FEATURED_PLACES, ...EXTRA_HUB_PLACES];
    return combined.find((p) => p.slug === slug);
  }, [allPlaces, slug]);

  const region = place ? getRegionBySlug(place.stateSlug) : undefined;
  const stateGuide = place ? STATE_EDITORIAL_GUIDES[place.stateSlug] : undefined;

  useEffect(() => {
    setRegionAccent(region?.regionAccent ?? 'india');
    return () => setRegionAccent('india');
  }, [region, setRegionAccent]);

  const nearbyPlaces = useMemo(() => {
    if (!place) return [];
    return allPlaces
      .filter((p) => p.id !== place.id)
      .map((candidate) => ({
        place: candidate,
        distanceKm: haversineDistanceKm(place.lat, place.lng, candidate.lat, candidate.lng),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 3);
  }, [allPlaces, place]);

  if (!place) {
    return (
      <div className="container py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-semibold">Place not found</h1>
        <p className="text-sm text-muted-ink">
          We couldn&apos;t locate that destination in our India catalog.
        </p>
        <Button asChild className="rounded-full">
          <Link to="/destinations">Browse Destinations</Link>
        </Button>
      </div>
    );
  }

  const saved = isFavorite(place.id);

  const handleAddToTrip = () => {
    const next = destinations.includes(place.city)
      ? destinations
      : [...destinations, place.city].slice(0, 4);
    setDestinations(next);
    setAddedToTrip(true);
  };

  return (
    <div className="pb-20">
      {/* Full-Bleed Photographic Header */}
      <section className="relative overflow-hidden border-b border-border bg-ink text-paper">
        <img
          src={place.image}
          alt={`${place.name}, ${place.city}`}
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/35" />

        <div className="relative z-10 container py-14 sm:py-20 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to={`/states/${place.stateSlug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-paper/85 hover:text-paper"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {place.stateName} Guide
            </Link>
            <span className="text-xs text-paper/75">Photo: {place.imageCredit}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-region-accent px-3 py-1 text-xs font-semibold capitalize text-white">
              {place.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-paper/85">
              <MapPin className="h-3.5 w-3.5 text-saffron" />
              {place.city}, {place.stateName}
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-paper max-w-4xl">
            {place.name}
          </h1>
          <p className="max-w-2xl text-base sm:text-lg text-paper/85 leading-relaxed">
            {place.summary}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Button
              onClick={handleAddToTrip}
              className="rounded-full bg-saffron text-ink font-semibold hover:bg-saffron/90 px-6"
            >
              {addedToTrip ? (
                <>
                  <Check className="h-4 w-4" />
                  Added {place.city} to Trip
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Add to Trip
                </>
              )}
            </Button>

            {addedToTrip && (
              <Button
                variant="outline"
                onClick={() => navigate('/planner')}
                className="rounded-full border-white/30 bg-white/10 text-paper hover:bg-white/20 hover:text-paper"
              >
                Open Trip Planner →
              </Button>
            )}

            <Button
              variant="outline"
              onClick={() => void toggleFavorite(place.id)}
              className="rounded-full border-white/30 bg-white/10 text-paper hover:bg-white/20 hover:text-paper"
            >
              <Heart className={`h-4 w-4 ${saved ? 'fill-saffron text-saffron' : ''}`} />
              {saved ? 'Saved' : 'Save place'}
            </Button>
          </div>
        </div>
      </section>

      {/* Practical Facts Strip */}
      <section className="border-b border-border bg-region-tint/60 py-6">
        <div className="container grid grid-cols-2 md:grid-cols-4 gap-4 tabular-nums">
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-ink flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-region-accent" />
              Opening Hours
            </p>
            <p className="mt-1 font-semibold text-sm text-foreground">{place.openingHours}</p>
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-ink flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-region-accent" />
              Best Months
            </p>
            <p className="mt-1 font-semibold text-sm text-foreground">{place.bestMonthsLabel}</p>
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-ink flex items-center gap-1.5">
              <Navigation className="h-3.5 w-3.5 text-region-accent" />
              Visit Duration
            </p>
            <p className="mt-1 font-semibold text-sm text-foreground">
              {Math.round((place.visitDurationMin / 60) * 10) / 10} hours
            </p>
          </div>

          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-ink flex items-center gap-1.5">
              <IndianRupee className="h-3.5 w-3.5 text-region-accent" />
              Entry Fee
            </p>
            <p className="mt-1 font-semibold text-xs sm:text-sm text-foreground">
              {place.entryFeeIndian === 0
                ? 'Free entry'
                : `₹${place.entryFeeIndian} Indian · ₹${place.entryFeeForeign} Foreign`}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content + Interactive Location Map */}
      <div className="container pt-12 grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="min-w-0 lg:col-span-7 space-y-8">
          <div className="space-y-3">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">About {place.name}</h2>
            <p className="text-base text-muted-ink leading-relaxed">{place.description}</p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
            <h3 className="font-display text-xl font-semibold flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-saffron" />
              Insider tips
            </h3>
            <ul className="space-y-2 text-sm text-muted-ink">
              {place.tips.map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-region-accent shrink-0" />
                  <span>{tip}</span>
                </li>
              ))}
              {place.entryFeeChild > 0 && (
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-region-accent shrink-0" />
                  <span>Child entry ticket: ₹{place.entryFeeChild}.</span>
                </li>
              )}
            </ul>
          </div>

          {stateGuide && (
            <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
              <h3 className="font-display text-xl font-semibold">How to reach {place.city}</h3>
              <ul className="space-y-2.5 text-sm text-muted-ink">
                <li className="flex items-start gap-2.5">
                  <Plane className="h-4 w-4 shrink-0 text-teal mt-0.5" />
                  <span>
                    <strong className="text-foreground">Nearest Airport:</strong>{' '}
                    {stateGuide.airport}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Train className="h-4 w-4 shrink-0 text-teal mt-0.5" />
                  <span>
                    <strong className="text-foreground">Railhead:</strong> {stateGuide.railhead}
                  </span>
                </li>
              </ul>
            </div>
          )}
        </div>

        <div className="min-w-0 lg:col-span-5 space-y-3 lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-sm">
            <MiniRouteMap
              places={[place, ...nearbyPlaces.map((n) => n.place)]}
              className="h-[340px] w-full rounded-xl z-0"
            />
          </div>
          <p className="text-xs text-muted-ink px-1">
            Pin 1 marks {place.name} ({place.lat.toFixed(3)}, {place.lng.toFixed(3)}) along
            with the nearest sights.
          </p>
        </div>
      </div>

      {/* Nearby Places */}
      {nearbyPlaces.length > 0 && (
        <section className="container pt-16 space-y-6">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold">
            Nearby sights worth pairing
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {nearbyPlaces.map(({ place: np, distanceKm }) => (
              <div key={np.id} className="space-y-2">
                <DestinationCard place={np} />
                <p className="text-xs font-medium text-teal px-1 tabular-nums">
                  {distanceKm.toFixed(1)} km from {place.name}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
