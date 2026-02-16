import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = path.resolve(__dirname, "..");
const IGNORE_DIRS = [
  "node_modules",
  ".next",
  ".git",
  ".agent",
  "public",
  "assets",
  "locales",
  "scripts",
  "brain",
];
const IGNORE_FILES = [
  ".DS_Store",
  "favicon.ico",
  "sitemap.xml",
  "robots.txt",
  "env.d.ts",
  "next-env.d.ts",
  "tailwind.config.ts",
  "postcss.config.mjs",
  "next.config.mjs",
  "eslint.config.mjs",
];
const EXTENSIONS = [".tsx", ".ts"];

// Regex approximations - NOT perfect, but good enough for audit
// Matches text between > and < tags: >Some text<
const JSX_TEXT_REGEX = />([^<>{}\n]+)</g;
// Matches strings in attributes that might be text: title="Some text" placeholder="Some text" label="Some text" description="Some text" alt="Some text"
const JSX_ATTR_REGEX =
  /\b(title|placeholder|label|description|alt|aria-label)\s*=\s*"([^"]+)"/g;
// Matches string literals in error() or toast() calls: error("Something went wrong") or toast.error("...")
// This is harder, let's just look for "String" patterns in specific contexts if possible,
// or just generic string literals that contain spaces (likely sentences) in .ts files.

let totalIssues = 0;
const results = {};

function scanFile(filePath) {
  const content = fs.readFileSync(filePath, "utf-8");
  let issues = [];

  // Check JSX Text
  let match;
  while ((match = JSX_TEXT_REGEX.exec(content)) !== null) {
    const text = match[1].trim();
    if (
      text &&
      !text.match(/^[0-9\s!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]*$/) &&
      text.length > 2
    ) {
      issues.push({
        type: "JSX Text",
        text,
        line: getLineNumber(content, match.index),
      });
    }
  }

  // Check JSX Attributes
  while ((match = JSX_ATTR_REGEX.exec(content)) !== null) {
    const attr = match[1];
    const text = match[2].trim();
    if (text && text.length > 2) {
      issues.push({
        type: `JSX Attribute (${attr})`,
        text,
        line: getLineNumber(content, match.index),
      });
    }
  }

  // Check TS Strings (only for .ts files or inside functions in .tsx)
  // This is very noisy, so we limit to specific likely user-facing patterns or just file types
  if (filePath.endsWith(".ts") || filePath.endsWith(".tsx")) {
    // Simplistic check for error/success messages
    const errorRegex =
      /(?:error|success|toast|description|message|title):\s*["']([^"']{3,})["']/g;
    while ((match = errorRegex.exec(content)) !== null) {
      const text = match[1];
      // Filter out likely code keys (no spaces, snake_case) unless they look like sentences
      if (text.includes(" ") && !text.includes("${")) {
        issues.push({
          type: "Potential String Literal",
          text,
          line: getLineNumber(content, match.index),
        });
      }
    }

    // Check for return { error: "..." }
    const returnErrorRegex = /return\s*{\s*.*error:\s*["']([^"']+)["']/g;
    while ((match = returnErrorRegex.exec(content)) !== null) {
      const text = match[1];
      if (text.includes(" ")) {
        issues.push({
          type: "Return Error",
          text,
          line: getLineNumber(content, match.index),
        });
      }
    }
  }

  if (issues.length > 0) {
    const relativePath = path.relative(ROOT_DIR, filePath);
    results[relativePath] = issues;
    totalIssues += issues.length;
  }
}

function getLineNumber(content, index) {
  return content.substring(0, index).split("\n").length;
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      if (!IGNORE_DIRS.includes(file)) {
        walkDir(filePath);
      }
    } else {
      if (
        EXTENSIONS.includes(path.extname(file)) &&
        !IGNORE_FILES.includes(file)
      ) {
        scanFile(filePath);
      }
    }
  }
}

console.log("Starting Global Hardcoded String Audit...");
console.log("----------------------------------------");

walkDir(path.join(ROOT_DIR, "app"));
walkDir(path.join(ROOT_DIR, "components"));
walkDir(path.join(ROOT_DIR, "lib"));

console.log("----------------------------------------");
console.log(
  `Audit Complete. Found ${totalIssues} potential hardcoded strings in ${Object.keys(results).length} files.`,
);

// Generate Markdown Report
let report = `# Global Hardcoded String Audit Report\n\n`;
report += `**Date**: ${new Date().toISOString()}\n`;
report += `**Total Issues**: ${totalIssues}\n`;
report += `**Files Affected**: ${Object.keys(results).length}\n\n`;

for (const [file, issues] of Object.entries(results)) {
  report += `### \`${file}\`\n\n`;
  report += `| Line | Type | Text |\n`;
  report += `| :--- | :--- | :--- |\n`;
  for (const issue of issues) {
    // Escape pipes in text to avoid breaking table
    const safeText = issue.text.replace(/\|/g, "\\|");
    report += `| ${issue.line} | ${issue.type} | ${safeText} |\n`;
  }
  report += `\n`;
}

const reportPath = path.join(ROOT_DIR, "i18n-audit-report.md");
fs.writeFileSync(reportPath, report);
console.log(`Report written to ${reportPath}`);

// console.log(JSON.stringify(results, null, 2));
