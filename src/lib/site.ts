/**
 * Resolve the public site origin for building shareable links.
 * Prefers NEXT_PUBLIC_SITE_URL; falls back to the browser origin, then localhost.
 */
export function getSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (fromEnv) return fromEnv;
  if (typeof window !== "undefined") return window.location.origin;
  return "http://localhost:3000";
}

/** Absolute URL of a product's public page. */
export function productUrl(slug: string): string {
  return `${getSiteUrl()}/p/${slug}`;
}
