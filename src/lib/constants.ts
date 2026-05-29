/**
 * App-wide constants: brand name, option lists for the product form, and plan
 * limits. Option lists are the single source of truth shared by the form,
 * validation schema, and the public page (labels + icons).
 */

export const APP_NAME = "Vitrine";
export const APP_TAGLINE = "Красивые страницы товаров для продавцов из Instagram";

/** Free plan: number of product pages a seller can publish. */
export const FREE_PAGE_LIMIT = 3;

export const CATEGORIES = [
  { value: "decor", label: "Декор" },
  { value: "jewelry", label: "Украшения" },
  { value: "cake", label: "Торты и сладкое" },
  { value: "flowers", label: "Цветы" },
  { value: "candles", label: "Свечи" },
  { value: "art", label: "Искусство" },
  { value: "clothing", label: "Одежда" },
  { value: "other", label: "Другое" },
] as const;

export type Category = (typeof CATEGORIES)[number]["value"];

export const TONES = [
  { value: "warm", label: "Тёплый", hint: "Уютно и душевно" },
  { value: "premium", label: "Премиальный", hint: "Изысканно и элегантно" },
  { value: "minimal", label: "Минимализм", hint: "Чисто и по делу" },
  { value: "friendly", label: "Дружелюбный", hint: "Непринуждённо и легко" },
] as const;

export type Tone = (typeof TONES)[number]["value"];

export const AVAILABILITY = [
  { value: "in_stock", label: "В наличии" },
  { value: "made_to_order", label: "На заказ" },
] as const;

export type Availability = (typeof AVAILABILITY)[number]["value"];

export const CONTACT_METHODS = [
  { value: "instagram", label: "Instagram", placeholder: "@username или ссылка" },
  { value: "telegram", label: "Telegram", placeholder: "@username или ссылка" },
  { value: "whatsapp", label: "WhatsApp", placeholder: "Номер телефона или ссылка" },
] as const;

export type ContactMethod = (typeof CONTACT_METHODS)[number]["value"];

export const CURRENCIES = [
  { value: "EUR", label: "EUR €", symbol: "€" },
  { value: "USD", label: "USD $", symbol: "$" },
  { value: "GBP", label: "GBP £", symbol: "£" },
  { value: "PLN", label: "PLN zł", symbol: "zł" },
  { value: "UAH", label: "UAH ₴", symbol: "₴" },
  { value: "RUB", label: "RUB ₽", symbol: "₽" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["value"];

export const PRODUCT_IMAGES_BUCKET = "product-images";
export const MIN_IMAGES = 1;
export const MAX_IMAGES = 5;

/** Helper lookups so UI can resolve a label from a stored value. */
export function labelFor<T extends { value: string; label: string }>(
  list: readonly T[],
  value: string | null | undefined,
): string {
  return list.find((i) => i.value === value)?.label ?? value ?? "";
}

export function currencySymbol(code: string | null | undefined): string {
  return CURRENCIES.find((c) => c.value === code)?.symbol ?? code ?? "";
}
