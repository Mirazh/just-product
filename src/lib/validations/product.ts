import { z } from "zod";
import {
  AVAILABILITY,
  CATEGORIES,
  CONTACT_METHODS,
  CURRENCIES,
  MAX_IMAGES,
  MIN_IMAGES,
  TONES,
} from "@/lib/constants";

/** Extract a non-empty tuple of `value`s for use with z.enum. */
function values<T extends readonly { value: string }[]>(
  list: T,
): [string, ...string[]] {
  return list.map((i) => i.value) as [string, ...string[]];
}

/** Validation for the create/edit form fields (images handled separately). */
export const productSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Введите название (минимум 2 символа)")
    .max(120, "Слишком длинное название"),
  price: z.string().trim().min(1, "Укажите цену").max(40),
  currency: z.enum(values(CURRENCIES)),
  // Optional text fields: allowed to be empty, kept as plain strings so the
  // schema's input and output types match (needed by react-hook-form).
  rawDescription: z.string().trim().max(1500),
  category: z.enum(values(CATEGORIES)),
  materials: z.string().trim().max(300),
  size: z.string().trim().max(120),
  availability: z.enum(values(AVAILABILITY)),
  productionTime: z.string().trim().max(160),
  deliveryDetails: z.string().trim().max(500),
  contactMethod: z.enum(values(CONTACT_METHODS)),
  contactUrl: z.string().trim().min(1, "Укажите контакт продавца").max(300),
  shopName: z
    .string()
    .trim()
    .min(1, "Укажите название магазина")
    .max(80),
  tone: z.enum(values(TONES)),
});

export type ProductInput = z.infer<typeof productSchema>;

/** Image URLs (public Supabase Storage URLs) attached to a product. */
export const imagesSchema = z
  .array(z.url())
  .min(MIN_IMAGES, `Добавьте минимум ${MIN_IMAGES} фото`)
  .max(MAX_IMAGES, `Не больше ${MAX_IMAGES} фото`);

/** Default values for a fresh create form. */
export const emptyProduct: ProductInput = {
  title: "",
  price: "",
  currency: "EUR",
  rawDescription: "",
  category: "decor",
  materials: "",
  size: "",
  availability: "in_stock",
  productionTime: "",
  deliveryDetails: "",
  contactMethod: "instagram",
  contactUrl: "",
  shopName: "",
  tone: "warm",
};
