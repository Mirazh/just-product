import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import nextEnv from "@next/env";
import { z } from "zod";
import { generateProductCopy, type GenerateResult } from "@/lib/ai/generate";
import type { GenerateInput } from "@/lib/ai/prompt";
import { models } from "../../ai-models.config.mjs";
import { cases } from "./cases";
import { grade } from "./grade";

const baselineSchema = z.object({
  version: z.literal(1),
  results: z.array(z.object({ id: z.string(), failures: z.array(z.string()) })),
});

export async function main() {
  const { values } = parseArgs({ options: {
    provider: { type: "string", default: "fallback" }, model: { type: "string" },
    case: { type: "string" }, out: { type: "string" }, baseline: { type: "string" },
    help: { type: "boolean" },
  } });
  if (values.help) {
    console.log("npm run eval:copy -- [--provider fallback|openai|codex] [--model ID] [--case ID] [--out report.json] [--baseline previous.json]");
    console.log("Сценарии:", cases.map(item => item.id).join(", "));
    return;
  }
  const provider = z.enum(["fallback", "openai", "codex"]).parse(values.provider);
  const selected = cases.filter(item => values.case === undefined || item.id === values.case);
  if (!selected.length) throw new Error("Неизвестный сценарий. Список доступен через --help.");
  if (values.model !== undefined && (!values.model.trim() || provider === "fallback")) {
    throw new Error("--model требует непустой ID и --provider openai или codex.");
  }
  const baseline = values.baseline
    ? baselineSchema.parse(JSON.parse(await readFile(values.baseline, "utf8")))
    : undefined;

  if (provider !== "fallback") nextEnv.loadEnvConfig(process.cwd(), true);
  const apiKey = process.env.OPENAI_API_KEY?.trim() || "";
  const cli = process.env.LOCAL_CODEX_BIN || "codex";
  if (provider === "openai" && !apiKey && selected.some(item => !item.outage)) {
    throw new Error("Для --provider openai задай OPENAI_API_KEY.");
  }
  let requestedModel: string | null = null;
  if (provider === "openai") {
    requestedModel = values.model?.trim() || process.env.OPENAI_MODEL?.trim() || models.OPENAI_MODEL;
    process.env.OPENAI_MODEL = requestedModel;
  } else if (provider === "codex") {
    const model = values.model?.trim() ?? process.env.LOCAL_CODEX_MODEL?.trim() ?? models.LOCAL_CODEX_MODEL;
    // Pin the evaluated selection so a model switch cannot go unnoticed.
    process.env.LOCAL_CODEX_MODEL = model;
    requestedModel = model || "CLI default";
  }

  console.log(`Источник: ${provider}${requestedModel ? " · " + requestedModel : ""}`);
  const results = [];
  const counts = { ai: 0, codex: 0, fallback: 0 };
  const temp = await mkdtemp(join(tmpdir(), "vitrine-copy-eval-"));
  try {
    for (const fixture of selected) {
      // Only this CLI process changes environment. The recovery case forces ENOENT.
      const codex = provider === "codex" || fixture.outage;
      Object.assign(process.env, {
        NODE_ENV: "development", LOCAL_CODEX_ENABLED: String(Boolean(codex)),
        OPENAI_API_KEY: provider === "openai" && !fixture.outage ? apiKey : "",
        LOCAL_CODEX_BIN: fixture.outage ? join(temp, "unavailable-cli") : cli,
      });
      const expected = fixture.outage ? "fallback" : provider === "openai" ? "ai" : provider;
      const input: GenerateInput = { price: "", currency: "EUR", tone: "warm", rawDescription: "", ...fixture.input };
      let result: GenerateResult | undefined;
      let failures: string[];
      try {
        result = await generateProductCopy(input);
        counts[result.source]++;
        failures = grade(fixture, result, expected);
      } catch {
        failures = ["генератор завершился без карточки"];
      }
      const previous = baseline?.results.find(row => row.id === fixture.id);
      const status = failures.length ? "FAIL" : "PASS";
      const before = previous ? (previous.failures.length ? "FAIL" : "PASS") : "новый";
      console.log(`${status} ${fixture.id} [${result?.source ?? "ошибка"}]${baseline ? " · " + before + " → " + status : ""}`);
      for (const failure of failures) console.log("  -", failure);
      if (result?.fallbackReason) console.log("  ·", result.fallbackReason);
      results.push({ id: fixture.id, input, expected, source: result?.source ?? null,
        failures, copy: result?.copy ?? null, fallbackReason: result?.fallbackReason });
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
  const passed = results.filter(row => !row.failures.length).length;
  console.log(`Прошли ${passed}/${results.length}. Ответы: ai=${counts.ai}, codex=${counts.codex}, fallback=${counts.fallback}.`);
  if (values.out) {
    await writeFile(values.out, JSON.stringify({ version: 1, provider, requestedModel, counts, results }, null, 2) + "\n");
  }
  if (passed !== results.length) process.exitCode = 1;
}
