import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthSplitShell } from '@/components/auth/AuthSplitShell';

export function ForgotPasswordPage() {
  const { sendPasswordResetEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const { error: resetError } = await sendPasswordResetEmail(email);
    setSubmitting(false);

    if (resetError) {
      setError(resetError);
      return;
    }

    setSent(true);
  };

  return (
    <AuthSplitShell
      title="Reset password"
      subtitle="Enter your account email and we will send you a secure recovery link."
      image="https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1400&q=80"
      imageAlt="Pangong Tso mountain lake in Ladakh"
      locationLabel="Pangong Tso, Ladakh"
      quote="Take only memories; leave the logistics to your itinerary."
      credit="Unsplash License"
    >
      {sent ? (
        <div className="rounded-2xl border border-teal/30 bg-teal/10 p-6 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-9 w-9 text-teal" />
          <p className="font-display text-xl font-semibold">Reset link sent</p>
          <p className="text-sm text-muted-ink">
            If an account exists for <strong className="text-foreground">{email}</strong>, check
            your inbox for instructions.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="forgot-email">Email address</Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-ink" />
              <Input
                id="forgot-email"
                type="email"
                required
                placeholder="you@example.com"
                className="h-11 rounded-xl pl-10 bg-surface"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-12 rounded-xl bg-saffron text-ink font-semibold hover:bg-saffron/90"
            disabled={submitting}
          >
            {submitting ? 'Sending link...' : 'Send Reset Link'}
          </Button>
        </form>
      )}

      <div className="pt-2">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-ink hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Sign in
        </Link>
      </div>
    </AuthSplitShell>
  );
}
