import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import indiaMap from '@svg-maps/india';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import { INDIA_REGIONS, getRegionBySvgId, type IndiaRegion } from '@/lib/regions';
import { useI18n } from '@/i18n';
import { Button } from '@/components/ui/button';

interface SvgLocation {
  id: string;
  name: string;
  path: string;
}

export function IndiaSvgExplorer() {
  const { t } = useI18n();
  const navigate = useNavigate();

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<IndiaRegion>(
    () => INDIA_REGIONS.find((r) => r.slug === 'rajasthan') ?? INDIA_REGIONS[0]
  );
  const [filterText, setFilterText] = useState('');

  const locations = (indiaMap as { viewBox: string; locations: SvgLocation[] }).locations;
  const viewBox = (indiaMap as { viewBox: string }).viewBox;

  const activePreview = useMemo(() => {
    if (hoveredId) {
      return getRegionBySvgId(hoveredId) ?? selectedRegion;
    }
    return selectedRegion;
  }, [hoveredId, selectedRegion]);

  const filteredRegions = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return INDIA_REGIONS;
    return INDIA_REGIONS.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.capital.toLowerCase().includes(q) ||
        r.tagline.toLowerCase().includes(q)
    );
  }, [filterText]);

  return (
    <section className="container py-16 md:py-24 lg:py-28">
      <div className="max-w-2xl space-y-3 mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
          {t.sections.exploreStateKicker}
        </p>
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold">
          {t.sections.exploreStateTitle}
        </h2>
        <p className="text-base text-muted-ink leading-relaxed">
          {t.sections.exploreStateSub}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Interactive SVG Map */}
        <div className="min-w-0 lg:col-span-7 rounded-2xl border border-border bg-surface p-4 sm:p-6 shadow-sm">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
            <div className="min-w-0 md:col-span-7">
              <svg
                viewBox={viewBox}
                className="w-full h-auto max-h-[500px] select-none"
                role="img"
                aria-label="Interactive map of Indian States and Union Territories"
              >
                {locations.map((loc) => {
                  const region = getRegionBySvgId(loc.id);
                  const isActive =
                    activePreview.svgId === loc.id ||
                    (activePreview.id === 'dnhdd' && loc.id === 'dn');
                  return (
                    <path
                      key={loc.id}
                      d={loc.path}
                      tabIndex={0}
                      role="button"
                      aria-label={`Explore ${region?.name ?? loc.name}`}
                      onMouseEnter={() => setHoveredId(loc.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onFocus={() => setHoveredId(loc.id)}
                      onClick={() => {
                        if (region) {
                          setSelectedRegion(region);
                          navigate(`/states/${region.slug}`);
                        }
                      }}
                      onKeyDown={(e) => {
                        if ((e.key === 'Enter' || e.key === ' ') && region) {
                          e.preventDefault();
                          navigate(`/states/${region.slug}`);
                        }
                      }}
                      className={`cursor-pointer stroke-[0.7] transition-colors duration-200 focus:outline-none ${
                        isActive
                          ? 'fill-saffron stroke-ink'
                          : 'fill-surface-alt stroke-border hover:fill-saffron/65'
                      }`}
                    />
                  );
                })}
              </svg>
            </div>

            {/* Live State Spotlight Card */}
            <div className="min-w-0 md:col-span-5 rounded-2xl border border-border bg-background p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-teal/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal">
                  {activePreview.kind === 'ut' ? 'Union Territory' : 'State'}
                </span>
                <span className="text-xs font-medium text-muted-ink">
                  {activePreview.bestSeasonLabel}
                </span>
              </div>

              <div>
                <h3 className="font-display text-2xl font-semibold text-foreground">
                  {activePreview.name}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-ink">
                  <MapPin className="h-3.5 w-3.5 text-terracotta" />
                  Capital: {activePreview.capital}
                </p>
              </div>

              <p className="text-sm text-muted-ink leading-relaxed">
                {activePreview.tagline}
              </p>

              <Button
                asChild
                className="w-full rounded-xl bg-ink text-paper hover:bg-ink/90 dark:bg-saffron dark:text-ink"
              >
                <Link to={`/states/${activePreview.slug}`}>
                  Open {activePreview.name} guide
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Right: Searchable 36-State & UT Directory */}
        <div className="min-w-0 lg:col-span-5 rounded-2xl border border-border bg-surface p-5 shadow-sm flex flex-col h-[548px]">
          <div className="relative mb-3">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-ink" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter 28 states & 8 union territories..."
              aria-label="Filter Indian states and union territories"
              className="h-10 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-saffron"
            />
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-1">
            {filteredRegions.map((region) => {
              const isSelected = activePreview.id === region.id;
              return (
                <Link
                  key={region.id}
                  to={`/states/${region.slug}`}
                  onMouseEnter={() => setSelectedRegion(region)}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                    isSelected
                      ? 'bg-accent text-ink font-semibold dark:text-paper'
                      : 'hover:bg-muted text-foreground'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <span className="block truncate">{region.name}</span>
                    <span className="block text-xs font-normal text-muted-ink truncate">
                      {region.capital} · {region.bestSeasonLabel}
                    </span>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-ink" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
