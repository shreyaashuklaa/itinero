import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <div className="container flex min-h-[65vh] flex-col items-center justify-center py-16 text-center space-y-5">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">404</p>
      <h1 className="font-display text-4xl sm:text-5xl font-semibold">
        Off the mapped trail
      </h1>
      <p className="max-w-md text-sm sm:text-base text-muted-ink">
        The route or page you requested doesn&apos;t exist. Head back to explore all 36 Indian
        states and union territories.
      </p>
      <Button asChild className="rounded-full bg-saffron text-ink font-semibold hover:bg-saffron/90">
        <Link to="/">
          <ArrowLeft className="h-4 w-4" />
          Return Home
        </Link>
      </Button>
    </div>
  );
}
