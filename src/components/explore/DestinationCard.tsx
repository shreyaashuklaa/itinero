import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import type { Place } from '@/types/place';
import { BlurImage } from '@/components/explore/BlurImage';
import { useFavorites } from '@/hooks/useFavorites';

interface DestinationCardProps {
  place: Place;
}

export function DestinationCard({ place }: DestinationCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(place.id);

  return (
    <Link
      to={`/places/${place.slug}`}
      className="group relative block overflow-hidden rounded-2xl bg-surface shadow-[0_12px_34px_-14px_rgba(14,23,38,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden">
        <BlurImage
          src={place.image}
          blurColor={place.blurColor}
          alt={`${place.name}, ${place.city}, ${place.stateName}`}
          className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-transparent" />

        <span className="absolute left-4 top-4 rounded-full bg-paper/90 px-3 py-1 text-xs font-semibold text-ink backdrop-blur-sm">
          {place.bestMonthsLabel}
        </span>

        <div className="absolute right-3.5 top-3.5 flex items-center gap-1.5">
          <span className="rounded-full bg-ink/60 px-2.5 py-1 text-[11px] font-medium capitalize text-paper backdrop-blur-sm">
            {place.category}
          </span>
          <button
            type="button"
            aria-label={saved ? `Remove ${place.name} from saved` : `Save ${place.name}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              void toggleFavorite(place.id);
            }}
            className={`flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-sm transition-colors ${
              saved
                ? 'bg-saffron text-ink'
                : 'bg-ink/55 text-paper hover:bg-ink/80'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-5 text-paper">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-saffron">
          {place.stateName} · {place.city}
        </p>
        <h3 className="mt-1 font-display text-xl sm:text-2xl font-semibold leading-snug">
          {place.name}
        </h3>
        <p className="mt-1.5 text-xs text-paper/80 line-clamp-2">{place.summary}</p>
        <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-paper/75">
          <span>
            {Math.round((place.visitDurationMin / 60) * 10) / 10} hr ·{' '}
            {place.entryFeeIndian === 0 ? 'Free entry' : `₹${place.entryFeeIndian}`}
          </span>
          <span className="truncate opacity-80">{place.imageCredit}</span>
        </div>
      </div>
    </Link>
  );
}
