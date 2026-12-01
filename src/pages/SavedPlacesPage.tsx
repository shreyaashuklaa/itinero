import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Compass } from 'lucide-react';
import { usePlaces } from '@/hooks/usePlaces';
import { useFavorites } from '@/hooks/useFavorites';
import { DestinationCard } from '@/components/explore/DestinationCard';
import { Button } from '@/components/ui/button';

export function SavedPlacesPage() {
  const { data: allPlaces = [] } = usePlaces();
  const { favoriteIds } = useFavorites();

  const savedPlaces = useMemo(
    () => allPlaces.filter((p) => favoriteIds.includes(p.id)),
    [allPlaces, favoriteIds]
  );

  return (
    <div className="container py-12 sm:py-16 space-y-8 min-h-[70vh]">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
            Bookmarks
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold">Saved Places</h1>
          <p className="text-sm sm:text-base text-muted-ink">
            {savedPlaces.length} {savedPlaces.length === 1 ? 'place' : 'places'} saved for
            your upcoming India routes.
          </p>
        </div>

        <Button asChild variant="outline" className="rounded-full">
          <Link to="/destinations">
            <Compass className="h-4 w-4" />
            Explore more places
          </Link>
        </Button>
      </div>

      {savedPlaces.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-12 text-center space-y-4">
          <Bookmark className="mx-auto h-10 w-10 text-saffron" />
          <h2 className="font-display text-2xl font-semibold">No saved places yet</h2>
          <p className="text-sm text-muted-ink max-w-md mx-auto">
            Tap the heart icon on any fort, waterfall, beach, or food market to build your
            shortlist.
          </p>
          <Button asChild className="rounded-full bg-saffron text-ink font-semibold hover:bg-saffron/90">
            <Link to="/destinations">Discover 550+ Places</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {savedPlaces.map((place) => (
            <DestinationCard key={place.id} place={place} />
          ))}
        </div>
      )}
    </div>
  );
}
