import type { ProductView } from "@/types/product";

/**
 * Static demo product for the /demo route — lets anyone preview the public page
 * design with zero Supabase/OpenAI setup. Mirrors the "warm ocean" epoxy clock.
 */
export const demoProduct: ProductView = {
  slug: "demo",
  shopName: "Resin Time Studio",
  title: "Часы «Тёплый океан»",
  description:
    "Настенные часы из эпоксидной смолы в глубоких сине-золотых оттенках. Для гостиной, спальни или в подарок на новоселье.",
  price: "120",
  currency: "EUR",
  category: "decor",
  availability: "in_stock",
  materials: "Эпоксидная смола, дерево, металлические стрелки",
  size: "40 см",
  productionTime: "Готовы к отправке, повтор — 7–10 дней",
  deliveryDetails: "Отправка по миру, аккуратная упаковка",
  contactMethod: "instagram",
  contactUrl: "resin.time.studio",
  images: ["/demo/ocean-1.svg", "/demo/ocean-2.svg", "/demo/ocean-3.svg"],
  reasons: [
    "Каждый рисунок смолы уникален — второго такого изделия не будет.",
    "Сине-золотые оттенки выглядят дорого, но не перегружают интерьер.",
    "Подходят как акцент в комнату или как готовый подарок.",
  ],
  perfectFor:
    "Для пары, мамы, новоселья или человека, который любит необычный декор. Напишите, чтобы подобрать оттенки под ваш интерьер.",
  faq: [
    {
      question: "Можно сделать в другом цвете?",
      answer:
        "Да, можно подобрать оттенки под ваш интерьер и сделать похожий вариант.",
    },
    {
      question: "Часы громко тикают?",
      answer:
        "Нет, используется тихий механизм — подойдёт для спальни или кабинета.",
    },
    {
      question: "Как заказать?",
      answer:
        "Нажмите кнопку ниже, и продавец уточнит цвет, доставку и сроки.",
    },
  ],
  ctaText:
    "Можно уточнить наличие, доставку или попросить похожий вариант в других цветах.",
};
