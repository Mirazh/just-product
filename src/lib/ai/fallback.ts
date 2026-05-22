import { AVAILABILITY, CATEGORIES, labelFor } from "@/lib/constants";
import type { AiCopy } from "./schema";
import type { GenerateInput } from "./prompt";

/**
 * Deterministic copy built only from the seller's input when the configured
 * generator is unavailable. Invents nothing: every
 * line is derived from a field the seller actually filled, with neutral
 * fallbacks otherwise. Lets the full create -> publish flow work without a key.
 */
export function fallbackCopy(input: GenerateInput): AiCopy {
  const categoryLabel = input.category
    ? labelFor(CATEGORIES, input.category).toLowerCase()
    : null;
  const availabilityLabel = input.availability
    ? labelFor(AVAILABILITY, input.availability)
    : null;

  const description =
    input.rawDescription?.trim() ||
    [input.title, categoryLabel ? `Категория: ${categoryLabel}.` : null]
      .filter(Boolean)
      .join(". ");

  // Reasons: pick the first 3 grounded statements available.
  const reasonPool: string[] = [];
  if (input.availability === "made_to_order") {
    reasonPool.push("Изготавливается на заказ специально под вас.");
  } else if (input.availability === "in_stock") {
    reasonPool.push("Товар в наличии.");
  }
  if (input.materials)
    reasonPool.push(`Сделано из: ${input.materials.trim()}.`);
  if (input.size) reasonPool.push(`Размер: ${input.size.trim()}.`);
  if (input.deliveryDetails)
    reasonPool.push(`Условия получения: ${input.deliveryDetails.trim()}`);
  reasonPool.push("Можно задать вопросы продавцу перед заказом.");
  const reasons = reasonPool.slice(0, 3);

  const perfectFor =
    "Подойдёт как подарок или приятная покупка для себя. " +
    "Напишите продавцу, чтобы уточнить детали под ваш случай.";

  // FAQ: only questions we can answer from provided data + a generic ordering one.
  const faq: AiCopy["faq"] = [
    {
      question: "Как сделать заказ?",
      answer:
        "Нажмите кнопку ниже и напишите продавцу — он уточнит детали и поможет оформить заказ.",
    },
  ];
  if (availabilityLabel) {
    faq.push({
      question: "Есть ли товар в наличии?",
      answer:
        input.availability === "made_to_order"
          ? "Товар изготавливается на заказ. Напишите продавцу, чтобы уточнить сроки."
          : "Да, товар в наличии. Напишите продавцу, чтобы подтвердить.",
    });
  }
  if (input.productionTime) {
    faq.push({
      question: "Сколько времени занимает изготовление?",
      answer: input.productionTime.trim(),
    });
  }
  if (input.deliveryDetails) {
    faq.push({
      question: "Как происходит доставка?",
      answer: input.deliveryDetails.trim(),
    });
  }
  if (faq.length < 3) {
    faq.push({
      question: "Можно задать вопрос перед покупкой?",
      answer: "Конечно — напишите продавцу, и он ответит на любые вопросы.",
    });
  }
  if (faq.length < 3) {
    faq.push({
      question: "Как уточнить условия получения?",
      answer: "Обсудите с продавцом удобный способ получения перед заказом.",
    });
  }

  return {
    title: input.title.trim(),
    description,
    reasons,
    perfectFor,
    faq: faq.slice(0, 5),
    ctaText: "Напишите продавцу, чтобы уточнить наличие и детали заказа.",
  };
}
