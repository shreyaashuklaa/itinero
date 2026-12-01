import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-ref') &&
    !supabaseAnonKey.includes('your-supabase-anon-key')
);

/**
 * Supabase client singleton.
 * When env vars are not yet configured, we use a placeholder client so the app
 * can still run in Guest Mode and display clear setup instructions without crashing.
 */
export const supabase: SupabaseClient = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'itinero.supabase.auth',
    },
  }
);

export function getAuthRedirectUrl(path = '/auth/callback'): string {
  const base = (import.meta.env.VITE_APP_URL?.trim() || window.location.origin).replace(
    /\/+$/,
    ''
  );
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}
