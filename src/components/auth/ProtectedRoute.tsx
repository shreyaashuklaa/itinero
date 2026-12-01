import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

interface ProtectedRouteProps {
  /** When true, Guest Mode is not permitted and the user must sign in with an account. */
  requireFullAccount?: boolean;
}

export function ProtectedRoute({ requireFullAccount = false }: ProtectedRouteProps) {
  const { loading, isSignedIn, isAuthenticatedOrGuest } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container max-w-4xl py-12 space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-44 w-full rounded-xl" />
      </div>
    );
  }

  const allowed = requireFullAccount ? isSignedIn : isAuthenticatedOrGuest;

  if (!allowed) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search, requireFullAccount }}
      />
    );
  }

  return <Outlet />;
}
