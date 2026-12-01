import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Sparkles } from 'lucide-react';
import { getRegionBySlug } from '@/lib/regions';
import { FEATURED_PLACES } from '@/data/featuredPlaces';
import { useRegionAccent } from '@/contexts/RegionAccentContext';
import { DestinationCard } from '@/components/explore/DestinationCard';
import { Button } from '@/components/ui/button';

export function StatePage() {
  const { slug = 'rajasthan' } = useParams();
  const region = getRegionBySlug(slug);
  const { setRegionAccent } = useRegionAccent();

  useEffect(() => {
    setRegionAccent(region?.regionAccent ?? 'india');
    return () => setRegionAccent('india');
  }, [region, setRegionAccent]);

  if (!region) {
    return (
      <div className="container py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-semibold">State not found</h1>
        <Button asChild className="rounded-full">
          <Link to="/">Back to India Atlas</Link>
        </Button>
      </div>
    );
  }

  const matchingPlaces = FEATURED_PLACES.filter((p) => p.stateSlug === region.slug);

  return (
    <div className="pb-20">
      <section className="border-b border-border bg-region-tint py-14 sm:py-20 transition-colors duration-500">
        <div className="container space-y-5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-ink hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All 36 States &amp; UTs
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-region-accent px-3 py-1 text-xs font-semibold text-white">
              {region.kind === 'ut' ? 'Union Territory' : 'State Guide'}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-ink">
              <Calendar className="h-3.5 w-3.5" />
              Best time: {region.bestSeasonLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-ink">
              <MapPin className="h-3.5 w-3.5" />
              Capital: {region.capital}
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl font-semibold">{region.name}</h1>
          <p className="max-w-2xl text-base sm:text-lg text-muted-ink leading-relaxed">
            {region.tagline}
          </p>

          <div className="pt-2">
            <Button asChild className="rounded-full bg-saffron text-ink font-semibold hover:bg-saffron/90">
              <Link to="/planner">
                <Sparkles className="h-4 w-4" />
                Plan a {region.name} trip
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container py-14 space-y-6">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold">
          Featured highlights in {region.name}
        </h2>
        {matchingPlaces.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {matchingPlaces.map((place) => (
              <DestinationCard key={place.id} place={place} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-surface p-8 text-center space-y-3">
            <p className="font-display text-xl font-semibold">
              Full 15+ place catalog for {region.name} loads in Stage 4
            </p>
            <p className="text-sm text-muted-ink max-w-md mx-auto">
              Notice how the page accent automatically adapted to {region.name}&apos;s region
              palette.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
