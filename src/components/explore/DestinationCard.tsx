import { Link } from 'react-router-dom';
import type { Place } from '@/types/place';
import { BlurImage } from '@/components/explore/BlurImage';

interface DestinationCardProps {
  place: Place;
}

export function DestinationCard({ place }: DestinationCardProps) {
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
        <span className="absolute right-4 top-4 rounded-full bg-ink/60 px-2.5 py-1 text-[11px] font-medium capitalize text-paper backdrop-blur-sm">
          {place.category}
        </span>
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
            {Math.round(place.visitDurationMin / 60 * 10) / 10} hr ·{' '}
            {place.entryFeeIndian === 0 ? 'Free entry' : `₹${place.entryFeeIndian}`}
          </span>
          <span className="truncate opacity-80">{place.imageCredit}</span>
        </div>
      </div>
    </Link>
  );
}
