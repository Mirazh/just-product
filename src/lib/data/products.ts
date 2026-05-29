import "server-only";
import { createClient } from "@/lib/supabase/server";
import { toProductView, type ProductListItem } from "@/types/product";
import type { ProductRow } from "@/types/database";

/** Fetch the current user's products (newest first) for the dashboard list. */
export async function getMyProducts(): Promise<ProductListItem[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: products } = await supabase
    .from("products")
    .select("id, slug, title, price, currency, status")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (!products || products.length === 0) return [];

  const { data: images } = await supabase
    .from("product_images")
    .select("product_id, url, sort_order")
    .in(
      "product_id",
      products.map((p) => p.id),
    )
    .order("sort_order", { ascending: true });

  const coverByProduct = new Map<string, string>();
  for (const img of images ?? []) {
    if (!coverByProduct.has(img.product_id)) {
      coverByProduct.set(img.product_id, img.url);
    }
  }

  return products.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    price: p.price,
    currency: p.currency,
    status: p.status,
    coverImage: coverByProduct.get(p.id) ?? null,
  }));
}

/** Fetch a single owned product + its image URLs for the edit form. */
export async function getOwnedProduct(
  id: string,
): Promise<{ product: ProductRow; images: string[] } | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .single();

  if (!product || product.user_id !== user.id) return null;

  const { data: images } = await supabase
    .from("product_images")
    .select("url, sort_order")
    .eq("product_id", id)
    .order("sort_order", { ascending: true });

  return { product, images: (images ?? []).map((i) => i.url) };
}

/** Public fetch for /p/[slug] — only published products are returned. */
export async function getPublishedProductBySlug(slug: string) {
  const supabase = await createClient();

  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (!product) return null;

  const { data: images } = await supabase
    .from("product_images")
    .select("url, sort_order")
    .eq("product_id", product.id)
    .order("sort_order", { ascending: true });

  return toProductView(product, (images ?? []).map((i) => i.url));
}
