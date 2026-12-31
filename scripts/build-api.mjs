// Bundles the Express app into api/index.js, the Vercel serverless function.
// Bundling inlines the TypeScript workspace sources, which Node can't load at runtime.
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

await build({
  stdin: {
    contents: `import { createApp } from "./backend/src/app.ts"; export default createApp();`,
    resolveDir: root,
    sourcefile: "api-entry.ts",
    loader: "ts",
  },
  bundle: true,
  platform: "node",
  target: "node22",
  format: "cjs",
  outfile: `${root}api/index.js`,
  footer: { js: "module.exports = module.exports.default;" },
  logLevel: "info",
});
