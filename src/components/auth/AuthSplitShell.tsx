import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MapPin } from 'lucide-react';
import { ItineroLogo } from '@/components/brand/ItineroLogo';

interface AuthSplitShellProps {
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  locationLabel: string;
  quote: string;
  credit: string;
  children: ReactNode;
}

export function AuthSplitShell({
  title,
  subtitle,
  image,
  imageAlt,
  locationLabel,
  quote,
  credit,
  children,
}: AuthSplitShellProps) {
  return (
    <div className="min-h-[calc(100vh-4.5rem)] grid lg:grid-cols-12 bg-background">
      {/* Left Photographic Editorial Panel */}
      <div className="relative hidden lg:flex lg:col-span-6 flex-col justify-between overflow-hidden bg-ink p-12 text-paper">
        <img
          src={image}
          alt={imageAlt}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-ink/35" />

        <div className="relative z-10 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-ink/45 px-4 py-2 text-xs font-medium text-paper backdrop-blur-md transition-colors hover:bg-ink/70"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Itinero
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/50 px-3 py-1.5 text-xs font-medium text-paper/90 backdrop-blur-md">
            <MapPin className="h-3.5 w-3.5 text-saffron" />
            {locationLabel}
          </span>
        </div>

        <div className="relative z-10 max-w-lg space-y-4">
          <p className="font-display text-3xl xl:text-4xl font-semibold leading-snug text-paper">
            &ldquo;{quote}&rdquo;
          </p>
          <div className="flex items-center justify-between text-xs text-paper/75 pt-2 border-t border-white/20">
            <span>36 States &amp; UTs · Offline-First Planner</span>
            <span>Photo: {credit}</span>
          </div>
        </div>
      </div>

      {/* Right Clean Form Column */}
      <div className="lg:col-span-6 flex flex-col justify-center px-5 py-10 sm:px-10 md:px-16 lg:px-14 xl:px-20">
        <div className="mx-auto w-full max-w-md space-y-7">
          <div className="space-y-3">
            <div className="lg:hidden pb-2">
              <ItineroLogo size="md" showWordmark />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-muted-ink leading-relaxed">{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
