import { spawnSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import nextEnv from "@next/env";
import { review } from "./reviewer.mjs";

const maxReturns = 3;

function git(args, allowedStatus = []) {
  const result = spawnSync("git", args, { maxBuffer: 2 * 1024 * 1024 });
  if (result.error?.code === "ENOBUFS") throw new Error("Изменения слишком велики для одного ревью. Раздели коммит.");
  if (result.error) throw result.error;
  if (allowedStatus.includes(result.status)) return "";
  if (result.status !== 0) throw new Error(result.stderr.toString("utf8").trim() || `Ошибка git ${args[0]}.`);
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(result.stdout);
  } catch {
    throw new Error("Вывод Git содержит данные вне UTF-8. Исправь кодировку имён или текстовых файлов перед ревью.");
  }
}

const stagedDiff = ["diff", "--cached", "--no-ext-diff", "--no-textconv", "--no-renames", "--ignore-submodules=none", "--submodule=short", "--inter-hunk-context=0"];

function stagedChanges() {
  const stats = git([...stagedDiff, "--numstat", "-z", "--"]);
  return stats.split("\0").filter(Boolean).map(record => {
    // Git separates the two line counts from the literal path with tabs.
    const pathStart = record.indexOf("\t", record.indexOf("\t") + 1) + 1;
    return { file: record.slice(pathStart), binary: record.startsWith("-\t-\t") };
  });
}

function readSnapshot(changes) {
  const files = changes.map(change => change.file);
  const removedEnvFiles = files.filter(file => /^\.env(?:$|\.)/.test(basename(file)) && !file.endsWith(".example"));
  if (removedEnvFiles.length) {
    const deleted = new Set(git(["diff", "--cached", "--find-renames", "--diff-filter=D", "--name-only", "-z", "--"]).split("\0"));
    if (removedEnvFiles.some(file => !deleted.has(file))) {
      throw new Error("В индексе есть файл окружения. Убери секреты из коммита перед отправкой на ревью.");
    }
  }
  const reviewable = files.filter(file => !removedEnvFiles.includes(file));
  if (removedEnvFiles.length && reviewable.length) {
    throw new Error("Удаляй файлы окружения отдельным коммитом без других изменений: их содержимое могло перейти в другой файл.");
  }
  const paths = [...reviewable.map(file => ":(literal)" + file), ...removedEnvFiles.map(file => ":(exclude,literal)" + file)];
  const rules = git(["ls-files", "--", "AGENTS.md"]) ? git(["show", ":AGENTS.md"]) : "";
  const diff = reviewable.length ? git([...stagedDiff, "--no-color", "--unified=20", "--", ...paths]) : "";
  const binaryFiles = changes.filter(change => change.binary && !removedEnvFiles.includes(change.file)).map(change => change.file);
  const indexTree = git(["write-tree"]).trim();
  const trackedFiles = git(["ls-tree", "-r", "--name-only", "-z", indexTree]).split("\0").filter(Boolean);
  const changedRanges = Object.fromEntries(reviewable.map(file => {
    const patch = git([...stagedDiff, "--no-color", "--unified=0", "--", ":(literal)" + file]);
    const ranges = [];
    for (const match of patch.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)) {
      for (const [start, count] of [[Number(match[1]), Number(match[2] ?? 1)], [Number(match[3]), Number(match[4] ?? 1)]]) {
        if (count) ranges.push([start, start + count - 1]);
      }
    }
    // Binary and mode-only changes have no text hunk; anchor those to line 1.
    return [file, ranges.length ? ranges : [[1, 1]]];
  }));
  return { files: reviewable, trackedFiles, indexTree, changedRanges, removedEnvFiles, binaryFiles, rules, diff };
}

function readState(path, head) {
  let state;
  try {
    state = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return { head, returns: 0, findings: [] };
    throw error;
  }
  if (!Number.isSafeInteger(state.returns) || state.returns < 0 || !Array.isArray(state.findings)) {
    throw new Error("Повреждено состояние ревью. Попроси разработчика проверить " + path);
  }
  return state.head === head ? state : { head, returns: 0, findings: [] };
}

