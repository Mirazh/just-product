import type {
  Availability,
  Category,
  ContactMethod,
  Tone,
} from "@/lib/constants";
import type { AiCopy } from "@/lib/ai/schema";
import type { ProductRow } from "@/types/database";

export type { FaqItem } from "@/types/database";

/**
 * The normalized shape the public product page renders. Decoupled from the DB
 * row so the static /demo page and the live /p/[slug] page share one component.
 */
export interface ProductView {
  slug: string;
  shopName: string;
  title: string;
  description: string;
  price: string;
  currency: string;
  category: Category | null;
  availability: Availability;
  materials: string | null;
  size: string | null;
  productionTime: string | null;
  deliveryDetails: string | null;
  contactMethod: ContactMethod;
  contactUrl: string;
  images: string[];
  reasons: string[];
  perfectFor: string | null;
  faq: { question: string; answer: string }[];
  ctaText: string | null;
}

/** Compact shape for the dashboard product list cards. */
export interface ProductListItem {
  id: string;
  slug: string;
  title: string;
  price: string;
  currency: string;
  status: string;
  coverImage: string | null;
}

/** Map a DB row (+ image URLs) into the public view model. */
export function toProductView(
  row: ProductRow,
  images: string[],
): ProductView {
  return {
    slug: row.slug,
    shopName: row.shop_name?.trim() || "Handmade shop",
    title: row.title,
    description: row.ai_description?.trim() || row.raw_description?.trim() || "",
    price: row.price,
    currency: row.currency,
    category: (row.category as Category) ?? null,
    availability: (row.availability as Availability) ?? "in_stock",
    materials: row.materials,
    size: row.size,
    productionTime: row.production_time,
    deliveryDetails: row.delivery_details,
    contactMethod: (row.contact_method as ContactMethod) ?? "instagram",
    contactUrl: row.contact_url,
    images: images.length ? images : [],
    reasons: row.reasons ?? [],
    perfectFor: row.perfect_for,
    faq: row.faq ?? [],
    ctaText: row.cta_text,
  };
}

/** What the create/edit form holds in app terms. */
export interface ProductFormValues {
  title: string;
  price: string;
  currency: string;
  rawDescription: string;
  category: Category;
  materials: string;
  size: string;
  availability: Availability;
  productionTime: string;
  deliveryDetails: string;
  contactMethod: ContactMethod;
  contactUrl: string;
  shopName: string;
  tone: Tone;
}

export type { AiCopy };
