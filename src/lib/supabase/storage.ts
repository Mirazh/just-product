import { PRODUCT_IMAGES_BUCKET } from "@/lib/constants";

/**
 * Extract the in-bucket object path from a public Storage URL, e.g.
 * https://x.supabase.co/storage/v1/object/public/product-images/<path>
 * -> "<path>". Returns null if the URL isn't a product-images public URL.
 */
export function publicUrlToStoragePath(url: string): string | null {
  const marker = `/object/public/${PRODUCT_IMAGES_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  const path = url.slice(idx + marker.length).split("?")[0];
  return path ? decodeURIComponent(path) : null;
}
