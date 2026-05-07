import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const requiredFiles = [
  "README.md",
  "ARCHITECTURE.md",
  "DEVLOG.md",
  "REFLECTION.md",
  "TESTS.md",
  "PRICING_DATA.md",
  "PROMPTS.md",
  "GTM.md",
  "ECONOMICS.md",
  "USER_INTERVIEWS.md",
  "LANDING_COPY.md",
  "METRICS.md",
  ".github/workflows/ci.yml",
  "src/lib/audit.ts"
];

const missing = requiredFiles.filter((file) => !existsSync(join(root, file)));
if (missing.length) {
  fail(`Missing required files:\n${missing.join("\n")}`);
}

const pricing = readFileSync(join(root, "PRICING_DATA.md"), "utf8");
const officialDomains = [
  "cursor.com",
  "docs.github.com",
  "claude.com",
  "docs.anthropic.com",
  "openai.com",
  "gemini.google",
  "ai.google.dev",
  "windsurf.com"
];

for (const domain of officialDomains) {
  if (!pricing.includes(domain)) {
    fail(`PRICING_DATA.md is missing official source domain: ${domain}`);
  }
}

const envExample = readFileSync(join(root, ".env.example"), "utf8");
if (/sk-[A-Za-z0-9]{20,}/.test(envExample) || /eyJ[A-Za-z0-9_-]{20,}/.test(envExample)) {
  fail(".env.example appears to contain a secret-like token");
}

console.log("Project lint checks passed.");

function fail(message) {
  console.error(message);
  process.exit(1);
}
