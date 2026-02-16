import fs from "fs";
import path from "path";

const ROOT_DIR = process.cwd();
const TARGET_DIRS = ["app", "components", "lib"];
const IGNORE_PATTERNS = [
  "node_modules",
  ".next",
  "dist",
  "build",
  ".git",
  "fonts",
  "ui",
  "assets",
]; // Ignore ui patterns if mostly shadcn? No, shadcn components might have default labels.
// Actually, likely shadcn components like 'Next' or 'Previous' in pagination have strings.

const UI_ATTRIBUTES = [
  "placeholder",
  "title",
  "alt",
  "aria-label",
  "label",
  "description",
  "defaultValue", // sometimes used for text
  "value", // dangerous, often IDs, but sometimes text "Submit"
];

function walkDir(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      if (!IGNORE_PATTERNS.includes(file)) {
        walkDir(filePath, fileList);
      }
    } else {
      if (file.endsWith(".tsx") || file.endsWith(".ts")) {
        fileList.push(filePath);
      }
    }
  }
  return fileList;
}

function analyzeFile(filePath) {
  let content = fs.readFileSync(filePath, "utf-8");

  // 1. Strip comments (simple block and line)
  content = content.replace(/\/\*[\s\S]*?\*\//g, ""); // block comments
  content = content.replace(/\/\/.*/g, ""); // line comments

  // 2. Strip imports
  content = content.replace(/^import .*$/gm, "");

  const issues = [];

  // 3. JSX Text Content
  // Matches > Text <, excluding {} expressions
  // This is rough. >\s*([^<>{}]+)\s*<
  const jsxTextRegex = />([^<>{}\n]+)</g;
  let match;
  while ((match = jsxTextRegex.exec(content)) !== null) {
    const text = match[1].trim();
    if (text && !isSafeString(text)) {
      issues.push({
        type: "JSX Text",
        text,
        line: getLineNumber(content, match.index),
      });
    }
  }

  // 4. JSX Attributes
  for (const attr of UI_ATTRIBUTES) {
    const attrRegex = new RegExp(`${attr}=["']([^"']+)["']`, "g");
    while ((match = attrRegex.exec(content)) !== null) {
      const text = match[1].trim();
      if (text && !isSafeString(text)) {
        issues.push({
          type: `Attribute: ${attr}`,
          text,
          line: getLineNumber(content, match.index),
        });
      }
    }
  }

  // 5. Hardcoded Strings in generic code (heuristic: contains spaces, Capitalized)
  // This is noisy. restrict to specific patterns or skip?
  // Let's look for "String Literal" where string has spaces.
  const stringLiteralRegex = /["']([^"']{2,})["']/g;
  while ((match = stringLiteralRegex.exec(content)) !== null) {
    const text = match[1];
    // Only flag if it looks like a sentence (spaces) or Title Case
    if (
      text.includes(" ") &&
      !text.includes("/") &&
      !text.startsWith("http") &&
      text.length > 3
    ) {
      // Heuristic: exclude imports (already stripped?), exclude css classes
      // We can't easily know if it's a class "flex items-center"
      // Typically tailwind classes are lowercase/dashes. Sentences have Capital letters.
      if (
        /[A-Z]/.test(text) &&
        !text.includes("text-") &&
        !text.includes("bg-")
      ) {
        // Check if it's already caught by attributes
        // We'll just list it, dupes are fine for audit
        // Avoid noisy duplicates from above
        issues.push({
          type: "String Literal",
          text,
          line: getLineNumber(content, match.index),
        });
      }
    }
  }

  return issues;
}

function isSafeString(text) {
  if (!text.trim()) return true;
  if (!/[a-zA-Z]/.test(text)) return true; // Only numbers/symbols
  // if (text.match(/^[a-z0-9-]+$/)) return true; // Only lowercase kebab/snake strings (ids, classes)

  // Exclude basic numbers formatted
  if (text.match(/^\d+$/)) return true;

  return false;
}

function getLineNumber(content, index) {
  return content.substring(0, index).split("\n").length;
}

const allFiles = TARGET_DIRS.map((d) => path.join(ROOT_DIR, d)).flatMap((d) =>
  walkDir(d),
);

console.log(`Scanning ${allFiles.length} files...`);

const report = {};
let totalIssues = 0;

for (const file of allFiles) {
  const findings = analyzeFile(file);
  if (findings.length > 0) {
    const relativePath = path.relative(ROOT_DIR, file);
    // Filter out known false positives/completed files for noise reduction
    if (relativePath.includes("locales")) continue;
    if (relativePath.includes("node_modules")) continue;

    // Removing duplicates
    const uniqueFindings = findings.filter(
      (v, i, a) =>
        a.findIndex((v2) => v2.text === v.text && v2.line === v.line) === i,
    );

    if (uniqueFindings.length > 0) {
      report[relativePath] = uniqueFindings;
      totalIssues += uniqueFindings.length;
    }
  }
}

const outputPath = path.join(ROOT_DIR, "audit-i18n-results.json");
fs.writeFileSync(outputPath, JSON.stringify(report, null, 2));
console.log(
  `Found ${totalIssues} potential hardcoded strings across ${Object.keys(report).length} files.`,
);
console.log(`Report written to ${outputPath}`);
