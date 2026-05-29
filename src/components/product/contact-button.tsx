import { MessageCircle } from "lucide-react";
import type { ContactMethod } from "@/lib/constants";
import { buildContactUrl, contactCtaLabel } from "@/lib/contact";
import { cn } from "@/lib/utils";

/**
 * The main "message the seller" action on the public page. Renders an anchor
 * that opens the resolved contact URL (Instagram / Telegram / WhatsApp).
 */
export function ContactButton({
  method,
  url,
  label,
  className,
  variant = "dark",
}: {
  method: ContactMethod;
  url: string;
  label?: string;
  className?: string;
  variant?: "dark" | "light";
}) {
  const href = buildContactUrl(method, url);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-base font-semibold shadow-sm transition active:translate-y-px",
        variant === "dark"
          ? "bg-stone-900 text-white hover:bg-stone-800"
          : "bg-white text-stone-900 hover:bg-stone-100",
        className,
      )}
    >
      <MessageCircle className="size-5" />
      {label ?? contactCtaLabel(method)}
    </a>
  );
}
