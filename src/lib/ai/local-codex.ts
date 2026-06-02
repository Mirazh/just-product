import "server-only";
import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { buildPrompt, SYSTEM_PROMPT, type GenerateInput } from "./prompt";
import { aiCopySchema, type AiCopy } from "./schema";

/** CLI failures with messages that can safely be displayed to the seller. */
export class LocalCodexError extends Error {}

/** Call the signed-in CLI from an empty directory, outside the seller's project. */
export async function generateWithLocalCodex(input: GenerateInput): Promise<AiCopy> {
  const cwd = await mkdtemp(join(tmpdir(), "vitrine-copy-"));
  try {
    const schemaPath = join(cwd, "copy.schema.json");
    await writeFile(schemaPath, JSON.stringify(z.toJSONSchema(aiCopySchema)));
    const model = process.env.LOCAL_CODEX_MODEL?.trim();
    const args = [
      "exec", "--ephemeral", "--ignore-user-config", "--skip-git-repo-check",
      "--sandbox", "read-only", "--output-schema", schemaPath,
      ...(model ? ["--model", model] : []),
      "-c", "approval_policy=\"never\"",
      "-c", "web_search=\"disabled\"",
      "-c", "project_doc_max_bytes=0",
      "-c", "features={" + [
        "shell_tool=false", "unified_exec=false", "apps=false", "plugins=false",
        "hooks=false", "multi_agent=false", "browser_use=false", "in_app_browser=false",
        "computer_use=false", "image_generation=false",
      ].join(",") + "}",
      "-c", `developer_instructions=${JSON.stringify(SYSTEM_PROMPT + " Используй только текст запроса. Для этой задачи инструменты не нужны.")}`,
      "-",
    ];
    const output = await new Promise<string>((resolve, reject) => {
      const child = execFile(process.env.LOCAL_CODEX_BIN || "codex", args, {
        cwd,
        env: {
          NODE_ENV: process.env.NODE_ENV,
          PATH: process.env.PATH,
          HOME: process.env.HOME,
          CODEX_HOME: process.env.CODEX_HOME,
          TMPDIR: process.env.TMPDIR,
        },
        timeout: 90_000,
        killSignal: "SIGKILL",
        maxBuffer: 512 * 1024,
        encoding: "utf8",
      }, (error, stdout, stderr) => {
        if (error) {
          // stderr can echo the prompt. Never send raw CLI output to the form.
          const diagnostic = stderr.split(/\r?\n/).findLast(line => /^error:/i.test(line)) ?? "";
          if (/model_not_found|model_not_in_accessible_catalog/.test(diagnostic)) {
            reject(new LocalCodexError("Модель недоступна для этого аккаунта. Проверьте LOCAL_CODEX_MODEL."));
          } else if (/requires a newer version of Codex/i.test(diagnostic)) {
            reject(new LocalCodexError("Для этой модели нужен более новый Codex CLI. Проверьте LOCAL_CODEX_BIN."));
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
    return aiCopySchema.parse(JSON.parse(output));
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
}
