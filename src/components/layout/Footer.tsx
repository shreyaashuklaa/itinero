import { Link } from 'react-router-dom';
import { useI18n } from '@/i18n';
import { ItineroLogo } from '@/components/brand/ItineroLogo';

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-border bg-surface/60">
      <div className="container py-12 space-y-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <ItineroLogo size="md" showWordmark />
            <p className="text-sm text-muted-ink max-w-sm leading-relaxed">
              {t.footer.tagline}
            </p>
            <p className="text-xs text-muted-ink leading-relaxed">{t.footer.credits}</p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
            <div className="space-y-2.5">
              <p className="font-semibold text-foreground">Explore</p>
              <ul className="space-y-2 text-muted-ink">
                <li>
                  <Link to="/destinations" className="hover:text-foreground transition-colors">
                    All Destinations
                  </Link>
                </li>
                <li>
                  <Link to="/destinations?vibe=heritage" className="hover:text-foreground transition-colors">
                    Heritage &amp; Forts
                  </Link>
                </li>
                <li>
                  <Link to="/destinations?vibe=mountains" className="hover:text-foreground transition-colors">
                    Mountains &amp; Passes
                  </Link>
                </li>
                <li>
                  <Link to="/destinations?vibe=beaches" className="hover:text-foreground transition-colors">
                    Beaches &amp; Islands
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-semibold text-foreground">Plan</p>
              <ul className="space-y-2 text-muted-ink">
                <li>
                  <Link to="/planner" className="hover:text-foreground transition-colors">
                    Trip Planner
                  </Link>
                </li>
                <li>
                  <Link to="/budget" className="hover:text-foreground transition-colors">
                    Budget Calculator
                  </Link>
                </li>
                <li>
                  <Link to="/trips" className="hover:text-foreground transition-colors">
                    My Trips
                  </Link>
                </li>
                <li>
                  <Link to="/offline" className="hover:text-foreground transition-colors">
                    Offline Manager
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-semibold text-foreground">Travel Essentials</p>
              <ul className="space-y-2 text-muted-ink">
                <li>
                  <Link to="/emergency" className="hover:text-foreground transition-colors">
                    India Emergency Numbers
                  </Link>
                </li>
                <li>
                  <Link to="/saved" className="hover:text-foreground transition-colors">
                    Saved Places
                  </Link>
                </li>
                <li>
                  <Link to="/profile" className="hover:text-foreground transition-colors">
                    Profile &amp; Preferences
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-ink">
          <span>
            Map tiles ©{' '}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-foreground"
            >
              OpenStreetMap
            </a>{' '}
            contributors · Routing via OSRM · India SVG map (CC-BY-4.0) · Photography via
            Wikimedia Commons &amp; Unsplash License.
          </span>
          <span>100% Free &amp; Open Travel Tech</span>
        </div>
      </div>
    </footer>
  );
}
