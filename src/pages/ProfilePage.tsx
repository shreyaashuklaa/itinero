import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  Bookmark,
  Check,
  Clock,
  Compass,
  LogOut,
  MapPin,
  Navigation,
  PhoneCall,
  Sparkles,
  Star,
  WifiOff,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/i18n';
import { FEATURED_PLACES } from '@/data/featuredPlaces';
import {
  CITY_COORDINATES,
  CURATED_STAYS,
  EXTRA_HUB_PLACES,
  type StayRecommendation,
} from '@/data/staysAndHubs';
import { estimateOfflineLeg, haversineDistanceKm } from '@/engines/routing/haversine';
import { MAJOR_START_CITIES } from '@/lib/regions';
import { getInitials } from '@/lib/utils';
import { usePlannerStore } from '@/stores/usePlannerStore';
import type { BudgetLevel, PreferredLanguage, TravelPace } from '@/types/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BlurImage } from '@/components/explore/BlurImage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const PACE_CHOICES: { id: TravelPace; label: string; hint: string }[] = [
  { id: 'relaxed', label: 'Relaxed', hint: '2–3 sights/day' },
  { id: 'normal', label: 'Balanced', hint: '3–4 sights/day' },
  { id: 'packed', label: 'Packed', hint: '5+ sights/day' },
];

const BUDGET_CHOICES: { id: BudgetLevel; label: string; hint: string }[] = [
  { id: 'budget', label: 'Backpacker', hint: '₹2.4k/day' },
  { id: 'medium', label: 'Mid-range', hint: '₹5.8k/day' },
  { id: 'luxury', label: 'Premium', hint: '₹14.5k/day' },
];

function formatTravelSummary(distanceKm: number, from: { lat: number; lng: number }, to: { lat: number; lng: number }) {
  if (distanceKm > 550) {
    const flight = estimateOfflineLeg(from, to, 'flight');
    const hrs = Math.floor(flight.durationMin / 60);
    const mins = flight.durationMin % 60;
    return `${Math.round(distanceKm)} km · ~${hrs}h ${mins}m flight`;
  }
  const drive = estimateOfflineLeg(from, to, 'car');
  if (drive.durationMin >= 60) {
    const hrs = Math.floor(drive.durationMin / 60);
    const mins = drive.durationMin % 60;
    return `${drive.distanceKm} km · ${hrs}h ${mins}m drive`;
  }
  return `${drive.distanceKm} km · ${drive.durationMin} min drive`;
}

