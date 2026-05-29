import type { ContactMethod } from "@/lib/constants";

/**
 * Build the outbound contact URL for the public page CTA.
 *
 * Each method accepts either a full URL (returned as-is) or a short handle:
 *  - instagram: "@shop" -> https://instagram.com/shop
 *  - telegram:  "@shop" -> https://t.me/shop
 *  - whatsapp:  "+1 555 0100" -> https://wa.me/15550100  (digits only)
 */
export function buildContactUrl(
  method: ContactMethod,
  value: string,
): string {
  const raw = value.trim();
  if (!raw) return "#";

  if (/^https?:\/\//i.test(raw)) return raw;

  const handle = raw.replace(/^@/, "").trim();

  switch (method) {
    case "instagram":
      return `https://instagram.com/${handle.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")}`;
    case "telegram":
      return `https://t.me/${handle}`;
    case "whatsapp": {
      const digits = raw.replace(/[^\d]/g, "");
      return digits ? `https://wa.me/${digits}` : "#";
    }
    default:
      return raw;
  }
}

/** CTA label tuned to the chosen channel. */
export function contactCtaLabel(method: ContactMethod): string {
  switch (method) {
    case "instagram":
      return "Написать в Instagram";
    case "telegram":
      return "Написать в Telegram";
    case "whatsapp":
      return "Написать в WhatsApp";
    default:
      return "Написать продавцу";
  }
}
