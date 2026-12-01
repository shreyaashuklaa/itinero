import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { VIBE_CATEGORIES } from '@/data/featuredPlaces';
import { useI18n } from '@/i18n';
import { BlurImage } from '@/components/explore/BlurImage';

export function VibeBentoGrid() {
  const { t } = useI18n();

  return (
    <section className="container py-16 md:py-24 lg:py-28">
      <div className="max-w-xl space-y-2 mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
          {t.sections.vibeKicker}
        </p>
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold">
          {t.sections.vibeTitle}
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 auto-rows-[210px] gap-4">
        {VIBE_CATEGORIES.map((vibe) => (
          <Link
            key={vibe.id}
            to={`/destinations?vibe=${vibe.id}`}
            className={`group relative overflow-hidden rounded-2xl bg-ink shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron ${vibe.span}`}
          >
            <BlurImage
              src={vibe.image}
              alt={`${vibe.title} destinations in India`}
              blurColor="#0E1726"
              className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/35 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3 text-paper">
              <div>
                <h3 className="font-display text-2xl font-semibold">{vibe.title}</h3>
                <p className="mt-1 text-xs sm:text-sm text-paper/80">{vibe.subtitle}</p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-paper/15 text-paper backdrop-blur-sm transition-colors group-hover:bg-saffron group-hover:text-ink">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
