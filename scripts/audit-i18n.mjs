import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IGNORE_DIRS = [
  "node_modules",
  ".next",
  ".git",
  ".agent",
  "public",
  "scripts",
  "locales", // Ignore locale definitions themselves
];

const IGNORE_FILES = [
  "layout.tsx", // often has html/body tags which are fine
  "not-found.tsx", // often fine
  "error.tsx", // often fine
  "loading.tsx", // often fine
  "route.ts", // API routes might have strings but we focus on UI first
  "middleware.ts",
  ".d.ts",
  ".config.js",
  ".config.ts",
];

// Regex to find potential hardcoded strings in JSX
// This is a simple heuristic and might have false positives/negatives
const JSX_TEXT_REGEX = />([^<>{}\n]+)</g;
const JSX_ATTRIBUTE_REGEX =
  /\b(title|placeholder|alt|aria-label|label)=["']([^"']+)["']/g;

function scanDirectory(dir) {
  let results = [];
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      if (!IGNORE_DIRS.includes(file)) {
        results = results.concat(scanDirectory(fullPath));
      }
    } else if (stat.isFile()) {
      if (
        (file.endsWith(".tsx") || file.endsWith(".ts")) &&
        !IGNORE_FILES.includes(file) &&
        !file.endsWith(".d.ts")
      ) {
        results = results.concat(scanFile(fullPath));
      }
    }
  }

  return results;
}

function scanFile(filePath) {
  const content = fs.readFileSync(filePath, "utf-8");
  const issues = [];
  const relativePath = path.relative(process.cwd(), filePath);

  // Check for JSX text
  let match;
  while ((match = JSX_TEXT_REGEX.exec(content)) !== null) {
    const text = match[1].trim();
    if (text && !/^[0-9\s!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]*$/.test(text)) {
      // Ignore if just numbers or symbols
      // Ignore if it looks like a variable/expression start but stuck
      if (!text.includes("var(")) {
        // Simple heuristic: if it has letters and is not just an import or code
        // We can allow some common things
        if (text.length > 2) {
          issues.push({
            type: "JSX Text",
            text: text,
            line: getLineNumber(content, match.index),
          });
        }
      }
    }
  }

  // Check for attributes
  while ((match = JSX_ATTRIBUTE_REGEX.exec(content)) !== null) {
    const attr = match[1];
    const text = match[2].trim();
    if (
      text &&
      text.length > 2 &&
      !text.startsWith("/") &&
      !text.startsWith("http")
    ) {
      issues.push({
        type: `Attribute (${attr})`,
        text: text,
        line: getLineNumber(content, match.index),
      });
    }
  }

  if (issues.length > 0) {
    return [{ file: relativePath, issues }];
  }
  return [];
}

function getLineNumber(content, index) {
  return content.substring(0, index).split("\n").length;
}

console.log("Starting i18n Audit...");
const rootDir = process.cwd();
const srcDir = path.join(rootDir, "app"); // Focus on app directory first
const componentsDir = path.join(rootDir, "components");

let allIssues = [];

if (fs.existsSync(srcDir)) {
  allIssues = allIssues.concat(scanDirectory(srcDir));
}
if (fs.existsSync(componentsDir)) {
  allIssues = allIssues.concat(scanDirectory(componentsDir));
}

console.log(`Found issues in ${allIssues.length} files.`);

let totalIssues = 0;
allIssues.forEach((item) => {
  console.log(`\nFile: ${item.file}`);
  item.issues.forEach((issue) => {
    console.log(`  [Line ${issue.line}] ${issue.type}: "${issue.text}"`);
    totalIssues++;
  });
});

console.log(`\nTotal potential hardcoded strings found: ${totalIssues}`);
