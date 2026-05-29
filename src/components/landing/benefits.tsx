import { Gem, Globe, MessagesSquare, Share2 } from "lucide-react";
import { getDictionary } from "@/lib/i18n";

const ICONS = [MessagesSquare, Gem, Share2, Globe];

export function Benefits() {
  const { benefits } = getDictionary().landing;

  return (
    <section className="border-t border-stone-200/60 bg-card/40">
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20">
        <h2 className="text-center text-3xl font-bold tracking-tight">
          {benefits.title}
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {benefits.items.map((item, i) => {
            const Icon = ICONS[i];
            return (
              <div
                key={item.title}
                className="flex gap-4 rounded-3xl border border-stone-200/70 bg-white p-6 shadow-sm"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-stone-600">
                    {item.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
