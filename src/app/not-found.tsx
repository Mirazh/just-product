import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <p className="font-heading text-6xl font-bold text-stone-300">404</p>
      <h1 className="mt-4 text-2xl font-bold tracking-tight">
        Страница не найдена
      </h1>
      <p className="mt-2 text-stone-600">
        Возможно, товар был удалён или ссылка неверна.
      </p>
      <Link href="/" className={cn(buttonVariants(), "mt-6")}>
        На главную
      </Link>
    </div>
  );
}
