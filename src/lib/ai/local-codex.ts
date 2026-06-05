import "server-only";
import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { models } from "../../../ai-models.config.mjs";
import { buildPrompt, SYSTEM_PROMPT, type GenerateInput } from "./prompt";
import { aiCopySchema, type AiCopy } from "./schema";
import { codexArgs, codexEnvironment } from "./codex-exec.mjs";

/** CLI failures with messages that can safely be displayed to the seller. */
export class LocalCodexError extends Error {}
class ModelUnavailableError extends LocalCodexError {}

/** Call the signed-in CLI from an empty directory, outside the seller's project. */
export async function generateWithLocalCodex(input: GenerateInput): Promise<AiCopy> {
  const cwd = await mkdtemp(join(tmpdir(), "vitrine-copy-"));
  try {
    const schemaPath = join(cwd, "copy.schema.json");
    await writeFile(schemaPath, JSON.stringify(z.toJSONSchema(aiCopySchema)));
    const instructions = SYSTEM_PROMPT + " Используй только текст запроса. Для этой задачи инструменты не нужны.";
    const run = (model: string) => new Promise<string>((resolve, reject) => {
      const args = codexArgs(schemaPath, model, instructions);
      const child = execFile(process.env.LOCAL_CODEX_BIN || "codex", args, {
        cwd,
        env: codexEnvironment(),
        timeout: 90_000,
        killSignal: "SIGKILL",
        maxBuffer: 512 * 1024,
        encoding: "utf8",
      }, (error, stdout, stderr) => {
        if (error) {
          // stderr can echo the prompt. Never send raw CLI output to the form.
          const diagnostic = stderr.split(/\r?\n/).findLast(line => /^error:/i.test(line)) ?? "";
          if (/model_not_found|model_not_in_accessible_catalog|model.{0,100}not supported/i.test(diagnostic)) {
            reject(new ModelUnavailableError("Модель недоступна для этого аккаунта. Проверьте LOCAL_CODEX_MODEL."));
          } else if (/requires a newer version of Codex/i.test(diagnostic)) {
            reject(new ModelUnavailableError("Для этой модели нужен более новый Codex CLI. Проверьте LOCAL_CODEX_BIN."));
          } else if (error.code === "ENOENT") {
            reject(new LocalCodexError("Не найден Codex CLI. Проверьте LOCAL_CODEX_BIN."));
          } else if (error.killed) {
            reject(new LocalCodexError("Codex не ответил за 90 секунд."));
          } else {
            reject(new LocalCodexError(`Codex завершился с ошибкой (${error.signal ?? error.code ?? "CLI"}).`));
          }
        } else {
          resolve(stdout);
        }
      });
      child.stdin?.on("error", reject);
      child.stdin?.end(buildPrompt(input));
    });
    const override = process.env.LOCAL_CODEX_MODEL?.trim();
    const output = await run(override ?? models.LOCAL_CODEX_MODEL).catch(error => {
      if (override === undefined && models.LOCAL_CODEX_MODEL && error instanceof ModelUnavailableError) {
        return run("");
      }
      throw error;
    });
    return aiCopySchema.parse(JSON.parse(output));
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
}
