import Link from "next/link";
import { Database } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Shown on pages that require Supabase when env vars aren't set yet. */
export function SetupNotice() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-6 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
        <Database className="size-7" />
      </span>
      <h1 className="mt-5 text-2xl font-bold tracking-tight">
        Supabase ещё не настроен
      </h1>
      <p className="mt-3 text-stone-600">
        Чтобы включить вход, кабинет и сохранение товаров, добавьте
        переменные окружения Supabase в файл{" "}
        <code className="rounded bg-stone-200 px-1.5 py-0.5 text-sm">
          .env.local
        </code>{" "}
        и примените миграцию{" "}
        <code className="rounded bg-stone-200 px-1.5 py-0.5 text-sm">
          supabase/migrations/0001_init.sql
        </code>
        . Подробности — в README.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
          На главную
        </Link>
        <Link href="/demo" className={cn(buttonVariants())}>
          Посмотреть пример
        </Link>
      </div>
    </div>
  );
}
