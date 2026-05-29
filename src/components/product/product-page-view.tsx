"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock3,
  Gift,
  Package,
  Ruler,
  Sparkles,
  Truck,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import {
  AVAILABILITY,
  CATEGORIES,
  currencySymbol,
  labelFor,
} from "@/lib/constants";
import { getDictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { ProductView } from "@/types/product";
import { ContactButton } from "./contact-button";
import { ImageCarousel } from "./image-carousel";
import { SaveButton } from "./save-button";
import { ShareButton } from "./share-button";

/** Soft boutique card: removes the default ring/spacing of the base Card. */
const SOFT_CARD = "rounded-3xl border-none bg-white py-0 shadow-sm ring-0";

export function ProductPageView({
  product,
  shareUrl,
}: {
  product: ProductView;
  shareUrl: string;
}) {
  const pp = getDictionary().publicPage;

  const categoryLabel = labelFor(CATEGORIES, product.category ?? "");
  const availabilityLabel = labelFor(AVAILABILITY, product.availability);
  const inStock = product.availability === "in_stock";
  const symbol = currencySymbol(product.currency);

  const quickFacts = [
    product.size && { icon: Ruler, label: pp.quickFacts.size, value: product.size },
    product.productionTime && {
      icon: Clock3,
      label: pp.quickFacts.production,
      value: product.productionTime,
    },
    product.deliveryDetails && {
      icon: Truck,
      label: pp.quickFacts.delivery,
      value: product.deliveryDetails,
    },
    product.materials && {
      icon: Package,
      label: pp.quickFacts.material,
      value: product.materials,
    },
  ].filter(Boolean) as {
    icon: typeof Ruler;
    label: string;
    value: string;
  }[];

  const detailRows = [
    [pp.details.material, product.materials],
    [pp.details.size, product.size],
    [pp.details.availability, availabilityLabel],
    [pp.details.production, product.productionTime],
    [pp.details.delivery, product.deliveryDetails],
    [pp.details.payment, pp.details.paymentNote],
  ].filter(([, value]) => Boolean(value)) as [string, string][];

  return (
    <div className="min-h-screen bg-[#efe7d9] text-stone-900">
      <div className="relative mx-auto min-h-screen w-full max-w-md bg-[#fbf7ef] shadow-2xl">
        {/* Sticky top bar */}
        <header className="sticky top-0 z-30 border-b border-stone-200/70 bg-[#fbf7ef]/85 backdrop-blur-xl">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-xs uppercase tracking-[0.22em] text-stone-500">
                {categoryLabel || "Ручная работа"}
              </p>
              <h1 className="truncate text-base font-semibold">
                {product.shopName}
              </h1>
            </div>
            <div className="flex gap-2">
              <SaveButton />
              <ShareButton url={shareUrl} title={product.title} />
            </div>
          </div>
        </header>

        <main>
          {/* Hero */}
          <section className="relative">
            <div className="relative">
              <ImageCarousel images={product.images} title={product.title} />
              <span
                className={cn(
                  "absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur",
                  inStock
                    ? "bg-emerald-600/90 text-white"
                    : "bg-amber-600/90 text-white",
                )}
              >
                {availabilityLabel}
              </span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="relative z-10 -mt-10 px-4"
            >
              <Card className={cn(SOFT_CARD, "bg-white/95 shadow-xl")}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-2xl leading-tight font-bold tracking-tight">
                        {product.title}
                      </h2>
                      {product.description && (
                        <p className="mt-2 text-sm leading-relaxed text-stone-600">
                          {product.description}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs text-stone-500">Цена</p>
                      <p className="text-2xl font-bold whitespace-nowrap">
                        {product.price}
                        {symbol && <span className="ml-0.5">{symbol}</span>}
                      </p>
                    </div>
                  </div>

                  <ContactButton
                    method={product.contactMethod}
                    url={product.contactUrl}
                    className="mt-5"
                  />
                  <p className="mt-2 text-center text-xs text-stone-500">
                    Кнопка откроет {channelLabel(product.contactMethod)}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </section>

          <section className="space-y-4 px-4 py-6">
            {/* Quick facts */}
            {quickFacts.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {quickFacts.map((fact) => (
                  <div
                    key={fact.label}
                    className="rounded-2xl bg-white p-4 shadow-sm"
                  >
                    <fact.icon className="mb-1 size-4 text-amber-700" />
                    <p className="text-xs text-stone-500">{fact.label}</p>
                    <p className="line-clamp-2 text-sm font-semibold">
                      {fact.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Why people choose it */}
            {product.reasons.length > 0 && (
              <Card className={SOFT_CARD}>
                <CardContent className="p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Sparkles className="size-5 text-amber-700" />
                    <h3 className="text-lg font-bold">{pp.whyTitle}</h3>
                  </div>
                  <div className="space-y-3">
                    {product.reasons.map((reason) => (
                      <div key={reason} className="flex gap-3">
                        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-700" />
                        <p className="text-sm leading-relaxed text-stone-700">
                          {reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Perfect for */}
            {product.perfectFor && (
              <Card className={SOFT_CARD}>
                <CardContent className="p-5">
                  <div className="mb-2 flex items-center gap-2">
                    <Gift className="size-5 text-amber-700" />
                    <h3 className="text-lg font-bold">{pp.perfectForTitle}</h3>
                  </div>
                  <p className="text-sm leading-relaxed text-stone-600">
                    {product.perfectFor}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Product details */}
            {detailRows.length > 0 && (
              <Card className={cn(SOFT_CARD, "overflow-hidden")}>
                <CardContent className="p-0">
                  <div className="p-5 pb-3">
                    <h3 className="text-lg font-bold">{pp.detailsTitle}</h3>
                  </div>
                  {detailRows.map(([label, value]) => (
                    <div
                      key={label}
                      className="flex justify-between gap-4 border-t border-stone-100 px-5 py-3"
                    >
                      <p className="text-sm font-medium text-stone-500">
                        {label}
                      </p>
                      <p className="max-w-[230px] text-right text-sm text-stone-800">
                        {value}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* FAQ */}
            {product.faq.length > 0 && (
              <Card className={SOFT_CARD}>
                <CardContent className="p-5">
                  <h3 className="mb-1 text-lg font-bold">{pp.faqTitle}</h3>
                  <Accordion>
                    {product.faq.map((item, i) => (
                      <AccordionItem
                        key={`${item.question}-${i}`}
                        value={`faq-${i}`}
                      >
                        <AccordionTrigger className="text-sm font-semibold">
                          {item.question}
                        </AccordionTrigger>
                        <AccordionContent className="text-sm leading-relaxed text-stone-600">
                          {item.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            )}

            {/* Final CTA */}
            <Card className={cn(SOFT_CARD, "bg-stone-900 text-white shadow-lg")}>
              <CardContent className="p-5 text-center">
                <p className="mb-1 text-sm text-stone-300">{pp.finalEyebrow}</p>
                <h3 className="mb-3 text-xl font-bold text-white">
                  {pp.finalTitle}
                </h3>
                <p className="mb-4 text-sm leading-relaxed text-stone-300">
                  {product.ctaText || pp.finalBody}
                </p>
                <ContactButton
                  method={product.contactMethod}
                  url={product.contactUrl}
                  variant="light"
                />
              </CardContent>
            </Card>

            <Footer />
          </section>
        </main>
      </div>
    </div>
  );
}

function channelLabel(method: ProductView["contactMethod"]): string {
  switch (method) {
    case "telegram":
      return "Telegram";
    case "whatsapp":
      return "WhatsApp";
    default:
      return "Instagram Direct";
  }
}

function Footer() {
  const { footer } = getDictionary();
  return (
    <p className="pt-2 pb-8 text-center text-xs text-stone-400">
      <Link href="/" className="transition hover:text-stone-600">
        {footer.createdWith}
      </Link>
    </p>
  );
}
