"use server";

import { generateProductCopy, type GenerateResult } from "@/lib/ai/generate";
import type { GenerateInput } from "@/lib/ai/prompt";
import { createClient } from "@/lib/supabase/server";

export type GenerateActionResult = GenerateResult | { error: string };

/** Loose shape accepted from the form (all fields optional strings). */
export type GenerateFields = {
  title?: string;
  price?: string;
  currency?: string;
  rawDescription?: string;
  category?: string;
  materials?: string;
  size?: string;
  availability?: string;
  productionTime?: string;
  deliveryDetails?: string;
  shopName?: string;
  tone?: string;
};

/**
 * Generate product page copy from the current form values. Requires an
 * authenticated user (the create/edit flow is behind auth).
 */
export async function generateCopyAction(
  fields: GenerateFields,
): Promise<GenerateActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Сессия истекла. Войдите снова." };

  if (!fields.title || fields.title.trim().length < 2) {
    return { error: "Введите название товара перед генерацией." };
  }

  const input: GenerateInput = {
    title: fields.title.trim(),
    price: fields.price?.trim() ?? "",
    currency: fields.currency ?? "EUR",
    rawDescription: fields.rawDescription?.trim() ?? "",
    category: fields.category,
    materials: fields.materials?.trim() || undefined,
    size: fields.size?.trim() || undefined,
    availability: fields.availability,
    productionTime: fields.productionTime?.trim() || undefined,
    deliveryDetails: fields.deliveryDetails?.trim() || undefined,
    shopName: fields.shopName?.trim() || undefined,
    tone: fields.tone ?? "warm",
  };

  try {
    return await generateProductCopy(input);
  } catch (error) {
    console.error("[generate] action failed:", error);
    return { error: "Не удалось сгенерировать текст. Попробуйте ещё раз." };
  }
}
