import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const { nav } = getDictionary();
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="font-heading text-xl font-semibold tracking-tight"
        >
          {APP_NAME}
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/sign-in"
            className={cn(buttonVariants({ variant: "ghost" }), "h-9 px-3")}
          >
            {nav.signIn}
          </Link>
          <Link
            href="/sign-up"
            className={cn(buttonVariants(), "h-9 px-4")}
          >
            {nav.getStarted}
          </Link>
        </nav>
      </div>
    </header>
  );
}
