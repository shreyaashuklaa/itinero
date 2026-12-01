import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Check,
  IndianRupee,
  MapPin,
  Minus,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import { INDIA_REGIONS, MAJOR_START_CITIES } from '@/lib/regions';
import { useI18n } from '@/i18n';
import { usePlannerStore } from '@/stores/usePlannerStore';
import type { BudgetTier, TravellerType } from '@/types/planner';
import { Button } from '@/components/ui/button';

export function HeroPlannerBar() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const {
    fromCity,
    destinations,
    days,
    nights,
    travellers,
    budgetTier,
    customBudgetInr,
    setFromCity,
    setDestinations,
    setDaysNights,
    setTravellers,
    setBudgetTier,
  } = usePlannerStore();

  const [openPopover, setOpenPopover] = useState<
    null | 'from' | 'dest' | 'duration' | 'travellers' | 'budget'
  >(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [fromQuery, setFromQuery] = useState(fromCity);
  const [destQuery, setDestQuery] = useState('');
  const barRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPopover(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const filteredCities = MAJOR_START_CITIES.filter((c) =>
    c.toLowerCase().includes(fromQuery.trim().toLowerCase())
  ).slice(0, 6);

  const filteredDestinations = INDIA_REGIONS.filter(
    (r) =>
      r.name.toLowerCase().includes(destQuery.trim().toLowerCase()) ||
      r.capital.toLowerCase().includes(destQuery.trim().toLowerCase())
  ).slice(0, 10);

  const toggleDestination = (label: string) => {
    if (destinations.includes(label)) {
      const next = destinations.filter((d) => d !== label);
      setDestinations(next.length > 0 ? next : [label]);
    } else {
      setDestinations([...destinations, label].slice(0, 4));
    }
  };

  const handleTravellerPreset = (type: TravellerType) => {
    if (type === 'solo') setTravellers({ type, adults: 1, kids: 0 });
    else if (type === 'couple') setTravellers({ type, adults: 2, kids: 0 });
    else setTravellers({ type, adults: 2, kids: 2 });
  };

  const travellerLabel =
    travellers.type === 'solo'
      ? 'Solo (1)'
      : travellers.type === 'couple'
        ? 'Couple (2)'
        : `Family (${travellers.adults}A${travellers.kids > 0 ? ` + ${travellers.kids}K` : ''})`;

  const budgetLabel =
    budgetTier === 'custom'
      ? `₹${customBudgetInr.toLocaleString('en-IN')}`
      : budgetTier === 'budget'
        ? 'Budget'
        : budgetTier === 'mid'
          ? 'Mid-range'
          : 'Premium';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setOpenPopover(null);
    setMobileSheetOpen(false);
    navigate('/planner');
  };

  return (
    <>
      {/* Desktop & Tablet Floating Glass Planner Bar */}
      <form
        ref={barRef}
        onSubmit={handleSubmit}
        className="hidden md:block relative rounded-2xl border border-white/25 bg-ink/70 p-2.5 text-paper shadow-2xl backdrop-blur-xl"
      >
        <div className="grid grid-cols-12 items-center gap-1.5">
          {/* From City Autocomplete */}
          <div className="relative col-span-2">
            <button
              type="button"
              onClick={() => setOpenPopover(openPopover === 'from' ? null : 'from')}
              className="w-full rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
            >
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-paper/65">
                {t.hero.from}
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-sm font-medium truncate">
                <MapPin className="h-3.5 w-3.5 text-saffron shrink-0" />
                <span className="truncate">{fromCity}</span>
              </span>
            </button>

            {openPopover === 'from' && (
              <div className="absolute left-0 bottom-full z-50 mb-3 w-64 rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-2xl">
                <input
                  type="text"
                  value={fromQuery}
                  onChange={(e) => setFromQuery(e.target.value)}
                  placeholder="Type Indian city..."
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-saffron"
                  autoFocus
                />
                <ul className="mt-2 max-h-48 overflow-y-auto space-y-0.5">
                  {filteredCities.map((city) => (
                    <li key={city}>
                      <button
                        type="button"
                        onClick={() => {
                          setFromCity(city);
                          setFromQuery(city);
                          setOpenPopover(null);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-muted"
                      >
                        <span>{city}</span>
                        {fromCity === city && <Check className="h-3.5 w-3.5 text-teal" />}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Destinations Multi-Select */}
          <div className="relative col-span-3 border-l border-white/15 pl-1.5">
            <button
              type="button"
              onClick={() => setOpenPopover(openPopover === 'dest' ? null : 'dest')}
              className="w-full rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
            >
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-paper/65">
                {t.hero.destinations}
              </span>
              <span className="mt-0.5 block text-sm font-medium truncate">
                {destinations.join(', ')}
              </span>
            </button>

            {openPopover === 'dest' && (
              <div className="absolute left-0 bottom-full z-50 mb-3 w-72 rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-2xl">
                <input
                  type="text"
                  value={destQuery}
                  onChange={(e) => setDestQuery(e.target.value)}
                  placeholder="Search state or city..."
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-saffron"
                  autoFocus
                />
                <p className="mt-2 text-[11px] font-medium text-muted-ink">
                  Select up to 4 destinations
                </p>
                <ul className="mt-1 max-h-52 overflow-y-auto space-y-0.5">
                  {filteredDestinations.map((r) => {
                    const label = r.capital === r.name ? r.name : `${r.capital}, ${r.name}`;
                    const shortLabel = r.capital === r.name ? r.name : r.capital;
                    const active = destinations.includes(shortLabel) || destinations.includes(r.name);
                    return (
                      <li key={r.id}>
                        <button
                          type="button"
                          onClick={() => toggleDestination(shortLabel)}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm ${
                            active ? 'bg-accent font-semibold text-accent-foreground' : 'hover:bg-muted'
                          }`}
                        >
                          <span className="truncate">{label}</span>
                          {active && <Check className="h-3.5 w-3.5 text-teal shrink-0" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          {/* Days + Nights Stepper */}
          <div className="relative col-span-2 border-l border-white/15 pl-1.5">
            <button
              type="button"
              onClick={() => setOpenPopover(openPopover === 'duration' ? null : 'duration')}
              className="w-full rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
            >
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-paper/65">
                {t.hero.duration}
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-sm font-medium tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-saffron shrink-0" />
                <span>
                  {days}D / {nights}N
                </span>
              </span>
            </button>

            {openPopover === 'duration' && (
              <div className="absolute left-0 bottom-full z-50 mb-3 w-60 rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Days</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDaysNights(days - 1, Math.max(0, days - 2))}
                      className="flex h-7 w-7 items-center justify-center rounded-full border hover:bg-muted"
                      aria-label="Decrease days"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold tabular-nums">
                      {days}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDaysNights(days + 1, days)}
                      className="flex h-7 w-7 items-center justify-center rounded-full border hover:bg-muted"
                      aria-label="Increase days"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Nights</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDaysNights(days, nights - 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full border hover:bg-muted"
                      aria-label="Decrease nights"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold tabular-nums">
                      {nights}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDaysNights(days, nights + 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-full border hover:bg-muted"
                      aria-label="Increase nights"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Travellers Popover */}
          <div className="relative col-span-2 border-l border-white/15 pl-1.5">
            <button
              type="button"
              onClick={() => setOpenPopover(openPopover === 'travellers' ? null : 'travellers')}
              className="w-full rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
            >
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-paper/65">
                {t.hero.travellers}
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-sm font-medium truncate">
                <Users className="h-3.5 w-3.5 text-saffron shrink-0" />
                <span className="truncate">{travellerLabel}</span>
              </span>
            </button>

            {openPopover === 'travellers' && (
              <div className="absolute right-0 bottom-full z-50 mb-3 w-64 rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-2xl space-y-3">
                <div className="grid grid-cols-3 gap-1.5">
                  {(['solo', 'couple', 'family'] as TravellerType[]).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleTravellerPreset(preset)}
                      className={`rounded-lg py-1.5 text-xs font-semibold capitalize ${
                        travellers.type === preset
                          ? 'bg-saffron text-ink'
                          : 'border hover:bg-muted'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm font-medium">Adults</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setTravellers({
                          ...travellers,
                          adults: Math.max(1, travellers.adults - 1),
                        })
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-full border hover:bg-muted"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-5 text-center text-sm font-semibold tabular-nums">
                      {travellers.adults}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setTravellers({
                          ...travellers,
                          adults: Math.min(10, travellers.adults + 1),
                        })
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-full border hover:bg-muted"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Kids</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setTravellers({
                          ...travellers,
                          kids: Math.max(0, travellers.kids - 1),
                        })
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-full border hover:bg-muted"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-5 text-center text-sm font-semibold tabular-nums">
                      {travellers.kids}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setTravellers({
                          ...travellers,
                          type: 'family',
                          kids: Math.min(8, travellers.kids + 1),
                        })
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-full border hover:bg-muted"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Budget Tier or Custom INR */}
          <div className="relative col-span-1 border-l border-white/15 pl-1.5">
            <button
              type="button"
              onClick={() => setOpenPopover(openPopover === 'budget' ? null : 'budget')}
              className="w-full rounded-xl px-2 py-2 text-left transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
            >
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-paper/65">
                {t.hero.budget}
              </span>
              <span className="mt-0.5 block text-xs font-medium truncate tabular-nums">
                {budgetLabel}
              </span>
            </button>

            {openPopover === 'budget' && (
              <div className="absolute right-0 bottom-full z-50 mb-3 w-60 rounded-2xl border border-border bg-popover p-3.5 text-popover-foreground shadow-2xl space-y-2.5">
                {(['budget', 'mid', 'premium', 'custom'] as BudgetTier[]).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setBudgetTier(tier)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm capitalize ${
                      budgetTier === tier ? 'bg-accent font-semibold text-accent-foreground' : 'hover:bg-muted'
                    }`}
                  >
                    <span>{tier === 'mid' ? 'Mid-range' : tier}</span>
                    {budgetTier === tier && <Check className="h-3.5 w-3.5 text-teal" />}
                  </button>
                ))}
                {budgetTier === 'custom' && (
                  <div className="relative pt-1">
                    <IndianRupee className="absolute left-2.5 top-3.5 h-3.5 w-3.5 text-muted-ink" />
                    <input
                      type="number"
                      min={2000}
                      step={500}
                      value={customBudgetInr}
                      onChange={(e) => setBudgetTier('custom', Number(e.target.value))}
                      className="w-full rounded-lg border border-border bg-background pl-7 pr-3 py-1.5 text-sm text-foreground tabular-nums"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* CTA */}
          <div className="col-span-2 pl-1">
            <Button
              type="submit"
              className="h-12 w-full rounded-xl bg-saffron text-ink font-semibold hover:bg-saffron/90 shadow-md px-3"
            >
              <span className="truncate">{t.hero.planCta}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Button>
          </div>
        </div>
      </form>

      {/* Mobile Compact Trigger (< md) */}
      <div className="md:hidden">
        <button
          type="button"
          onClick={() => setMobileSheetOpen(true)}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/25 bg-ink/70 p-4 text-left text-paper shadow-xl backdrop-blur-xl"
        >
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-semibold truncate">
              {fromCity} → {destinations.join(', ')}
            </p>
            <p className="text-xs text-paper/75 tabular-nums">
              {days}D/{nights}N · {travellerLabel} · {budgetLabel}
            </p>
          </div>
          <span className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-saffron px-3.5 text-xs font-bold text-ink">
            <Search className="h-3.5 w-3.5" />
            Plan
          </span>
        </button>
      </div>

      {/* Mobile Bottom Sheet */}
      {mobileSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/60 backdrop-blur-sm md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Trip planner setup"
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-h-[88vh] overflow-y-auto rounded-t-3xl border-t border-border bg-background p-5 text-foreground space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">Plan your India trip</h2>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="rounded-full p-2 hover:bg-muted"
                aria-label="Close planner sheet"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-ink">
                {t.hero.from}
              </label>
              <select
                value={fromCity}
                onChange={(e) => setFromCity(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm font-medium"
              >
                {MAJOR_START_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-ink">
                {t.hero.destinations}
              </label>
              <select
                value={destinations[0] || 'Jaipur'}
                onChange={(e) => setDestinations([e.target.value])}
                className="h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm font-medium"
              >
                {INDIA_REGIONS.map((r) => (
                  <option key={r.id} value={r.capital === r.name ? r.name : r.capital}>
                    {r.capital === r.name ? r.name : `${r.capital}, ${r.name}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-surface p-3 flex items-center justify-between">
                <span className="text-xs font-semibold">Days</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDaysNights(days - 1, Math.max(0, days - 2))}
                    className="h-7 w-7 rounded-full border flex items-center justify-center"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-sm font-bold tabular-nums">{days}</span>
                  <button
                    type="button"
                    onClick={() => setDaysNights(days + 1, days)}
                    className="h-7 w-7 rounded-full border flex items-center justify-center"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface p-3 flex items-center justify-between">
                <span className="text-xs font-semibold">Nights</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDaysNights(days, nights - 1)}
                    className="h-7 w-7 rounded-full border flex items-center justify-center"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-sm font-bold tabular-nums">{nights}</span>
                  <button
                    type="button"
                    onClick={() => setDaysNights(days, nights + 1)}
                    className="h-7 w-7 rounded-full border flex items-center justify-center"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['solo', 'couple', 'family'] as TravellerType[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleTravellerPreset(preset)}
                  className={`rounded-xl py-2.5 text-xs font-semibold capitalize ${
                    travellers.type === preset
                      ? 'bg-saffron text-ink'
                      : 'border border-border bg-surface'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-2">
              {(['budget', 'mid', 'premium', 'custom'] as BudgetTier[]).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setBudgetTier(tier)}
                  className={`rounded-xl py-2 text-xs font-semibold capitalize ${
                    budgetTier === tier
                      ? 'bg-teal text-white'
                      : 'border border-border bg-surface'
                  }`}
                >
                  {tier === 'mid' ? 'Mid' : tier}
                </button>
              ))}
            </div>

            <Button
              type="submit"
              className="h-12 w-full rounded-xl bg-saffron text-ink font-semibold hover:bg-saffron/90"
            >
              {t.hero.planCta}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
