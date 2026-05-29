import type { Metadata } from "next";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ProductCard } from "@/components/dashboard/product-card";
import { FREE_PAGE_LIMIT } from "@/lib/constants";
import { getMyProducts } from "@/lib/data/products";

export const metadata: Metadata = { title: "Кабинет" };

export default async function DashboardPage() {
  const products = await getMyProducts();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Мои товары</h1>
        <p className="mt-1 text-sm text-stone-600">
          {products.length === 0
            ? "Здесь появятся ваши страницы товаров."
            : `${products.length} из ${FREE_PAGE_LIMIT} страниц на бесплатном тарифе.`}
        </p>
      </div>

      {products.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
