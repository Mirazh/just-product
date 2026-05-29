import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { currencySymbol } from "@/lib/constants";
import { demoProduct } from "@/lib/demo";

/** A small, static "phone" preview of a published page — links to /demo. */
export function LandingPreview() {
  const p = demoProduct;
  const symbol = currencySymbol(p.currency);

  return (
    <Link
      href="/demo"
      aria-label="Открыть пример страницы товара"
      className="group relative mx-auto block w-[280px] max-w-full"
    >
      <div className="overflow-hidden rounded-[2.25rem] border-[6px] border-stone-900/90 bg-[#fbf7ef] shadow-2xl transition-transform duration-300 group-hover:-translate-y-1">
        <div className="relative">
          <img
            src={p.images[0]}
            alt={p.title}
            className="aspect-[4/5] w-full object-cover"
          />
          <span className="absolute left-3 top-3 rounded-full bg-emerald-600/90 px-2.5 py-1 text-[11px] font-semibold text-white">
            В наличии
          </span>
        </div>
        <div className="-mt-8 px-3 pb-4">
          <div className="rounded-2xl bg-white/95 p-4 shadow-lg">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base leading-tight font-bold">{p.title}</h3>
              <p className="shrink-0 text-base font-bold whitespace-nowrap">
                {p.price}
                {symbol}
              </p>
            </div>
            <div className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-stone-900 text-sm font-semibold text-white">
              <MessageCircle className="size-4" />
              Написать продавцу
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
