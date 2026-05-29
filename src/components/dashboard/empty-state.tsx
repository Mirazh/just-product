import Link from "next/link";
import { PackagePlus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-white/60 px-6 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
        <PackagePlus className="size-7" />
      </span>
      <h2 className="mt-5 text-xl font-bold tracking-tight">
        Создайте первую страницу товара
      </h2>
      <p className="mt-2 max-w-sm text-sm text-stone-600">
        Загрузите фото, добавьте цену и детали — и получите красивую ссылку,
        которую можно отправить покупателю.
      </p>
      <Link
        href="/dashboard/create"
        className={cn(buttonVariants(), "mt-6 h-11 rounded-xl px-6")}
      >
        Создать страницу
      </Link>
    </div>
  );
}
