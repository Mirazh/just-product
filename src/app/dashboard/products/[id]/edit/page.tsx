import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/dashboard/form/product-form";
import { getOwnedProduct } from "@/lib/data/products";
import { createClient } from "@/lib/supabase/server";
import type { ProductInput } from "@/lib/validations/product";
import type { AiCopy } from "@/types/product";

export const metadata: Metadata = { title: "Редактирование товара" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const data = await getOwnedProduct(id);
  if (!data) notFound();
  const { product, images } = data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const initialValues: ProductInput = {
    title: product.title,
    price: product.price,
    currency: product.currency,
    rawDescription: product.raw_description ?? "",
    category: product.category ?? "other",
    materials: product.materials ?? "",
    size: product.size ?? "",
    availability: product.availability ?? "in_stock",
    productionTime: product.production_time ?? "",
    deliveryDetails: product.delivery_details ?? "",
    contactMethod: product.contact_method ?? "instagram",
    contactUrl: product.contact_url ?? "",
    shopName: product.shop_name ?? "",
    tone: product.tone ?? "warm",
  };

  const hasCopy =
    Boolean(product.ai_description) || (product.reasons?.length ?? 0) > 0;
  const initialAiCopy: AiCopy | null = hasCopy
    ? {
        title: product.title,
        description: product.ai_description ?? "",
        reasons: product.reasons ?? [],
        perfectFor: product.perfect_for ?? "",
        faq: product.faq ?? [],
        ctaText: product.cta_text ?? "",
      }
    : null;

  return (
    <div>
      <Link
        href="/dashboard"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900"
      >
        <ArrowLeft className="size-4" />
        К списку
      </Link>
      <h1 className="mb-6 text-2xl font-bold tracking-tight">
        Редактирование товара
      </h1>
      <ProductForm
        mode="edit"
        productId={id}
        userId={user.id}
        initialValues={initialValues}
        initialImages={images}
        initialAiCopy={initialAiCopy}
      />
    </div>
  );
}
