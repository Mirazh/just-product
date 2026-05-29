import Link from "next/link";
import { Eye, ImageOff, Pencil } from "lucide-react";
import { CopyLinkButton } from "@/components/common/copy-link-button";
import { buttonVariants } from "@/components/ui/button";
import { currencySymbol } from "@/lib/constants";
import { productUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { ProductListItem } from "@/types/product";
import { DeleteProductButton } from "./delete-product-button";

export function ProductCard({ product }: { product: ProductListItem }) {
  const url = productUrl(product.slug);
  const symbol = currencySymbol(product.currency);

  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-stone-200/70 bg-white shadow-sm">
      <Link
        href={`/p/${product.slug}`}
        target="_blank"
        className="relative block aspect-[4/3] bg-stone-100"
      >
        {product.coverImage ? (
          <img
            src={product.coverImage}
            alt={product.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-stone-400">
            <ImageOff className="size-8" />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-emerald-600/90 px-2.5 py-1 text-xs font-semibold text-white">
          Опубликовано
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 font-semibold">{product.title}</h3>
          <span className="shrink-0 font-semibold whitespace-nowrap">
            {product.price}
            {symbol}
          </span>
        </div>
        <p className="mt-0.5 truncate text-xs text-stone-500">
          /p/{product.slug}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            href={`/p/${product.slug}`}
            target="_blank"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-9 gap-1.5",
            )}
          >
            <Eye className="size-4" />
            Открыть
          </Link>
          <Link
            href={`/dashboard/products/${product.id}/edit`}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-9 gap-1.5",
            )}
          >
            <Pencil className="size-4" />
            Изменить
          </Link>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <CopyLinkButton url={url} className="h-9 flex-1" />
          <DeleteProductButton id={product.id} title={product.title} />
        </div>
      </div>
    </div>
  );
}
