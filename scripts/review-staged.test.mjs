import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const project = fileURLToPath(new URL("../", import.meta.url));

test("rejects filenames that cannot be represented in UTF-8", t => {
  const { dir, git, run } = createTestRepo(t);
  writeFileSync(join(dir, "source.txt"), "must not be skipped");
  const blob = git("hash-object", "-w", "source.txt").trim();
  // Populate the index directly: macOS filesystems reject non-UTF-8 names.
  const entry = Buffer.concat([Buffer.from(`100644 ${blob}\t`), Buffer.from([0xff]), Buffer.from(".txt\0")]);
  const staged = run("git", ["update-index", "-z", "--index-info"], entry);
  assert.equal(staged.status, 0, staged.output);
  const result = run(process.execPath, ["scripts/review-staged.mjs"]);
  assert.notEqual(result.status, 0);
  assert.match(result.output, /REVIEW_ERROR.*UTF-8/);
  assert.doesNotMatch(result.output, /REVIEW_OK/);
});

test("reviews staged gitlinks even when diff.ignoreSubmodules is all", t => {
  const { dir, bin, git, run } = createTestRepo(t);
  writeFileSync(join(dir, "base.txt"), "base");
  git("add", "base.txt");
  git("commit", "-m", "base");
  const target = git("rev-parse", "HEAD").trim();
  git("update-index", "--add", "--cacheinfo", "160000", target, "vendor");
  git("config", "diff.ignoreSubmodules", "all");
  git("config", "diff.submodule", "diff");
  assert.equal(git("diff", "--cached", "--numstat"), "");
  writeFileSync(join(dir, ".env.local"), "LOCAL_CODEX_BIN=" + JSON.stringify(bin));
  writeFileSync(bin, `#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
writeFileSync(new URL("./request.json", import.meta.url), readFileSync(0));
console.log(JSON.stringify({ findings: [] }));
`);
  chmodSync(bin, 0o755);
  const result = run(process.execPath, ["scripts/review-staged.mjs"]);
  assert.equal(result.status, 0, result.output);
  const snapshot = JSON.parse(readFileSync(join(dir, "request.json"), "utf8"));
  assert.deepEqual(snapshot.files, ["vendor"]);
  assert.match(snapshot.diff, /Subproject commit/);
});

