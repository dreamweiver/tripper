// Builds the CI quality report (tests, lint, coverage) as Markdown from the
// JSON artifacts written to .ci/ by `pnpm lint:ci` and `pnpm test:ci`.
// Output: .ci/report.md, plus the GitHub job summary when running in Actions.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const PACKAGES = ["frontend", "backend", "shared"];
const THRESHOLD = 80;
const MARKER = "<!-- tripper-ci-report -->";

const readJson = (path) => (existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null);
const pct = (n) => (typeof n === "number" ? `${n.toFixed(1)}%` : "n/a");
const icon = (ok) => (ok ? "✅" : "❌");

const lines = [MARKER, "## CI quality report", ""];

// Tests
let total = 0;
let passed = 0;
let failed = 0;
let skipped = 0;
const testRows = PACKAGES.map((pkg) => {
  const r = readJson(`.ci/${pkg}-tests.json`);
  if (!r) return `| ${pkg} | n/a | n/a | n/a | n/a |`;
  total += r.numTotalTests;
  passed += r.numPassedTests;
  failed += r.numFailedTests;
  skipped += r.numPendingTests;
  return `| ${pkg} | ${r.numTotalTests} | ${r.numPassedTests} | ${r.numFailedTests} | ${r.numPendingTests} |`;
});
lines.push(
  `### ${icon(failed === 0)} Tests: ${passed}/${total} passed${skipped ? `, ${skipped} skipped` : ""}`,
  "",
  "| Package | Total | Passed | Failed | Skipped |",
  "|---|---:|---:|---:|---:|",
  ...testRows,
  "",
);

// Lint
const eslint = readJson(".ci/eslint.json");
if (eslint) {
  const errors = eslint.reduce((n, f) => n + f.errorCount, 0);
  const warnings = eslint.reduce((n, f) => n + f.warningCount, 0);
  lines.push(
    `### ${icon(errors === 0)} Lint: ${errors} error${errors === 1 ? "" : "s"}, ${warnings} warning${warnings === 1 ? "" : "s"}`,
    "",
  );
  const offenders = eslint.filter((f) => f.errorCount + f.warningCount > 0);
  if (offenders.length) {
    lines.push("<details><summary>Files with issues</summary>", "");
    for (const f of offenders) {
      const rel = f.filePath.replace(`${process.cwd()}/`, "");
      lines.push(`- \`${rel}\`: ${f.errorCount} error(s), ${f.warningCount} warning(s)`);
    }
    lines.push("", "</details>", "");
  }
} else {
  lines.push("### ❓ Lint: no report found", "");
}

// Coverage
lines.push(
  `### Coverage (minimum ${THRESHOLD}%)`,
  "",
  "| Package | Statements | Branches | Functions | Lines |",
  "|---|---:|---:|---:|---:|",
);
for (const pkg of PACKAGES) {
  const c = readJson(`${pkg}/coverage/coverage-summary.json`)?.total;
  if (!c) {
    lines.push(`| ${pkg} | n/a | n/a | n/a | n/a |`);
    continue;
  }
  const cell = (m) => `${icon(m.pct >= THRESHOLD)} ${pct(m.pct)}`;
  lines.push(
    `| ${pkg} | ${cell(c.statements)} | ${cell(c.branches)} | ${cell(c.functions)} | ${cell(c.lines)} |`,
  );
}
lines.push("");

const report = lines.join("\n");
mkdirSync(".ci", { recursive: true });
writeFileSync(".ci/report.md", report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
console.log(report);
