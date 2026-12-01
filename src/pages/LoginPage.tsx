import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthSplitShell } from '@/components/auth/AuthSplitShell';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';

interface LocationState {
  from?: string;
  requireFullAccount?: boolean;
}

export function LoginPage() {
  const { signInWithEmail, continueAsGuest } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? null;
  const redirectTo = state?.from || '/profile';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const { error: signInError } = await signInWithEmail(email, password);
    setSubmitting(false);

    if (signInError) {
      setError(signInError);
      return;
    }

    navigate(redirectTo, { replace: true });
  };

  const handleGuest = () => {
    continueAsGuest();
    navigate(state?.requireFullAccount ? '/destinations' : redirectTo, { replace: true });
  };

  return (
    <AuthSplitShell
      title="Welcome back"
      subtitle="Sign in to open your saved routes, offline maps, and travel notes."
      image="https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1400&q=80"
      imageAlt="Amber Fort ramparts in Jaipur, Rajasthan"
      locationLabel="Amber Fort, Rajasthan"
      quote="Every mile across India deserves an unhurried plan."
      credit="Unsplash License"
    >
      <div className="space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </div>
        )}

        <GoogleSignInButton onError={setError} />

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase tracking-wider">
            <span className="bg-background px-3 text-muted-ink">or with email</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="login-email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-ink" />
              <Input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="h-11 rounded-xl pl-10 bg-surface"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="login-password">Password</Label>
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-terracotta hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-ink" />
              <Input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="h-11 rounded-xl pl-10 bg-surface"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-12 rounded-xl bg-saffron text-ink font-semibold hover:bg-saffron/90"
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <Button
          type="button"
          variant="ghost"
          className="w-full h-11 rounded-xl border border-border bg-surface/60 text-foreground hover:bg-muted"
          onClick={handleGuest}
        >
          Explore as Guest
        </Button>

        <p className="text-center text-sm text-muted-ink pt-2">
          New to Itinero?{' '}
          <Link to="/signup" className="font-semibold text-terracotta hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </AuthSplitShell>
  );
}
