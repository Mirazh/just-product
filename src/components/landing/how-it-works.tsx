import { ImagePlus, Share2, Tag } from "lucide-react";
import { getDictionary } from "@/lib/i18n";

const ICONS = [ImagePlus, Tag, Share2];

export function HowItWorks() {
  const { how } = getDictionary().landing;

  return (
    <section className="border-t border-stone-200/60 bg-card/40">
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20">
        <h2 className="text-center text-3xl font-bold tracking-tight">
          {how.title}
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {how.steps.map((step, i) => {
            const Icon = ICONS[i];
            return (
              <div
                key={step.title}
                className="rounded-3xl border border-stone-200/70 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-stone-900 text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <Icon className="size-5 text-amber-700" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                  {step.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
