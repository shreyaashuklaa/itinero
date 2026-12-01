import { useId } from 'react';
import { cn } from '@/lib/utils';

interface ItineroLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  inverted?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: 'h-8 w-8', text: 'text-lg' },
  md: { box: 'h-10 w-10', text: 'text-xl sm:text-2xl' },
  lg: { box: 'h-12 w-12', text: 'text-2xl sm:text-3xl' },
};

export function ItineroLogo({
  size = 'md',
  showWordmark = true,
  inverted = false,
  className,
}: ItineroLogoProps) {
  const gradId = useId().replace(/:/g, '');
  const dims = SIZE_MAP[size];

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div
        className={cn(
          'relative shrink-0 rounded-xl shadow-sm ring-1 ring-black/10 dark:ring-white/15 overflow-hidden transition-transform duration-300 group-hover:scale-105',
          dims.box
        )}
        style={{
          background:
            'linear-gradient(135deg, hsl(var(--region-accent)) 0%, hsl(var(--saffron)) 55%, hsl(var(--teal)) 100%)',
        }}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full p-1.5"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FAF6EF" />
              <stop offset="100%" stopColor="#FAF6EF" stopOpacity="0.86" />
            </linearGradient>
          </defs>
          <circle
            cx="32"
            cy="32"
            r="23"
            stroke="#FAF6EF"
            strokeOpacity="0.32"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <path
            d="M32 10C22.611 10 15 17.611 15 27C15 39.2 32 54 32 54C32 54 49 39.2 49 27C49 17.611 41.389 10 32 10Z"
            fill={`url(#${gradId})`}
          />
          <circle cx="32" cy="25" r="7.2" fill="#0E1726" />
          <path
            d="M27.2 28C29.4 25.4 31.4 27 33.7 24.4C34.8 23.1 36 22.8 37 23.2"
            stroke="#F28C28"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="35.6" cy="21.5" r="1.5" fill="#FAF6EF" />
        </svg>
      </div>

      {showWordmark && (
        <span
          className={cn(
            'font-display font-semibold tracking-tight leading-none',
            dims.text,
            inverted ? 'text-paper' : 'text-foreground'
          )}
        >
          Itinero<span className="text-saffron">.</span>
        </span>
      )}
    </div>
  );
}
