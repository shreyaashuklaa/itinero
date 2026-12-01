import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Languages,
  LogOut,
  Menu,
  Moon,
  Sparkles,
  Sun,
  User as UserIcon,
  WifiOff,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useI18n } from '@/i18n';
import { useAiStore } from '@/stores/useAiStore';
import { getInitials } from '@/lib/utils';
import { ItineroLogo } from '@/components/brand/ItineroLogo';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { user, profile, guest, isSignedIn, isGuest, signOut } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useI18n();
  const openAiDrawer = useAiStore((s) => s.openDrawer);
  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const overHero = isHome && !scrolled && !mobileOpen;

  const navLinks = [
    { to: '/destinations', label: t.nav.destinations },
    { to: '/planner', label: t.nav.planTrip },
    { to: '/trips', label: t.nav.myTrips },
    { to: '/offline', label: t.nav.offline },
  ];

  const displayName = isSignedIn
    ? profile?.full_name || user?.email?.split('@')[0] || 'Traveler'
    : guest?.displayName || 'Guest';

  const avatarUrl = profile?.avatar_url || (user?.user_metadata?.avatar_url as string | undefined);

  const handleSignOut = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        overHero
          ? 'border-b border-white/15 bg-ink/45 text-paper backdrop-blur-md'
          : 'border-b border-border/80 bg-background/90 text-foreground backdrop-blur-xl'
      }`}
    >
      <div className="container flex h-16 sm:h-[72px] items-center justify-between gap-3">
        <Link
          to="/"
          className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
          onClick={() => setMobileOpen(false)}
        >
          <ItineroLogo size="md" showWordmark inverted={overHero} />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
          {navLinks.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-saffron'
                    : overHero
                      ? 'text-paper/85 hover:text-paper'
                      : 'text-muted-ink hover:text-foreground'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => openAiDrawer()}
            aria-label="Ask Itinero AI"
            className={`hidden md:inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
              overHero
                ? 'border-white/25 bg-white/10 text-paper hover:bg-white/20'
                : 'border-border bg-surface/80 text-foreground hover:border-saffron hover:bg-saffron/10'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-saffron" />
            <span>Ask AI</span>
          </button>

          <button
            type="button"
            onClick={toggleLang}
            aria-label="Toggle language between English and Hindi"
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold transition-colors ${
              overHero
                ? 'border-white/25 bg-white/10 text-paper hover:bg-white/20'
                : 'border-border bg-surface/80 text-foreground hover:bg-muted'
            }`}
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{lang === 'en' ? 'EN' : 'हि'}</span>
          </button>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className={overHero ? 'text-paper hover:bg-white/15 hover:text-paper' : ''}
            aria-label={
              resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>

          {isSignedIn || isGuest ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className={`flex items-center gap-2 rounded-full border p-1 pr-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron ${
                    overHero
                      ? 'border-white/25 bg-white/10 text-paper hover:bg-white/20'
                      : 'border-border bg-surface text-foreground hover:bg-muted'
                  }`}
                  aria-label="Account menu"
                >
                  <Avatar className="h-7 w-7 border-0">
                    {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
                    <AvatarFallback className="bg-saffron text-ink text-xs font-bold">
                      {getInitials(displayName, user?.email)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline max-w-[110px] truncate">{displayName}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-0.5">
                    <span className="text-sm font-semibold text-foreground truncate">
                      {displayName}
                    </span>
                    <span className="text-xs font-normal text-muted-foreground truncate">
                      {isSignedIn ? user?.email : 'Guest mode'}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/profile')}>
                  <UserIcon className="h-4 w-4" />
                  {t.nav.profile}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/offline')}>
                  <WifiOff className="h-4 w-4" />
                  {t.nav.offline}
                </DropdownMenuItem>
                {isGuest && (
                  <DropdownMenuItem onClick={() => navigate('/signup')}>
                    <Sparkles className="h-4 w-4 text-saffron" />
                    Save &amp; Sync Account
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="h-4 w-4" />
                  {t.nav.signOut}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                asChild
                className={overHero ? 'text-paper hover:bg-white/15 hover:text-paper' : ''}
              >
                <Link to="/login">{t.nav.signIn}</Link>
              </Button>
              <Button
                size="sm"
                asChild
                className="rounded-full bg-saffron text-ink font-semibold hover:bg-saffron/90 px-4"
              >
                <Link to="/signup">Get Started</Link>
              </Button>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            className={`lg:hidden ${overHero ? 'text-paper hover:bg-white/15 hover:text-paper' : ''}`}
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-border bg-background text-foreground px-4 py-4 lg:hidden space-y-3">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-accent text-accent-foreground'
                      : 'text-foreground hover:bg-muted'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {!isSignedIn && !isGuest && (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border">
              <Button variant="outline" asChild onClick={() => setMobileOpen(false)}>
                <Link to="/login">{t.nav.signIn}</Link>
              </Button>
              <Button
                asChild
                className="bg-saffron text-ink hover:bg-saffron/90"
                onClick={() => setMobileOpen(false)}
              >
                <Link to="/signup">Get Started</Link>
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
