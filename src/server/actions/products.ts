"use server";

import { revalidatePath } from "next/cache";
import { FREE_PAGE_LIMIT, PRODUCT_IMAGES_BUCKET } from "@/lib/constants";
import { aiCopySchema } from "@/lib/ai/schema";
import { fallbackCopy } from "@/lib/ai/fallback";
import type { GenerateInput } from "@/lib/ai/prompt";
import { createClient } from "@/lib/supabase/server";
import { publicUrlToStoragePath } from "@/lib/supabase/storage";
import { generateSlug } from "@/lib/slug";
import { imagesSchema, productSchema } from "@/lib/validations/product";
import type { AiCopy } from "@/types/product";
import type { ProductRow } from "@/types/database";

export type SaveProductInput = {
  fields: unknown;
  images: unknown;
  aiCopy: AiCopy | null;
};

export type SaveProductResult = { error?: string; slug?: string };

type ValidatedFields = ReturnType<typeof productSchema.parse>;

function fieldsToGenerateInput(fields: ValidatedFields): GenerateInput {
  return {
    title: fields.title,
    price: fields.price,
    currency: fields.currency,
    rawDescription: fields.rawDescription,
    category: fields.category,
    materials: fields.materials || undefined,
    size: fields.size || undefined,
    availability: fields.availability,
    productionTime: fields.productionTime || undefined,
    deliveryDetails: fields.deliveryDetails || undefined,
    shopName: fields.shopName || undefined,
    tone: fields.tone,
  };
}

/**
 * Build the DB column payload. If the seller didn't generate AI copy, fall back
 * to a deterministic template (no API cost) so the published page still has its
 * "why", "perfect for", details and FAQ sections.
 */
function buildProductValues(fields: ValidatedFields, aiCopy: AiCopy | null) {
  const copy = aiCopy ?? fallbackCopy(fieldsToGenerateInput(fields));
  return {
    title: fields.title,
    price: fields.price,
    currency: fields.currency,
    raw_description: fields.rawDescription || null,
    ai_description: copy.description || null,
    category: fields.category,
    materials: fields.materials || null,
    size: fields.size || null,
    availability: fields.availability,
    production_time: fields.productionTime || null,
    delivery_details: fields.deliveryDetails || null,
    contact_method: fields.contactMethod,
    contact_url: fields.contactUrl,
    shop_name: fields.shopName || null,
    tone: fields.tone,
    reasons: copy.reasons,
    perfect_for: copy.perfectFor || null,
    faq: copy.faq,
    cta_text: copy.ctaText || null,
  };
}

function parseInput(input: SaveProductInput) {
  const fields = productSchema.safeParse(input.fields);
  if (!fields.success) {
    return { error: fields.error.issues[0]?.message ?? "Проверьте поля" } as const;
  }
  const images = imagesSchema.safeParse(input.images);
  if (!images.success) {
    return { error: images.error.issues[0]?.message ?? "Добавьте фото" } as const;
  }
  const aiCopy = input.aiCopy
    ? (aiCopySchema.safeParse(input.aiCopy).data ?? null)
    : null;
  return { fields: fields.data, images: images.data, aiCopy } as const;
}

export async function createProduct(
  input: SaveProductInput,
): Promise<SaveProductResult> {
  const parsed = parseInput(input);
  if ("error" in parsed) return { error: parsed.error };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Сессия истекла. Войдите снова." };

  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  if ((count ?? 0) >= FREE_PAGE_LIMIT) {
    return {
      error: `На бесплатном тарифе можно создать до ${FREE_PAGE_LIMIT} страниц.`,
    };
  }

  const values = buildProductValues(parsed.fields, parsed.aiCopy);

  // Insert with a unique slug, retrying on the rare slug collision.
  let inserted: Pick<ProductRow, "id" | "slug"> | null = null;
  for (let attempt = 0; attempt < 3 && !inserted; attempt++) {
    const slug = generateSlug(parsed.fields.title);
    const { data, error } = await supabase
      .from("products")
      .insert({ ...values, user_id: user.id, slug })
      .select("id, slug")
      .single();

    if (!error) {
      inserted = data;
      break;
    }
    if (error.code !== "23505") {
      console.error("[products] create failed:", error);
      return { error: "Не удалось сохранить товар. Попробуйте ещё раз." };
    }
  }
  if (!inserted) return { error: "Не удалось создать уникальную ссылку." };

  const { error: imagesError } = await supabase.from("product_images").insert(
    parsed.images.map((url, i) => ({
      product_id: inserted!.id,
      url,
      sort_order: i,
    })),
  );
  if (imagesError) {
    console.error("[products] image insert failed:", imagesError);
  }

  revalidatePath("/dashboard");
  return { slug: inserted.slug };
}

export async function updateProduct(
  id: string,
  input: SaveProductInput,
): Promise<SaveProductResult> {
  const parsed = parseInput(input);
  if ("error" in parsed) return { error: parsed.error };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Сессия истекла. Войдите снова." };

  const { data: existing } = await supabase
    .from("products")
    .select("id, slug, user_id")
    .eq("id", id)
    .single();

  if (!existing || existing.user_id !== user.id) {
    return { error: "Товар не найден." };
  }

  const values = buildProductValues(parsed.fields, parsed.aiCopy);
  const { error: updateError } = await supabase
    .from("products")
    .update(values)
    .eq("id", id);

  if (updateError) {
    console.error("[products] update failed:", updateError);
    return { error: "Не удалось обновить товар." };
  }

  // Replace image rows. Clean up storage objects that are no longer referenced.
  const { data: oldImages } = await supabase
    .from("product_images")
    .select("url")
    .eq("product_id", id);

  await supabase.from("product_images").delete().eq("product_id", id);
  await supabase.from("product_images").insert(
    parsed.images.map((url, i) => ({ product_id: id, url, sort_order: i })),
  );

  const removed = (oldImages ?? [])
    .map((r) => r.url)
    .filter((url) => !parsed.images.includes(url));
  await removeStorageObjects(supabase, removed);

  revalidatePath("/dashboard");
  revalidatePath(`/p/${existing.slug}`);
  return { slug: existing.slug };
}

export async function deleteProduct(id: string): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Сессия истекла. Войдите снова." };

  const { data: images } = await supabase
    .from("product_images")
    .select("url")
    .eq("product_id", id);

  const { data: product } = await supabase
    .from("products")
    .select("slug, user_id")
    .eq("id", id)
    .single();

  if (!product || product.user_id !== user.id) {
    return { error: "Товар не найден." };
  }

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    console.error("[products] delete failed:", error);
    return { error: "Не удалось удалить товар." };
  }

  await removeStorageObjects(supabase, (images ?? []).map((r) => r.url));

  revalidatePath("/dashboard");
  revalidatePath(`/p/${product.slug}`);
  return {};
}

/** Best-effort removal of Storage objects given their public URLs. */
async function removeStorageObjects(
  supabase: Awaited<ReturnType<typeof createClient>>,
  urls: string[],
) {
  const paths = urls
    .map(publicUrlToStoragePath)
    .filter((p): p is string => Boolean(p));
  if (paths.length === 0) return;
  await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove(paths);
}
