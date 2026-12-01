import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthSplitShell } from '@/components/auth/AuthSplitShell';

export function ResetPasswordPage() {
  const { updatePassword, isSignedIn } = useAuth();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const { error: updateError } = await updatePassword(password);
    setSubmitting(false);

    if (updateError) {
      setError(updateError);
      return;
    }

    navigate('/profile', { replace: true });
  };

  return (
    <AuthSplitShell
      title="Set a new password"
      subtitle={
        isSignedIn
          ? 'Choose a strong password for your Itinero account.'
          : 'Open this page from your recovery email link to update your password.'
      }
      image="https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1400&q=80"
      imageAlt="Pangong Tso mountain lake in Ladakh"
      locationLabel="Pangong Tso, Ladakh"
      quote="Take only memories; leave the logistics to your itinerary."
      credit="Unsplash License"
    >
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
          <Label htmlFor="new-password">New Password</Label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-ink" />
            <Input
              id="new-password"
              type="password"
              required
              minLength={8}
              className="h-11 rounded-xl pl-10 bg-surface"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirm-password">Confirm Password</Label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-ink" />
            <Input
              id="confirm-password"
              type="password"
              required
              minLength={8}
              className="h-11 rounded-xl pl-10 bg-surface"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>
        </div>

        <Button
          type="submit"
          className="w-full h-12 rounded-xl bg-saffron text-ink font-semibold hover:bg-saffron/90"
          disabled={submitting || !isSignedIn}
        >
          {submitting ? 'Updating...' : 'Update Password'}
        </Button>
      </form>
    </AuthSplitShell>
  );
}
