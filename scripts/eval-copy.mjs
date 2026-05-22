// Run the same server-side TypeScript modules that the Next.js action calls.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const require = createRequire(import.meta.url);
const loader = createJiti(import.meta.url, { alias: {
  "@": fileURLToPath(new URL("../src", import.meta.url)),
  "server-only": require.resolve("next/dist/compiled/server-only/empty.js"),
} });
const { main } = await loader.import("../evals/copy/run.ts");
try {
  await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
