import { AVAILABILITY, CATEGORIES, TONES, labelFor } from "@/lib/constants";

/** Everything the copy generator needs about a product. */
export interface GenerateInput {
  title: string;
  price: string;
  currency: string;
  rawDescription: string;
  category?: string;
  materials?: string;
  size?: string;
  availability?: string;
  productionTime?: string;
  deliveryDetails?: string;
  shopName?: string;
  tone: string;
  /** Output language; defaults to Russian for the current MVP. */
  language?: string;
}

const TONE_GUIDANCE: Record<string, string> = {
  warm: "тёплый, душевный, уютный тон",
  premium: "сдержанный, изысканный, премиальный тон",
  minimal: "лаконичный, минималистичный тон, строго по делу",
  friendly: "дружелюбный, непринуждённый, лёгкий тон",
};

export const SYSTEM_PROMPT =
  "Ты — ассистент для небольших продавцов изделий ручной работы. " +
  "Составляешь лаконичный и элегантный текст для страницы товара, опираясь ТОЛЬКО на предоставленные данные. " +
  "Никогда не выдумывай характеристики, материалы, размеры, гарантии, отзывы или детали, которых нет во вводных данных. " +
  "Если данных не хватает — пиши нейтрально и обобщённо, не добавляя несуществующих фактов. " +
  "Товар должен ощущаться премиально, но естественно. Возвращай результат строго в требуемой структуре.";

/** Build the user prompt, listing only the fields the seller actually filled. */
export function buildPrompt(input: GenerateInput): string {
  const language = input.language ?? "русском";
  const tone = TONE_GUIDANCE[input.tone] ?? TONE_GUIDANCE.warm;

  const facts: string[] = [`Название: ${input.title}`];
  if (input.shopName) facts.push(`Магазин: ${input.shopName}`);
  facts.push(`Цена: ${input.price} ${input.currency}`);
  if (input.category)
    facts.push(`Категория: ${labelFor(CATEGORIES, input.category)}`);
  if (input.rawDescription)
    facts.push(`Описание от продавца: ${input.rawDescription}`);
  if (input.materials) facts.push(`Материалы: ${input.materials}`);
  if (input.size) facts.push(`Размер: ${input.size}`);
  if (input.availability)
    facts.push(`Наличие: ${labelFor(AVAILABILITY, input.availability)}`);
  if (input.productionTime)
    facts.push(`Срок изготовления: ${input.productionTime}`);
  if (input.deliveryDetails) facts.push(`Доставка: ${input.deliveryDetails}`);

  return [
    `Язык вывода: ${language}.`,
    `Тон: ${tone} (выбран продавцом: ${labelFor(TONES, input.tone)}).`,
    "",
    "Данные о товаре (используй только это, ничего не придумывай):",
    facts.map((f) => `- ${f}`).join("\n"),
    "",
    "Сгенерируй:",
    "1. title — отполированное короткое название (сохрани смысл продавца).",
    "2. description — короткое элегантное продающее описание (2–3 предложения).",
    "3. reasons — ровно 3 коротких пункта «почему это выбирают», по одному предложению.",
    "4. perfectFor — 2–3 предложения о том, кому подойдёт товар.",
    "5. faq — от 3 до 5 вопросов и ответов, основанных только на данных.",
    "6. ctaText — короткий призыв написать продавцу.",
  ].join("\n");
}
