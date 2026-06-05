/** Options shared by the two independent, non-interactive CLI sessions. */
export function codexArgs(schemaPath, model, instructions) {
  return [
    "exec", "--ephemeral", "--ignore-user-config", "--skip-git-repo-check",
    "--sandbox", "read-only", "--output-schema", schemaPath,
    ...(model ? ["--model", model] : []),
    "-c", 'approval_policy="never"',
    "-c", 'web_search="disabled"',
    "-c", "project_doc_max_bytes=0",
    "-c", "features={" + [
      "shell_tool=false", "unified_exec=false", "apps=false", "plugins=false",
      "hooks=false", "multi_agent=false", "browser_use=false", "in_app_browser=false",
      "computer_use=false", "image_generation=false",
    ].join(",") + "}",
    "-c", `developer_instructions=${JSON.stringify(instructions)}`,
    "-",
  ];
}

export function codexEnvironment() {
  const { NODE_ENV, PATH, HOME, CODEX_HOME, TMPDIR } = process.env;
  return { NODE_ENV, PATH, HOME, CODEX_HOME, TMPDIR };
}
