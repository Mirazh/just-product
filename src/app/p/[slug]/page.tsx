import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductPageView } from "@/components/product/product-page-view";
import { getPublishedProductBySlug } from "@/lib/data/products";
import { productUrl } from "@/lib/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  if (!isSupabaseConfigured) return {};
  const product = await getPublishedProductBySlug(slug);
  if (!product) return { title: "Товар не найден" };

  return {
    title: `${product.title} — ${product.shopName}`,
    description: product.description?.slice(0, 160) || undefined,
    openGraph: {
      title: product.title,
      description: product.description?.slice(0, 160) || undefined,
      images: product.images.slice(0, 1),
      type: "website",
    },
  };
}

export default async function PublicProductPage({ params }: Params) {
  const { slug } = await params;
  if (!isSupabaseConfigured) notFound();

  const product = await getPublishedProductBySlug(slug);
  if (!product) notFound();

  return <ProductPageView product={product} shareUrl={productUrl(slug)} />;
}
