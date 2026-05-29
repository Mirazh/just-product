/**
 * Central place to read Supabase env + know whether it's configured.
 *
 * `isSupabaseConfigured` lets the landing page, /demo and middleware run even
 * before the user has set up a Supabase project, so the UI is previewable with
 * zero backend setup. Auth/dashboard/public pages check this and degrade
 * gracefully instead of crashing.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
