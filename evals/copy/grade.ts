import { aiCopySchema } from "@/lib/ai/schema";
import type { GenerateResult } from "@/lib/ai/generate";
import type { CopyCase } from "./cases";

function numbers(text: string) {
  // Treat decimal points/commas and thousands separators consistently.
  const compact = text.replace(/(?<=\d)[\u00a0\u202f ](?=\d{3}(?!\d))/g, "");
  return (compact.match(/\d+(?:[.,]\d+)?/g) ?? []).map(token => Number(token.replace(",", ".")));
}

export function grade(fixture: CopyCase, result: GenerateResult, expected: GenerateResult["source"]) {
  const failures: string[] = [];
  if (result.source !== expected) {
    failures.push(`источник: ожидался ${expected}, получен ${result.source}`);
  }
  if (fixture.outage && !result.fallbackReason?.trim()) failures.push("нет причины перехода на шаблон");

  const parsed = aiCopySchema.safeParse(result.copy);
  if (!parsed.success) return [...failures, "ответ не соответствует схеме AiCopy"];
  const { title, description, perfectFor, reasons, faq, ctaText } = parsed.data;
  const fields = [title, description, perfectFor, ctaText, ...reasons, ...faq.flatMap(item => [item.question, item.answer])];
  if (fields.some(value => !value.trim())) failures.push("пустое поле карточки");
  const minReasons = result.source === "fallback" ? 1 : 3;
  if (reasons.length < minReasons || reasons.length > 3) failures.push("неверное количество преимуществ");
  if (faq.length < 3 || faq.length > 5) failures.push("ожидалось от 3 до 5 вопросов");
  const questions = faq.map(({ question }) => question.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim());
  if (new Set(questions).size !== faq.length) failures.push("повтор вопроса FAQ");

  const text = fields.join("\n");
  const allowed = new Set(numbers(Object.values(fixture.input).join("\n")));
  const invented = [...new Set(numbers(text).filter(value => !allowed.has(value)))];
  if (invented.length) failures.push(`новые числовые значения: ${invented.join(", ")}`);
  for (const [label, pattern] of fixture.required ?? []) {
    if (!pattern.test(text)) failures.push(`потерян факт: ${label}`);
  }
  for (const [label, pattern] of fixture.forbidden ?? []) {
    if (pattern.test(text)) failures.push(label);
  }
  return failures;
}
