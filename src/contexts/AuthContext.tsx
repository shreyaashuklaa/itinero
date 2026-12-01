import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  getAuthRedirectUrl,
  isSupabaseConfigured,
  supabase,
} from '@/lib/supabase';
import { migrateGuestDataToAccount } from '@/lib/guestMigration';
import type {
  BudgetLevel,
  GuestSession,
  PreferredLanguage,
  TravelPace,
  UserProfile,
} from '@/types/auth';

const GUEST_STORAGE_KEY = 'itinero.guest.session';

interface ProfileUpdatePayload {
  full_name?: string;
  home_city?: string;
  preferred_language?: PreferredLanguage;
  preferred_pace?: TravelPace;
  preferred_budget?: BudgetLevel;
}

interface SignUpPayload {
  email: string;
  password: string;
  fullName: string;
}

interface AuthResult {
  error: string | null;
  needsEmailConfirmation?: boolean;
  usedLocalPreview?: boolean;
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  guest: GuestSession | null;
  loading: boolean;
  isSignedIn: boolean;
  isGuest: boolean;
  isAuthenticatedOrGuest: boolean;
  isSupabaseReady: boolean;
  signInWithEmail: (email: string, password: string) => Promise<AuthResult>;
  signUpWithEmail: (payload: SignUpPayload) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  signInWithLocalDemo: (payload: {
    displayName: string;
    email: string;
    provider: 'google-preview' | 'email-preview';
  }) => void;
  sendPasswordResetEmail: (email: string) => Promise<AuthResult>;
  updatePassword: (newPassword: string) => Promise<AuthResult>;
  updateProfile: (updates: ProfileUpdatePayload) => Promise<AuthResult>;
  continueAsGuest: (displayName?: string) => void;
  exitGuestMode: () => void;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredGuest(): GuestSession | null {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GuestSession;
    return parsed?.active ? parsed : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [guest, setGuest] = useState<GuestSession | null>(readStoredGuest);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  const fetchOrCreateProfile = useCallback(async (authUser: User) => {
    if (!isSupabaseConfigured) return;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (error) {
      console.error('Failed to fetch profile:', error.message);
      return;
    }

    if (data) {
      setProfile(data as UserProfile);
      return;
    }

    const fallbackName =
      (authUser.user_metadata?.full_name as string | undefined) ||
      (authUser.user_metadata?.name as string | undefined) ||
      authUser.email?.split('@')[0] ||
      'Traveler';

    const fallbackAvatar =
      (authUser.user_metadata?.avatar_url as string | undefined) ||
      (authUser.user_metadata?.picture as string | undefined) ||
      null;

    const { data: inserted, error: insertError } = await supabase
      .from('profiles')
      .upsert({
        id: authUser.id,
        email: authUser.email ?? null,
        full_name: fallbackName,
        avatar_url: fallbackAvatar,
      })
      .select('*')
      .single();

    if (insertError) {
      console.error('Failed to initialize profile:', insertError.message);
      return;
    }

    setProfile(inserted as UserProfile);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;

    const initialize = async () => {
      try {
        const {
          data: { session: currentSession },
        } = await supabase.auth.getSession();

        if (!mounted) return;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);

        if (currentSession?.user) {
          await fetchOrCreateProfile(currentSession.user);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void initialize();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (nextSession?.user) {
        void (async () => {
          await migrateGuestDataToAccount(nextSession.user.id);
          setGuest(null);
          await fetchOrCreateProfile(nextSession.user);
        })();
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchOrCreateProfile]);

  const signInWithLocalDemo = useCallback(
    ({
      displayName,
      email,
      provider,
    }: {
      displayName: string;
      email: string;
      provider: 'google-preview' | 'email-preview';
    }) => {
      const demoSession: GuestSession = {
        active: true,
        provider,
        displayName: displayName.trim() || email.split('@')[0] || 'Traveler',
        email: email.trim(),
        homeCity: 'New Delhi',
        preferredLanguage: 'en',
        preferredPace: 'normal',
        preferredBudget: 'medium',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(demoSession));
      setGuest(demoSession);
    },
    []
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      if (!isSupabaseConfigured) {
        signInWithLocalDemo({
          displayName: email.split('@')[0] || 'Traveler',
          email,
          provider: 'email-preview',
        });
        return { error: null, usedLocalPreview: true };
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      return { error: error?.message ?? null };
    },
    [signInWithLocalDemo]
  );

  const signUpWithEmail = useCallback(
    async ({ email, password, fullName }: SignUpPayload): Promise<AuthResult> => {
      if (!isSupabaseConfigured) {
        signInWithLocalDemo({
          displayName: fullName.trim() || email.split('@')[0] || 'Traveler',
          email,
          provider: 'email-preview',
        });
        return { error: null, usedLocalPreview: true };
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: getAuthRedirectUrl('/auth/callback'),
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (error) {
        return { error: error.message };
      }

      const needsEmailConfirmation = !data.session;
      return { error: null, needsEmailConfirmation };
    },
    [signInWithLocalDemo]
  );

  const signInWithGoogle = useCallback(async (): Promise<AuthResult> => {
    if (!isSupabaseConfigured) {
      return {
        error: 'SUPABASE_NOT_CONFIGURED',
      };
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: getAuthRedirectUrl('/auth/callback'),
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    });

    return { error: error?.message ?? null };
  }, []);

  const sendPasswordResetEmail = useCallback(
    async (email: string): Promise<AuthResult> => {
      if (!isSupabaseConfigured) {
        return {
          error: 'Password reset emails require Supabase Auth credentials in .env.',
        };
      }

      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: getAuthRedirectUrl('/reset-password'),
      });

      return { error: error?.message ?? null };
    },
    []
  );

  const updatePassword = useCallback(async (newPassword: string): Promise<AuthResult> => {
    if (!isSupabaseConfigured) {
      return { error: 'Password updates require Supabase Auth credentials in .env.' };
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    return { error: error?.message ?? null };
  }, []);

  const continueAsGuest = useCallback((displayName = 'Guest Explorer') => {
    const guestSession: GuestSession = {
      active: true,
      provider: 'guest',
      displayName: displayName.trim() || 'Guest Explorer',
      homeCity: 'New Delhi',
      preferredLanguage: 'en',
      preferredPace: 'normal',
      preferredBudget: 'medium',
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(guestSession));
    setGuest(guestSession);
  }, []);

  const exitGuestMode = useCallback(() => {
    localStorage.removeItem(GUEST_STORAGE_KEY);
    setGuest(null);
  }, []);

  const updateProfile = useCallback(
    async (updates: ProfileUpdatePayload): Promise<AuthResult> => {
      if (user && isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('profiles')
          .update(updates)
          .eq('id', user.id)
          .select('*')
          .single();

        if (error) {
          return { error: error.message };
        }
        setProfile(data as UserProfile);
        return { error: null };
      }

      if (guest?.active) {
        const updatedGuest: GuestSession = {
          ...guest,
          displayName: updates.full_name ?? guest.displayName,
          homeCity: updates.home_city ?? guest.homeCity,
          preferredLanguage: updates.preferred_language ?? guest.preferredLanguage,
          preferredPace: updates.preferred_pace ?? guest.preferredPace,
          preferredBudget: updates.preferred_budget ?? guest.preferredBudget,
        };
        localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(updatedGuest));
        setGuest(updatedGuest);
        return { error: null };
      }

      return { error: 'No active user or guest session.' };
    },
    [user, guest]
  );

  const signOut = useCallback(async () => {
    localStorage.removeItem(GUEST_STORAGE_KEY);
    setGuest(null);
    setProfile(null);
    setUser(null);
    setSession(null);
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) {
      await fetchOrCreateProfile(user);
    }
  }, [user, fetchOrCreateProfile]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      guest,
      loading,
      isSignedIn: Boolean(user),
      isGuest: Boolean(!user && guest?.active),
      isAuthenticatedOrGuest: Boolean(user || guest?.active),
      isSupabaseReady: isSupabaseConfigured,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      signInWithLocalDemo,
      sendPasswordResetEmail,
      updatePassword,
      updateProfile,
      continueAsGuest,
      exitGuestMode,
      signOut,
      refreshProfile,
    }),
    [
      user,
      session,
      profile,
      guest,
      loading,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      signInWithLocalDemo,
      sendPasswordResetEmail,
      updatePassword,
      updateProfile,
      continueAsGuest,
      exitGuestMode,
      signOut,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