function writeState(path, state) {
  const temp = path + "." + randomUUID();
  try {
    writeFileSync(temp, JSON.stringify(state), { mode: 0o600 });
    renameSync(temp, path);
  } finally {
    rmSync(temp, { force: true });
  }
}

function show(findings) {
  for (const { severity, file, line, reason } of findings) {
    console.error(`[${severity}] ${JSON.stringify(file)}:${line} — ${JSON.stringify(reason)}`);
  }
}

function requestDeveloper(state) {
  console.error(`REVIEW_NEEDS_HUMAN · Возврат №${state.returns}. Остановись, покажи замечания разработчику и запроси решение. После его решения — npm run review:resume.`);
  show(state.findings);
  return 3;
}

function run(mode, path, head, changes) {
  const state = readState(path, head);
  if (mode === "--resume") {
    if (state.returns <= maxReturns) throw new Error("Цикл не ожидает решения разработчика.");
    rmSync(path);
    console.error("Цикл возобновлён. Следующая попытка коммита пройдёт полное ревью.");
    return 0;
  }
  if (state.returns > maxReturns) return requestDeveloper(state);

  if (!changes.length) {
    console.error("REVIEW_OK · В индексе нет изменений.");
    return 0;
  }
  const snapshot = readSnapshot(changes);
  for (const file of snapshot.binaryFiles) {
    console.error(`[warning] Содержимое бинарного файла требует отдельной проверки: ${JSON.stringify(file)}`);
  }
  const findings = review(snapshot);
  const updated = readSnapshot(stagedChanges());
  if (JSON.stringify(updated) !== JSON.stringify(snapshot)) {
    throw new Error("Индекс изменился во время ревью. Повтори проверку текущих изменений.");
  }
  if (findings.some(finding => finding.severity === "blocker")) {
    if (mode === "--commit") {
      const rejected = { head, returns: state.returns + 1, findings };
      writeState(path, rejected);
      if (rejected.returns > maxReturns) return requestDeveloper(rejected);
      console.error(`REVIEW_BLOCKED · Возврат №${rejected.returns}. Исправь замечания, добавь исправления в индекс и повтори коммит.`);
    } else {
      console.error("REVIEW_BLOCKED · Предварительное ревью. Счётчик возвратов сохранён.");
    }
    show(findings);
    return 1;
  }
  show(findings);
  console.error(snapshot.binaryFiles.length
    ? `REVIEW_OK · В доступном diff блокирующих замечаний нет. Бинарных файлов вне текстовой проверки: ${snapshot.binaryFiles.length}.`
    : "REVIEW_OK · Блокирующих замечаний нет.");
  return 0;
}

function main() {
  const mode = process.argv[2] || "--preview";
  if (!["--preview", "--commit", "--resume"].includes(mode)) throw new Error("Неизвестный режим ревью.");
  const root = git(["rev-parse", "--show-toplevel"]).replace(/\n$/, "");
  process.chdir(root);
  nextEnv.loadEnvConfig(root, true);
  const dir = join(git(["rev-parse", "--absolute-git-dir"]).replace(/\n$/, ""), "vitrine-review");
  const branch = git(["symbolic-ref", "--quiet", "HEAD"], [1]).replace(/\n$/, "") || "DETACHED";
  const head = git(["rev-parse", "--verify", "--quiet", "HEAD"], [1]).replace(/\n$/, "");
  const key = createHash("sha256").update(branch).digest("hex");
  const path = join(dir, key + ".json");
  const changes = mode === "--resume" ? [] : stagedChanges();
  if (mode === "--preview" || (mode === "--commit" && !changes.length)) {
    return run(mode, path, head, changes);
  }

  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const lock = path + ".lock";
  try {
    writeFileSync(lock, String(process.pid), { flag: "wx", mode: 0o600 });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    throw new Error(`Проверка уже запущена. Если она аварийно завершилась, проверь PID в ${lock} и удали оставшийся lock-файл после завершения процесса.`);
  }
  try {
    return run(mode, path, head, changes);
  } finally {
    rmSync(lock, { force: true });
  }
}

try {
  process.exitCode = main();
} catch (error) {
  console.error("REVIEW_ERROR · Ревью не выполнено.", error.message);
  process.exitCode = 2;
}
