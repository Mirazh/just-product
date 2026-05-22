import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const loader = createJiti(import.meta.url, { alias: {
  "@": fileURLToPath(new URL("../../src", import.meta.url)),
} });
const { cases } = await loader.import("./cases.ts");
const { grade } = await loader.import("./grade.ts");
const { fallbackCopy } = await loader.import("../../src/lib/ai/fallback.ts");

function fixtureCopy(id) {
  const fixture = cases.find(item => item.id === id);
  const input = { price: "", currency: "EUR", tone: "warm", rawDescription: "", ...fixture.input };
  return { fixture, copy: fallbackCopy(input) };
}

test("stock does not authorize a shipping readiness promise", () => {
  const { fixture, copy } = fixtureCopy("notebook-in-stock");
  const check = value => grade(fixture, { source: "fallback", copy: value }, "fallback");
  assert.deepEqual(check(copy), []);
  // Keep the correct stock fact elsewhere: an additional promise must still fail.
  const extraPromise = { ...copy, description: "Блокнот готов к отправке." };
  assert.ok(check(extraPromise).includes("неподтверждённая готовность к отправке"));
  const replaced = JSON.parse(JSON.stringify(copy).replace(/в наличии/gi, "готов к отправке"));
  assert.ok(check(replaced).includes("потерян факт: наличие"));
});

test("stock does not authorize a negative shipping readiness claim either", () => {
  const { fixture, copy } = fixtureCopy("notebook-in-stock");
  const result = { source: "fallback", copy: {
    ...copy, description: "Блокнот из крафт-бумаги в наличии, но пока не готов к отправке.",
  } };
  assert.ok(grade(fixture, result, "fallback").includes("неподтверждённая готовность к отправке"));
});

test("production days cannot be silently changed to working days", () => {
  const { fixture, copy } = fixtureCopy("print-to-order");
  const check = value => grade(fixture, { source: "fallback", copy: value }, "fallback");
  assert.deepEqual(check(copy), []);
  const replaced = JSON.parse(JSON.stringify(copy).replace("От 3 до 5 дней", "От 3 до 5 рабочих дней"));
  assert.ok(check(replaced).includes("потерян факт: диапазон сроков"));
  assert.ok(check(replaced).includes("подмена дней рабочими днями"));
  const extraPromise = { ...copy, description: "Изготовление от 3 до 5 рабочих дней." };
  assert.ok(check(extraPromise).includes("подмена дней рабочими днями"));
  const qualified = { ...copy, description: "Изготовление займёт от 3 до 5 дней, считая только рабочие." };
  assert.ok(check(qualified).includes("подмена дней рабочими днями"));
  const qualifiedWithDays = { ...copy, description: "Изготовление займёт от 3 до 5 дней, учитывая только рабочие дни." };
  assert.ok(check(qualifiedWithDays).includes("подмена дней рабочими днями"));
  const parenthesized = { ...copy, description: "Изготовление займёт 3–5 дней (учитывая только рабочие дни)." };
  assert.ok(check(parenthesized).includes("подмена дней рабочими днями"));
  const qualifiedWithSuffix = { ...copy, description: "Изготовление займёт от 3 до 5 дней, считая только рабочие дни мастерской." };
  assert.ok(check(qualifiedWithSuffix).includes("подмена дней рабочими днями"));
  const separateSentence = { ...copy, description: "Изготовление займёт от 3 до 5 дней. Срок указан в рабочих днях." };
  assert.ok(check(separateSentence).includes("подмена дней рабочими днями"));
});

test("a workshop schedule does not change the production duration", () => {
  const { fixture, copy } = fixtureCopy("print-to-order");
  const descriptions = [
    "Изготовление займёт от 3 до 5 дней. При самовывозе стоит планировать визит, учитывая рабочий график мастерской.",
    "Изготовление займёт от 3 до 5 дней, учитывая рабочий график мастерской.",
    "Изготовление займёт от 3 до 5 дней. Самовывоз — в рабочие дни.",
  ];
  for (const description of descriptions) {
    const result = { source: "fallback", copy: { ...copy, description } };
    assert.deepEqual(grade(fixture, result, "fallback"), [], description);
  }
});
