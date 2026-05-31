/**
 * Central place to read Supabase env + know whether it's configured.
 *
 * `isSupabaseConfigured` lets the landing page, /demo and middleware run even
 * before the user has set up a Supabase project, so the UI is previewable with
 * zero backend setup. Auth/dashboard/public pages check this and degrade
 * gracefully instead of crashing.
 */

/**
 * Normalize the project URL to the base origin. Tolerates common copy-paste
 * mistakes: surrounding whitespace, a trailing slash, or a service path suffix
 * like `/rest/v1` (the Data API URL) — any of which would otherwise produce a
 * malformed request and a Supabase "Invalid path specified in request URL".
 */
function normalizeUrl(url: string | undefined): string | undefined {
  if (!url) return url;
  return url
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/(rest|auth|storage|realtime)\/v1\/?$/, "");
}

export const SUPABASE_URL = normalizeUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