function createTestRepo(t) {
  const dir = mkdtempSync(join(tmpdir(), "vitrine-hook-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const bin = join(dir, "test-codex.mjs");
  const env = {
    PATH: process.env.PATH, HOME: dir, TMPDIR: tmpdir(),
    GIT_CONFIG_NOSYSTEM: "1", GIT_AUTHOR_NAME: "Test", GIT_COMMITTER_NAME: "Test",
    GIT_AUTHOR_EMAIL: "test@example.org", GIT_COMMITTER_EMAIL: "test@example.org",
  };
  function run(command, args, input) {
    const result = spawnSync(command, args, { cwd: dir, env, encoding: "utf8", input });
    if (result.error) throw result.error;
    return { status: result.status, output: result.stdout + result.stderr };
  }
  function git(...args) {
    const result = run("git", args);
    assert.equal(result.status, 0, result.output);
    return result.output;
  }
  git("init", "-b", "feature");
  symlinkSync(join(project, "scripts"), join(dir, "scripts"));
  symlinkSync(join(project, ".githooks"), join(dir, ".githooks"));
  return { dir, bin, run, git };
}

test("pre-commit reviews the index and asks a developer after the fourth rejection", t => {
  const { dir, bin, run, git } = createTestRepo(t);
  function attempt(expected, success = false) {
    const result = run("git", ["commit", "-m", "test"]);
    assert.equal(result.status === 0, success, result.output);
    assert.match(result.output, expected);
    return result.output;
  }
  function stage(content) {
    writeFileSync(join(dir, "product.txt"), content);
    git("add", "product.txt");
  }
  const manual = (...args) => run(process.execPath, ["scripts/review-staged.mjs", ...args]);
  const calls = () => readFileSync(join(dir, "calls.jsonl"), "utf8").trim().split("\n").map(line => JSON.parse(line));

  writeFileSync(join(dir, "existing-config.mjs"), "export const model = 'test';");
  git("add", "existing-config.mjs");
  git("commit", "-m", "Seed existing config");
  git("config", "--local", "core.hooksPath", ".githooks");
  writeFileSync(join(dir, ".env.local"), [
    "LOCAL_CODEX_BIN=" + JSON.stringify(bin), "REVIEW_CODEX_MODEL=test-reviewer",
    "LOCAL_CODEX_MODEL=card-only", "OPENAI_MODEL=api-only", "OPENAI_API_KEY=test-secret",
  ].join("\n"));
  writeFileSync(bin, `#!/usr/bin/env node
import { appendFileSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
const args = process.argv.slice(2);
assert.equal(args[args.indexOf("--model") + 1], "test-reviewer");
assert.equal(args[args.indexOf("--sandbox") + 1], "read-only");
assert.ok(args.includes("--ephemeral"));
assert.equal(process.env.OPENAI_API_KEY, undefined);
const snapshot = JSON.parse(readFileSync(0, "utf8"));
appendFileSync(new URL("./calls.jsonl", import.meta.url), JSON.stringify(snapshot) + "\\n");
if (snapshot.diff.includes("+INVALID")) {
  console.log("invalid JSON");
} else if (snapshot.diff.includes("+OFFLINE")) {
  process.exitCode = 1;
} else {
  const bad = snapshot.diff.includes("+BUG");
  const warning = snapshot.diff.includes("+WARN");
  const finding = { severity: bad ? "blocker" : "warning", file: "product.txt", line: snapshot.diff.includes("+BUG BADLINE") ? 99999 : 1, reason: "Пример замечания" };
  console.log(JSON.stringify({ findings: bad || warning ? [finding] : [] }));
}
`);
  chmodSync(bin, 0o755);

  writeFileSync(join(dir, "AGENTS.md"), "staged rules");
  git("add", "AGENTS.md");
  writeFileSync(join(dir, "AGENTS.md"), "unstaged rules");
  stage("BUG one");
  writeFileSync(join(dir, "intent-only.txt"), "not staged");
  git("add", "-N", "intent-only.txt");
  writeFileSync(join(dir, "product.txt"), "unstaged fix");
  assert.match(manual().output, /REVIEW_BLOCKED/);
  attempt(/REVIEW_BLOCKED · Возврат №1/);
  assert.equal(calls()[0].rules, "staged rules");
  assert.ok(calls()[0].trackedFiles.includes("existing-config.mjs"));
  assert.ok(!calls()[0].trackedFiles.includes("intent-only.txt"));
  assert.doesNotMatch(calls()[0].diff, /existing-config/);
  assert.doesNotMatch(calls()[0].diff, /unstaged/);

  stage("OFFLINE");
  attempt(/REVIEW_ERROR/);
  stage("INVALID");
  attempt(/REVIEW_ERROR/);
  stage("BUG BADLINE");
  attempt(/REVIEW_ERROR.*строк/);
  stage("BUG two");
  attempt(/REVIEW_BLOCKED · Возврат №2/);
  stage("BUG three");
  attempt(/REVIEW_BLOCKED · Возврат №3/);
  stage("BUG four");
  const fourth = attempt(/REVIEW_NEEDS_HUMAN · Возврат №4/);
  assert.match(fourth, /Пример замечания/);
  const count = calls().length;
  stage("fixed");
  attempt(/REVIEW_NEEDS_HUMAN/);
  assert.equal(calls().length, count);
  assert.equal(manual("--resume").status, 0);
  stage("WARN");
  assert.match(attempt(/REVIEW_OK/, true), /\[warning\]/);

  stage("BUG on next commit");
  attempt(/REVIEW_BLOCKED · Возврат №1/);
  stage("fixed");
  attempt(/REVIEW_OK/, true);
  stage("BUG after success");
  attempt(/REVIEW_BLOCKED · Возврат №1/);
  git("switch", "-c", "another");
  attempt(/REVIEW_BLOCKED · Возврат №1/);
  git("switch", "feature");
  attempt(/REVIEW_BLOCKED · Возврат №2/);

  git("add", ".env.local");
  const beforeSecret = calls().length;
  attempt(/REVIEW_ERROR.*файл окружения/);
  assert.equal(calls().length, beforeSecret);
});

test("automatic merge commits run review and stop on blockers", t => {
  const { dir, bin, git, run } = createTestRepo(t);
  writeFileSync(join(dir, "base.txt"), "base");
  git("add", "base.txt");
  git("commit", "-m", "base");
  git("switch", "-c", "incoming");
  writeFileSync(join(dir, "product.txt"), "BUG");
  git("add", "product.txt");
  git("commit", "-m", "incoming");
  git("switch", "feature");
  git("config", "--local", "core.hooksPath", ".githooks");
  writeFileSync(join(dir, ".env.local"), "LOCAL_CODEX_BIN=" + JSON.stringify(bin));
  writeFileSync(bin, `#!/usr/bin/env node
console.log(JSON.stringify({ findings: [{ severity: "blocker", file: "product.txt", line: 1, reason: "Merge blocker" }] }));
`);
  chmodSync(bin, 0o755);
  const head = git("rev-parse", "HEAD");
  const result = run("git", ["merge", "--no-ff", "incoming", "-m", "merge"]);
  assert.notEqual(result.status, 0, result.output);
  assert.match(result.output, /REVIEW_BLOCKED/);
  assert.equal(git("rev-parse", "HEAD"), head);
  git("merge", "--abort");
  writeFileSync(bin, `#!/usr/bin/env node
console.log(JSON.stringify({ findings: [] }));
`);
  assert.match(git("merge", "--no-ff", "incoming", "-m", "merge"), /REVIEW_OK/);
  assert.equal(git("rev-list", "--parents", "-n", "1", "HEAD").trim().split(" ").length, 3);
});

test("removes tracked environment files privately and reports binary coverage", t => {
  const { dir, bin, git, run } = createTestRepo(t);
  const secret = "PRIVATE_FIXTURE_VALUE";
  writeFileSync(join(dir, ".env"), "RETIRED_ONE=" + secret);
  writeFileSync(join(dir, ".env.old"), "RETIRED_TWO=" + secret);
  git("add", "-f", ".env", ".env.old");
  git("commit", "-m", "Seed historical config");
  git("config", "--local", "core.hooksPath", ".githooks");
  writeFileSync(join(dir, ".env.local"), "LOCAL_CODEX_BIN=" + JSON.stringify(bin));
  writeFileSync(bin, `#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
writeFileSync(new URL("./request.json", import.meta.url), readFileSync(0));
console.log(JSON.stringify({ findings: [] }));
`);
  chmodSync(bin, 0o755);
  const request = () => readFileSync(join(dir, "request.json"), "utf8");

  git("mv", ".env.old", "renamed.txt");
  const renamed = run(process.execPath, ["scripts/review-staged.mjs"]);
  assert.notEqual(renamed.status, 0);
  assert.match(renamed.output, /REVIEW_ERROR.*файл окружения/);
  git("mv", "renamed.txt", ".env.old");
  git("rm", "--cached", ".env");
  writeFileSync(join(dir, "product.txt"), "review this change");
  writeFileSync(join(dir, "image.bin"), Buffer.from([0, 1, 2]));
  git("add", "product.txt", "image.bin");
  const mixed = run(process.execPath, ["scripts/review-staged.mjs"]);
  assert.notEqual(mixed.status, 0);
  assert.match(mixed.output, /REVIEW_ERROR.*отдельным коммитом/);
  git("restore", "--staged", "product.txt", "image.bin");
  git("commit", "-m", "Remove old config");
  assert.doesNotMatch(request(), /PRIVATE_FIXTURE_VALUE/);
  git("add", "product.txt", "image.bin");
  const output = git("commit", "-m", "Update product");
  assert.match(output, /бинарн.*image\.bin/i);
  assert.doesNotMatch(request(), /PRIVATE_FIXTURE_VALUE/);
  assert.match(JSON.parse(request()).diff, /\+review this change/);

  git("rm", ".env.old");
  git("commit", "-m", "Remove remaining old config");
  assert.doesNotMatch(request(), /PRIVATE_FIXTURE_VALUE/);
  assert.equal(JSON.parse(request()).diff, "");
});
