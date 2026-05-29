import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/dashboard/form/product-form";
import { emptyProduct } from "@/lib/validations/product";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Новая страница" };

export default async function CreateProductPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null; // layout already guards this

  const { data: profile } = await supabase
    .from("profiles")
    .select("shop_name")
    .eq("id", user.id)
    .single();

  const initialValues = {
    ...emptyProduct,
    shopName: profile?.shop_name ?? "",
  };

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
        Новая страница товара
      </h1>
      <ProductForm mode="create" userId={user.id} initialValues={initialValues} />
    </div>
  );
}
