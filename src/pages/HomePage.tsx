import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Download,
  IndianRupee,
  MapPin,
  Route,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { useI18n } from '@/i18n';
import { HeroPlannerBar } from '@/components/planner/HeroPlannerBar';
import { IndiaSvgExplorer } from '@/components/landing/IndiaSvgExplorer';
import { TrendingCarousel } from '@/components/landing/TrendingCarousel';
import { VibeBentoGrid } from '@/components/landing/VibeBentoGrid';
import { SampleItinerarySection } from '@/components/landing/SampleItinerarySection';
import { Button } from '@/components/ui/button';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function HomePage() {
  const { t } = useI18n();
  const heroRef = useRef<HTMLElement | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installFeedback, setInstallFeedback] = useState<string | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const handleInstallClick = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const res = await installPrompt.userChoice;
      setInstallFeedback(
        res.outcome === 'accepted'
          ? 'Itinero installed on your device.'
          : 'You can install anytime from your browser menu.'
      );
      setInstallPrompt(null);
      return;
    }
    setInstallFeedback(
      'PWA install prompt activates once the service worker is registered—or use "Add to Home Screen" in your browser.'
    );
  };

  return (
    <div className="flex flex-col">
      {/* 1. Full-Viewport Editorial Photographic Hero */}
      <section
        ref={heroRef}
        className="relative -mt-16 sm:-mt-[72px] flex min-h-[100svh] flex-col justify-end overflow-hidden bg-ink text-paper"
      >
        <motion.div
          style={{ y: bgY }}
          className="absolute inset-x-0 -top-[6%] h-[112%] will-change-transform"
        >
          <img
            src="https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1600&q=80"
            alt="Taj Mahal at sunrise along the Yamuna River in Agra, India"
            fetchPriority="high"
            className="h-full w-full object-cover object-[50%_20%]"
          />
        </motion.div>

        {/* Rich editorial gradient for WCAG AA+ readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/35" />

        <div className="relative z-10 container pt-28 pb-10 sm:pb-14 lg:pb-16 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="max-w-4xl space-y-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron">
              {t.hero.kicker}
            </p>
            <h1 className="font-display text-[40px] sm:text-6xl lg:text-[80px] font-semibold tracking-[-0.03em] leading-[1.02] text-paper">
              {t.hero.title}
            </h1>
            <p className="max-w-2xl text-base sm:text-lg text-paper/85 leading-relaxed">
              {t.hero.subtitle}
            </p>
          </motion.div>

          {/* Floating Glass Planner Bar */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="space-y-4"
          >
            <HeroPlannerBar />

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-paper/80">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-saffron" />
                {t.hero.statesCovered}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5 text-saffron" />
                {t.hero.placesCurated}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <WifiOff className="h-3.5 w-3.5 text-teal" />
                {t.hero.offlineReady}
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Explore by State (Interactive SVG India Map + Directory) */}
      <IndiaSvgExplorer />

      {/* 3. Trending This Season (Month-Aware Carousel) */}
      <TrendingCarousel />

      {/* 4. Pick a Vibe (8-Category Bento Grid) */}
      <VibeBentoGrid />

      {/* 5. See a Sample Itinerary (Real Planner Engine + Leaflet Mini-Map) */}
      <SampleItinerarySection />

      {/* 6. How It Works (3 Editorial Steps) */}
      <section className="container py-16 md:py-24 lg:py-28">
        <div className="max-w-xl space-y-2 mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">
            {t.sections.howKicker}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold">
            {t.sections.howTitle}
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              icon: Sparkles,
              title: 'Set days, pace & party',
              body: 'Choose your start city, regions, adults & kids count, and INR budget tier.',
            },
            {
              step: '02',
              icon: Route,
              title: 'Clustered & timed automatically',
              body: 'Nearby places cluster into single-day loops between 08:30 and 20:00 with meals and OSRM road times.',
            },
            {
              step: '03',
              icon: WifiOff,
              title: 'Save offline & go',
              body: 'Download maps, photos, and notes to IndexedDB so your itinerary stays fast without network.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-border bg-surface p-7 shadow-sm flex flex-col justify-between space-y-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-3xl font-semibold text-saffron">
                  {item.step}
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-paper text-ink">
                  <item.icon className="h-5 w-5" />
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-2xl font-semibold">{item.title}</h3>
                <p className="text-sm text-muted-ink leading-relaxed">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Works Offline + Budget Feature Split */}
      <section className="border-t border-border bg-surface/50 py-16 md:py-24">
        <div className="container grid gap-6 lg:grid-cols-2">
          {/* Works Offline */}
          <div className="rounded-2xl border border-border bg-ink p-8 sm:p-10 text-paper flex flex-col justify-between space-y-8">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
                {t.sections.offlineKicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold">
                {t.sections.offlineTitle}
              </h2>
              <p className="text-sm sm:text-base text-paper/80 leading-relaxed max-w-md">
                Save entire state guides, bounding-box OpenStreetMap tiles, and your active
                itinerary directly to your device. Edits sync automatically once you regain
                4G.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  onClick={handleInstallClick}
                  className="rounded-full bg-saffron text-ink font-semibold hover:bg-saffron/90 px-6"
                >
                  <Download className="h-4 w-4" />
                  Install Itinero App
                </Button>
                <Button
                  variant="outline"
                  asChild
                  className="rounded-full border-white/25 bg-transparent text-paper hover:bg-white/10"
                >
                  <Link to="/offline">Open Offline Manager</Link>
                </Button>
              </div>
              {installFeedback && (
                <p className="text-xs text-paper/75">{installFeedback}</p>
              )}
            </div>
          </div>

          {/* Transparent Budget */}
          <div className="rounded-2xl border border-border bg-surface p-8 sm:p-10 flex flex-col justify-between space-y-8 shadow-sm">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                {t.sections.budgetKicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold">
                {t.sections.budgetTitle}
              </h2>
              <p className="text-sm sm:text-base text-muted-ink leading-relaxed max-w-md">
                Calculate realistic stays, inter-city transit, local meals, adult &amp; child
                monument entry fees, plus a 10% contingency buffer—with live Budget vs Premium
                comparison.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-border bg-background p-4 text-center tabular-nums">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-ink">Backpacker</p>
                <p className="mt-1 font-display text-lg font-semibold text-teal">₹2,400/day</p>
              </div>
              <div className="sm:border-x border-border py-2 sm:py-0 border-y sm:border-y-0">
                <p className="text-[11px] uppercase tracking-wider text-muted-ink">Mid-range</p>
                <p className="mt-1 font-display text-lg font-semibold text-foreground">₹5,800/day</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-ink">Premium</p>
                <p className="mt-1 font-display text-lg font-semibold text-terracotta">₹14,500/day</p>
              </div>
            </div>

            <div>
              <Button asChild className="rounded-full bg-ink text-paper hover:bg-ink/90 dark:bg-saffron dark:text-ink px-6">
                <Link to="/budget">
                  <IndianRupee className="h-4 w-4" />
                  Explore Budget Calculator
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