export function ProfilePage() {
  const { user, profile, guest, isSignedIn, isGuest, updateProfile, signOut } = useAuth();
  const { setLang } = useI18n();
  const { setFromCity, setDestinations, setPace: setStorePace, setBudgetTier } =
    usePlannerStore();
  const navigate = useNavigate();
  const recsRef = useRef<HTMLElement | null>(null);

  const [fullName, setFullName] = useState('');
  const [homeCity, setHomeCity] = useState('New Delhi');
  const [language, setLanguage] = useState<PreferredLanguage>('en');
  const [pace, setPace] = useState<TravelPace>('normal');
  const [budget, setBudget] = useState<BudgetLevel>('medium');
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAllStayTiers, setShowAllStayTiers] = useState(false);

  // Active applied preferences that drive the live Places & Stays showcase
  const [appliedCity, setAppliedCity] = useState('New Delhi');
  const [appliedPace, setAppliedPace] = useState<TravelPace>('normal');
  const [appliedBudget, setAppliedBudget] = useState<BudgetLevel>('medium');

  useEffect(() => {
    if (isSignedIn && profile) {
      const city = profile.home_city || 'New Delhi';
      const p = profile.preferred_pace || 'normal';
      const b = profile.preferred_budget || 'medium';
      setFullName(profile.full_name || '');
      setHomeCity(city);
      setLanguage(profile.preferred_language || 'en');
      setPace(p);
      setBudget(b);
      setAppliedCity(city);
      setAppliedPace(p);
      setAppliedBudget(b);
    } else if (isGuest && guest) {
      setFullName(guest.displayName);
      setHomeCity(guest.homeCity);
      setLanguage(guest.preferredLanguage || 'en');
      setPace(guest.preferredPace);
      setBudget(guest.preferredBudget);
      setAppliedCity(guest.homeCity);
      setAppliedPace(guest.preferredPace);
      setAppliedBudget(guest.preferredBudget);
    }
  }, [isSignedIn, isGuest, profile, guest]);

  const allPlaces = useMemo(() => [...EXTRA_HUB_PLACES, ...FEATURED_PLACES], []);

  const originCoords = CITY_COORDINATES[appliedCity] ?? CITY_COORDINATES['New Delhi'];

  const recommendedPlaces = useMemo(() => {
    const count = appliedPace === 'relaxed' ? 4 : appliedPace === 'packed' ? 8 : 6;
    return [...allPlaces]
      .map((place) => {
        const distKm = haversineDistanceKm(
          originCoords.lat,
          originCoords.lng,
          place.lat,
          place.lng
        );
        return {
          place,
          distKm,
          travelText: formatTravelSummary(distKm, originCoords, place),
        };
      })
      .sort((a, b) => a.distKm - b.distKm)
      .slice(0, count);
  }, [allPlaces, originCoords, appliedPace]);

  const recommendedStays = useMemo(() => {
    const filtered = showAllStayTiers
      ? CURATED_STAYS
      : CURATED_STAYS.filter((s) => s.tier === appliedBudget);

    const pool = filtered.length > 0 ? filtered : CURATED_STAYS;

    return [...pool]
      .map((stay: StayRecommendation) => ({
        stay,
        distKm: haversineDistanceKm(originCoords.lat, originCoords.lng, stay.lat, stay.lng),
      }))
      .sort((a, b) => a.distKm - b.distKm)
      .slice(0, 4);
  }, [appliedBudget, originCoords, showAllStayTiers]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMessage(null);

    const nextCity = homeCity.trim() || 'New Delhi';

    const { error: updateError } = await updateProfile({
      full_name: fullName.trim(),
      home_city: nextCity,
      preferred_language: language,
      preferred_pace: pace,
      preferred_budget: budget,
    });

    setSaving(false);
    if (updateError) {
      setError(updateError);
      return;
    }

    setLang(language);
    setAppliedCity(nextCity);
    setAppliedPace(pace);
    setAppliedBudget(budget);
    setShowAllStayTiers(false);

    // Sync into Planner Store so clicking Plan goes straight into their configured trip
    setFromCity(nextCity);
    setStorePace(pace);
    setBudgetTier(budget === 'budget' ? 'budget' : budget === 'luxury' ? 'premium' : 'mid');

    setSavedMessage(
      `Preferences saved — showing places & ${
        budget === 'budget' ? 'Backpacker' : budget === 'luxury' ? 'Premium' : 'Mid-range'
      } stays curated from ${nextCity}.`
    );

    requestAnimationFrame(() => {
      recsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handlePlanPlace = (city: string) => {
    setFromCity(appliedCity);
    setDestinations([city]);
    setStorePace(appliedPace);
    setBudgetTier(
      appliedBudget === 'budget'
        ? 'budget'
        : appliedBudget === 'luxury'
          ? 'premium'
          : 'mid'
    );
    navigate('/planner');
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const avatarUrl =
    profile?.avatar_url || (user?.user_metadata?.avatar_url as string | undefined);

  const accountStatus = isSignedIn
    ? 'Verified Traveler'
    : guest?.provider === 'google-preview'
      ? 'Google Profile'
      : 'Guest Explorer';

  const activeBudgetLabel =
    appliedBudget === 'budget'
      ? 'Backpacker'
      : appliedBudget === 'luxury'
        ? 'Premium'
        : 'Mid-range';

  return (
    <div className="pb-20">
      {/* Editorial Traveler Banner */}
      <section className="relative overflow-hidden border-b border-border bg-ink text-paper">
        <img
          src="https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1600&q=80"
          alt="Jaipur sandstone arches"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/55" />

        <div className="relative z-10 container py-10 sm:py-14 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="flex items-center gap-5">
            <Avatar className="h-20 w-20 border-2 border-saffron/70 shadow-lg">
              {avatarUrl && <AvatarImage src={avatarUrl} alt={fullName || 'Traveler'} />}
              <AvatarFallback className="bg-saffron text-ink font-display text-2xl font-semibold">
                {getInitials(fullName, user?.email || guest?.email)}
              </AvatarFallback>
            </Avatar>

            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-paper/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-saffron backdrop-blur-sm">
                {accountStatus}
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-paper">
                {fullName || 'Traveler'}
              </h1>
              <p className="text-xs sm:text-sm text-paper/75 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>{isSignedIn ? user?.email : guest?.email || 'Browsing on this device'}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-saffron" />
                  From {homeCity}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={handleSignOut}
              className="rounded-full border-white/25 bg-white/10 text-paper hover:bg-white/20 hover:text-paper"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </div>
        </div>
      </section>

      {/* Main 12-Column Editorial Dashboard */}
      <div className="container pt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Preferences Form */}
        <div className="min-w-0 lg:col-span-7 rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-sm">
          <div className="pb-6 border-b border-border space-y-1">
            <h2 className="font-display text-2xl font-semibold">Traveler Defaults</h2>
            <p className="text-sm text-muted-ink">
              Personalize your starting city, pace, and budget tier—your matching places &amp;
              stays appear right below.
            </p>
          </div>

          <form onSubmit={handleSave} className="mt-6 space-y-6">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                {error}
              </div>
            )}

            {savedMessage && (
              <div className="rounded-xl border border-teal/30 bg-teal/10 px-4 py-3 text-sm font-medium text-teal flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0" />
                {savedMessage}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Display Name</Label>
                <Input
                  id="profile-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your name"
                  className="h-11 rounded-xl bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-city">Default Start City</Label>
                <select
                  id="profile-city"
                  value={homeCity}
                  onChange={(e) => setHomeCity(e.target.value)}
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {MAJOR_START_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Preferred Travel Pace</Label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {PACE_CHOICES.map((choice) => {
                  const active = pace === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => setPace(choice.id)}
                      className={`rounded-xl border p-3.5 text-left transition-all ${
                        active
                          ? 'border-saffron bg-accent shadow-sm'
                          : 'border-border bg-background hover:bg-muted/60'
                      }`}
                    >
                      <span className="block text-sm font-semibold text-foreground">
                        {choice.label}
                      </span>
                      <span className="block text-xs text-muted-ink mt-0.5">
                        {choice.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Default Budget Tier</Label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {BUDGET_CHOICES.map((choice) => {
                  const active = budget === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => setBudget(choice.id)}
                      className={`rounded-xl border p-3.5 text-left transition-all ${
                        active
                          ? 'border-teal bg-secondary shadow-sm'
                          : 'border-border bg-background hover:bg-muted/60'
                      }`}
                    >
                      <span className="block text-sm font-semibold text-foreground">
                        {choice.label}
                      </span>
                      <span className="block text-xs text-muted-ink mt-0.5 tabular-nums">
                        {choice.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="profile-lang">Interface Language</Label>
              <select
                id="profile-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value as PreferredLanguage)}
                className="h-11 w-full sm:w-64 rounded-xl border border-input bg-background px-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="en">English (EN)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                disabled={saving}
                className="h-11 rounded-full bg-saffron text-ink font-semibold hover:bg-saffron/90 px-7"
              >
                {saving ? 'Updating matches...' : 'Save Preferences'}
              </Button>
            </div>
          </form>
        </div>

        {/* Right: Travel Desk & Quick Links */}
        <div className="min-w-0 lg:col-span-5 space-y-5">
          {isGuest && (
            <div className="rounded-2xl border border-saffron/35 bg-accent/60 p-6 space-y-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-saffron text-ink">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-semibold">
                    Sync across your phone &amp; laptop
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-ink leading-relaxed">
                    Create a free account anytime—your current preferences and saved trips will
                    migrate automatically.
                  </p>
                </div>
              </div>
              <Button
                asChild
                className="w-full rounded-xl bg-ink text-paper hover:bg-ink/90 dark:bg-saffron dark:text-ink"
              >
                <Link to="/signup">Save &amp; Sync Account</Link>
              </Button>
            </div>
          )}

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-4">
            <h3 className="font-display text-xl font-semibold">Your Travel Desk</h3>

            <div className="space-y-2">
              {[
                {
                  to: '/trips',
                  icon: Compass,
                  title: 'My Trips',
                  sub: 'View & edit your day-by-day itineraries',
                },
                {
                  to: '/saved',
                  icon: Bookmark,
                  title: 'Saved Places',
                  sub: 'Bookmarked forts, trails, and food stops',
                },
                {
                  to: '/offline',
                  icon: WifiOff,
                  title: 'Offline Packs',
                  sub: 'Manage downloaded state guides & map tiles',
                },
                {
                  to: '/emergency',
                  icon: PhoneCall,
                  title: 'India Emergency Helplines',
                  sub: '112, 1363 tourist helpline & state contacts',
                },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-background/70 p-3.5 transition-colors hover:bg-muted"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface border border-border text-teal">
                      <item.icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-muted-ink truncate">{item.sub}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-ink" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Immediate Curated Places & Stays Matched to Saved Preferences */}
      <section
        ref={recsRef}
        className="container pt-14 space-y-12"
        aria-label="Personalized places and stays"
      >
        {/* 1. Places to Visit from Start City */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
                Tailored From {appliedCity} · {appliedPace} Pace
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold">
                Places to visit next
              </h2>
              <p className="text-sm text-muted-ink">
                Ranked by real distance and estimated transit time from {appliedCity}.
              </p>
            </div>

            <Button
              variant="outline"
              asChild
              className="rounded-full self-start sm:self-auto"
            >
              <Link to="/destinations">
                Browse all destinations
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recommendedPlaces.map(({ place, travelText }) => (
              <div
                key={place.id}
                className="group overflow-hidden rounded-2xl border border-border bg-surface shadow-sm flex flex-col justify-between transition-shadow hover:shadow-md"
              >
                <div>
                  <Link
                    to={`/places/${place.slug}`}
                    className="block relative h-48 overflow-hidden focus:outline-none focus:ring-2 focus:ring-saffron"
                  >
                    <BlurImage
                      src={place.image}
                      blurColor={place.blurColor}
                      alt={`${place.name}, ${place.city}`}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-paper/90 px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                      {place.bestMonthsLabel}
                    </span>
                    <span className="absolute right-3.5 top-3.5 rounded-full bg-ink/70 px-2.5 py-0.5 text-[11px] font-medium capitalize text-paper">
                      {place.category}
                    </span>
                    <div className="absolute inset-x-3.5 bottom-3 text-paper">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-saffron">
                        {place.city}, {place.stateName}
                      </p>
                      <h3 className="font-display text-xl font-semibold leading-snug group-hover:underline">
                        {place.name}
                      </h3>
                    </div>
                  </Link>

                  <div className="p-4 space-y-2.5">
                    <p className="text-xs sm:text-sm text-muted-ink line-clamp-2">
                      {place.summary}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-ink tabular-nums">
                      <span className="inline-flex items-center gap-1 font-medium text-teal">
                        <Navigation className="h-3.5 w-3.5" />
                        {travelText}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {place.openingHours}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-1 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground tabular-nums">
                    {place.entryFeeIndian === 0
                      ? 'Free entry'
                      : `Entry ₹${place.entryFeeIndian}`}
                  </span>
                  <Button
                    size="sm"
                    onClick={() => handlePlanPlace(place.city)}
                    className="rounded-full bg-saffron text-ink font-semibold hover:bg-saffron/90"
                  >
                    Plan trip
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Recommended Stays & Inns Matched to Budget Tier */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
                {activeBudgetLabel} Stays &amp; Inns
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold">
                Curated stays &amp; heritage inns
              </h2>
              <p className="text-sm text-muted-ink">
                Hand-picked {activeBudgetLabel.toLowerCase()} properties near {appliedCity} and
                your top route hubs.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAllStayTiers((prev) => !prev)}
              className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors self-start sm:self-auto"
            >
              {showAllStayTiers ? `Show ${activeBudgetLabel} only` : 'Compare all stay tiers'}
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {recommendedStays.map(({ stay, distKm }) => (
              <div
                key={stay.id}
                className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm grid sm:grid-cols-12"
              >
                <div className="sm:col-span-5 relative h-44 sm:h-full min-h-[180px]">
                  <BlurImage
                    src={stay.image}
                    blurColor={stay.blurColor}
                    alt={`${stay.name} in ${stay.city}`}
                    className="h-full w-full"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-2.5 py-0.5 text-[11px] font-semibold text-paper backdrop-blur-sm">
                    {stay.type}
                  </span>
                </div>

                <div className="sm:col-span-7 p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-teal">
                          {stay.city}, {stay.stateName}
                        </p>
                        <h3 className="font-display text-xl font-semibold leading-snug">
                          {stay.name}
                        </h3>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground shrink-0">
                        <Star className="h-3 w-3 fill-gold text-gold" />
                        {stay.rating}
                      </span>
                    </div>

                    <p className="text-xs text-muted-ink">
                      {stay.neighborhood} · {Math.round(distKm)} km from {appliedCity}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {stay.highlights.map((h) => (
                        <span
                          key={h}
                          className="rounded-md bg-background border border-border px-2 py-0.5 text-[11px] text-muted-ink"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-border flex items-center justify-between gap-3">
                    <div className="tabular-nums">
                      <span className="font-display text-xl font-semibold text-foreground">
                        ₹{stay.pricePerNightInr.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-muted-ink"> / night</span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handlePlanPlace(stay.city)}
                      className="rounded-full"
                    >
                      <BedDouble className="h-3.5 w-3.5 text-teal" />
                      Include in trip
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
