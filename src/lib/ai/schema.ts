import { z } from "zod";

/**
 * Structured shape the AI must return for product page copy.
 *
 * No array length constraints here on purpose: OpenAI structured outputs only
 * support a subset of JSON Schema, and minItems/maxItems can be rejected. We
 * enforce counts in code after generation instead (see lib/ai/generate.ts).
 */
export const aiCopySchema = z.object({
  title: z
    .string()
    .describe(
      "A polished, concise product title. Keep the seller's meaning; do not invent product attributes.",
    ),
  description: z
    .string()
    .describe(
      "A short, elegant selling description (2-3 sentences) based only on provided details.",
    ),
  reasons: z
    .array(z.string())
    .describe(
      "Exactly 3 short 'why people choose it' bullet points, each one sentence.",
    ),
  perfectFor: z
    .string()
    .describe(
      "2-3 sentences describing who this product is perfect for, based only on provided details.",
    ),
  faq: z
    .array(
      z.object({
        question: z.string(),
        answer: z.string(),
      }),
    )
    .describe(
      "3 to 5 frequently asked questions with concise answers, grounded only in provided details.",
    ),
  ctaText: z
    .string()
    .describe("A short call-to-action line inviting the buyer to message the seller."),
});

export type AiCopy = z.infer<typeof aiCopySchema>;
