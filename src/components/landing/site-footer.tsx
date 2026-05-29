import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n";

export function SiteFooter() {
  const { footer } = getDictionary();
  return (
    <footer className="border-t border-stone-200/60 bg-card/40">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-4 py-10 sm:flex-row sm:justify-between sm:px-6">
        <div className="text-center sm:text-left">
          <p className="font-heading text-lg font-semibold">{APP_NAME}</p>
          <p className="text-sm text-stone-500">{footer.tagline}</p>
        </div>
        <nav className="flex items-center gap-5 text-sm text-stone-600">
          <Link href="/demo" className="hover:text-stone-900">
            Пример
          </Link>
          <Link href="/sign-in" className="hover:text-stone-900">
            Войти
          </Link>
          <Link href="/sign-up" className="hover:text-stone-900">
            Начать
          </Link>
        </nav>
      </div>
      <p className="pb-8 text-center text-xs text-stone-400">
        © {new Date().getFullYear()} {APP_NAME}
      </p>
    </footer>
  );
}
