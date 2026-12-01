import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export function AuthCallbackPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      navigate('/login', { replace: true });
      return;
    }

    let mounted = true;

    const completeAuth = async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      const errorDesc = params.get('error_description');

      if (errorDesc) {
        if (mounted) setError(errorDesc);
        return;
      }

      if (code) {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          if (mounted) setError(exchangeError.message);
          return;
        }
      } else {
        await supabase.auth.getSession();
      }

      if (mounted) {
        navigate('/profile', { replace: true });
      }
    };

    void completeAuth();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  return (
    <div className="container flex min-h-[calc(100vh-8.5rem)] items-center justify-center py-10">
      <Card className="w-full max-w-sm">
        <CardContent className="p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-primary animate-pulse">
            <Compass className="h-6 w-6" />
          </div>
          {error ? (
            <>
              <h1 className="text-lg font-bold">Authentication failed</h1>
              <p className="text-sm text-destructive">{error}</p>
              <Button asChild className="w-full">
                <Link to="/login">Return to Sign In</Link>
              </Button>
            </>
          ) : (
            <>
              <h1 className="text-lg font-bold">Completing sign-in...</h1>
              <p className="text-sm text-muted-foreground">
                Preparing your Itinero traveler profile.
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
