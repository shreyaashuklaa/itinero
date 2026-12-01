import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FEATURED_PLACES } from '@/data/featuredPlaces';
import { useI18n } from '@/i18n';
import { DestinationCard } from '@/components/explore/DestinationCard';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function TrendingCarousel() {
  const { t } = useI18n();
  const trackRef = useRef<HTMLDivElement | null>(null);

  const currentMonth = new Date().getMonth() + 1;
  const monthName = MONTH_NAMES[currentMonth - 1];

  const seasonalPlaces = FEATURED_PLACES.filter((p) =>
    p.bestMonths.includes(currentMonth)
  );
  const displayPlaces =
    seasonalPlaces.length >= 4 ? seasonalPlaces : FEATURED_PLACES.slice(0, 8);

  const scrollTrack = (dir: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir === 'left' ? -360 : 360,
      behavior: 'smooth',
    });
  };

  return (
    <section className="border-y border-border bg-surface/50 py-16 md:py-24">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
              {t.sections.trendingKicker} · {monthName.toUpperCase()}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold">
              {t.sections.trendingTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollTrack('left')}
              aria-label="Scroll seasonal places left"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface hover:bg-muted transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack('right')}
              aria-label="Scroll seasonal places right"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface hover:bg-muted transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="no-scrollbar flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory"
        >
          {displayPlaces.map((place) => (
            <div
              key={place.id}
              className="w-[280px] sm:w-[310px] shrink-0 snap-start"
            >
              <DestinationCard place={place} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
