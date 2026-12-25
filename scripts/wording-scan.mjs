import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Public wording contract for Rewuu Feedback Forms.
const BANNED = [
  { label: "interview", pattern: /\binterviews?\b/i },
  { label: "AI survey generator", pattern: /\bAI survey generator\b/i },
  { label: "CSAT", pattern: /\bCSAT\b/i },
  { label: "NPS", pattern: /\bNPS\b/i },
  { label: "ratings", pattern: /\bratings?\b/i },
  { label: "feedback analytics", pattern: /\bfeedback analytics\b/i },
  { label: "backlink", pattern: /\bbacklinks?\b/i },
  { label: "dofollow", pattern: /\bdofollow\b/i },
  { label: "nofollow", pattern: /\bnofollow\b/i },
  { label: "SEO", pattern: /\bSEO\b/i },
  { label: "rankings", pattern: /\brankings?\b/i },
  { label: "traffic", pattern: /\btraffic\b/i },
  { label: "competitor Typeform", pattern: /\bTypeform\b/i },
  { label: "competitor Google Forms", pattern: /\bGoogle Forms\b/i },
  { label: "competitor Jotform", pattern: /\bJotform\b/i },
  { label: "competitor SurveyMonkey", pattern: /\bSurveyMonkey\b/i },
  { label: "competitor Qualtrics", pattern: /\bQualtrics\b/i },
  { label: "competitor Microsoft Forms", pattern: /\bMicrosoft Forms\b/i },
  { label: "competitor HubSpot", pattern: /\bHubSpot\b/i }
];

export function scanPublicCopy(text) {
  const source = String(text ?? "");
  const hits = [];
  for (const { label, pattern } of BANNED) {
    if (pattern.test(source)) hits.push(label);
  }
  return hits;
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const files = [
  "manifest.json",
  "README.md",
  "package.json",
  "src/popup.html",
  "src/options.html",
  "src/popup.js",
  "src/options.js",
  "src/background.js",
  "src/lib.js"
].map((f) => path.join(root, f));

const findings = [];
for (const file of files) {
  const hits = scanPublicCopy(readFileSync(file, "utf8"));
  if (hits.length) findings.push({ file: path.relative(root, file), hits });
}

if (findings.length) {
  console.error(JSON.stringify(findings, null, 2));
  process.exit(1);
}
console.log(`Wording scan passed: ${files.length} files, no banned terms found.`);
