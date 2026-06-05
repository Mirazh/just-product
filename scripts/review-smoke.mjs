import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";
import { codexEnvironment } from "../src/lib/ai/codex-exec.mjs";

// Exercise the real model on a synthetic diff without staging the developer's work.
const runner = fileURLToPath(new URL("./review-staged.mjs", import.meta.url));
nextEnv.loadEnvConfig(process.cwd(), true);
const env = {
  ...codexEnvironment(),
  LOCAL_CODEX_BIN: process.env.LOCAL_CODEX_BIN,
  REVIEW_CODEX_MODEL: process.env.REVIEW_CODEX_MODEL,
};
const dir = mkdtempSync(join(tmpdir(), "vitrine-live-review-"));
try {
  execFileSync("git", ["init", "--quiet"], { cwd: dir, env });
  writeFileSync(join(dir, "product.js"), "export const total = (price, quantity) => price * quantity;\n");
  execFileSync("git", ["add", "product.js"], { cwd: dir, env });
  const result = spawnSync(process.execPath, [runner], { cwd: dir, env, stdio: "inherit" });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 2;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
