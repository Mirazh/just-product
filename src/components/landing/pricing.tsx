import Link from "next/link";
import { Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function Pricing() {
  const { pricing } = getDictionary().landing;

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight">{pricing.title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-stone-600">
          {pricing.subtitle}
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-3xl gap-6 sm:grid-cols-2">
        {pricing.plans.map((plan) => (
          <div
            key={plan.name}
            className={cn(
              "relative flex flex-col rounded-3xl border p-7 shadow-sm",
              plan.highlighted
                ? "border-stone-900 bg-stone-900 text-white"
                : "border-stone-200/70 bg-white",
            )}
          >
            {plan.highlighted && (
              <span className="absolute right-6 top-6 rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-semibold text-stone-900">
                Скоро
              </span>
            )}
            <h3 className="text-lg font-semibold">{plan.name}</h3>
            <div className="mt-3 flex items-end gap-1.5">
              <span className="text-4xl font-bold tracking-tight">
                {plan.price}
              </span>
              <span
                className={cn(
                  "pb-1 text-sm",
                  plan.highlighted ? "text-stone-300" : "text-stone-500",
                )}
              >
                {plan.period}
              </span>
            </div>

            <ul className="mt-6 flex-1 space-y-3">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-2.5 text-sm">
                  <Check
                    className={cn(
                      "size-4 shrink-0",
                      plan.highlighted ? "text-amber-400" : "text-emerald-600",
                    )}
                  />
                  {feature}
                </li>
              ))}
            </ul>

            {plan.highlighted ? (
              <span
                className={cn(
                  buttonVariants({ variant: "secondary" }),
                  "mt-7 h-11 cursor-default rounded-xl opacity-70",
                )}
              >
                {plan.cta}
              </span>
            ) : (
              <Link
                href="/sign-up"
                className={cn(buttonVariants(), "mt-7 h-11 rounded-xl")}
              >
                {plan.cta}
              </Link>
            )}
          </div>
        ))}
      </div>

      <p className="mt-6 text-center text-xs text-stone-500">{pricing.note}</p>
    </section>
  );
}
