import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthSplitShell } from '@/components/auth/AuthSplitShell';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';

export function SignupPage() {
  const { signUpWithEmail, continueAsGuest } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    const { error: signUpError, needsEmailConfirmation } = await signUpWithEmail({
      email,
      password,
      fullName,
    });
    setSubmitting(false);

    if (signUpError) {
      setError(signUpError);
      return;
    }

    if (needsEmailConfirmation) {
      setConfirmationSent(true);
      return;
    }

    navigate('/profile', { replace: true });
  };

  return (
    <AuthSplitShell
      title="Start your India journal"
      subtitle="Create a free account to keep itineraries synced across devices—even offline."
      image="https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1400&q=80"
      imageAlt="Kerala backwaters framed by coconut palms"
      locationLabel="Alappuzha, Kerala"
      quote="From Himalayan passes to quiet backwaters, keep every stop in reach."
      credit="Unsplash License"
    >
      {confirmationSent ? (
        <div className="rounded-2xl border border-teal/30 bg-teal/10 p-6 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-10 w-10 text-teal" />
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold">Check your inbox</h2>
            <p className="text-sm text-muted-ink">
              We sent a verification link to <strong className="text-foreground">{email}</strong>.
              Open the link to activate your account.
            </p>
          </div>
          <Button variant="outline" className="w-full rounded-xl" asChild>
            <Link to="/login">Return to Sign in</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              {error}
            </div>
          )}

          <GoogleSignInButton onError={setError} label="Sign up with Google" />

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
              <Label htmlFor="signup-name">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-ink" />
                <Input
                  id="signup-name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Aarav Sharma"
                  className="h-11 rounded-xl pl-10 bg-surface"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="signup-email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-ink" />
                <Input
                  id="signup-email"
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
              <Label htmlFor="signup-password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-ink" />
                <Input
                  id="signup-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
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
              {submitting ? 'Creating account...' : 'Create Free Account'}
            </Button>
          </form>

          <Button
            type="button"
            variant="ghost"
            className="w-full h-11 rounded-xl border border-border bg-surface/60 text-foreground hover:bg-muted"
            onClick={() => {
              continueAsGuest(fullName || 'Guest Traveler');
              navigate('/profile');
            }}
          >
            Continue as Guest
          </Button>

          <p className="text-center text-sm text-muted-ink pt-2">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-terracotta hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      )}
    </AuthSplitShell>
  );
}
