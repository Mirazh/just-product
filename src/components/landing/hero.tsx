import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { LandingPreview } from "./landing-preview";

export function Hero() {
  const { hero } = getDictionary().landing;

  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-5xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2">
        <div className="text-center lg:text-left">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
            <Sparkles className="size-3.5" />
            {hero.eyebrow}
          </span>
          <h1 className="mt-5 text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl">
            {hero.title}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-stone-600 text-pretty lg:mx-0 sm:text-lg">
            {hero.subtitle}
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start sm:justify-center">
            <Link
              href="/sign-up"
              className={cn(
                buttonVariants(),
                "h-12 w-full gap-2 rounded-xl px-6 text-base sm:w-auto",
              )}
            >
              {hero.cta}
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/demo"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-12 w-full rounded-xl px-6 text-base sm:w-auto",
              )}
            >
              {hero.secondary}
            </Link>
          </div>
        </div>

        <div className="flex justify-center">
          <LandingPreview />
        </div>
      </div>
    </section>
  );
}
