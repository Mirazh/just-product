import type { Metadata } from "next";
import { ProductPageView } from "@/components/product/product-page-view";
import { demoProduct } from "@/lib/demo";
import { productUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Пример страницы товара",
  description: "Демонстрация публичной страницы товара.",
};

export default function DemoPage() {
  return (
    <ProductPageView product={demoProduct} shareUrl={productUrl("demo")} />
  );
}
