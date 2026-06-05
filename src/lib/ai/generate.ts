import "server-only";
import { generateObject } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { models } from "../../../ai-models.config.mjs";
import { aiCopySchema, type AiCopy } from "./schema";
import { buildPrompt, SYSTEM_PROMPT, type GenerateInput } from "./prompt";
import { fallbackCopy } from "./fallback";
import { generateWithLocalCodex, LocalCodexError } from "./local-codex";

export type GenerateResult = {
  copy: AiCopy;
  source: "ai" | "codex" | "fallback";
  fallbackReason?: string;
};

/** Enforce the counts we promised in the schema description. */
function normalize(copy: AiCopy): AiCopy {
  return {
    ...copy,
    reasons: copy.reasons.filter((r) => r.trim()).slice(0, 3),
    faq: copy.faq.filter((f) => f.question.trim() && f.answer.trim()).slice(0, 5),
  };
}

export async function generateProductCopy(
  input: GenerateInput,
): Promise<GenerateResult> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    if (process.env.NODE_ENV === "development" && process.env.LOCAL_CODEX_ENABLED === "true") {
      try {
        return { copy: normalize(await generateWithLocalCodex(input)), source: "codex" };
      } catch (error) {
        const fallbackReason = error instanceof LocalCodexError
          ? error.message
          : "Не удалось получить текст карточки от Codex.";
        console.warn("[ai] Local Codex unavailable:", fallbackReason);
        return { copy: fallbackCopy(input), source: "fallback", fallbackReason };
      }
    }
    return { copy: fallbackCopy(input), source: "fallback" };
  }

  try {
    const openai = createOpenAI({
      apiKey,
      baseURL: process.env.OPENAI_BASE_URL || undefined,
    });

    const { object } = await generateObject({
      model: openai(process.env.OPENAI_MODEL?.trim() || models.OPENAI_MODEL),
      schema: aiCopySchema,
      system: SYSTEM_PROMPT,
      prompt: buildPrompt(input),
    });

    return { copy: normalize(object), source: "ai" };
  } catch (error) {
    console.error("[ai] generateProductCopy failed, using fallback:", error);
    return { copy: fallbackCopy(input), source: "fallback" };
  }
}
