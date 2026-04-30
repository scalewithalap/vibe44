/**
 * =============================================================================
 * FIND MISSING LOCALE KEYS
 * =============================================================================
 *
 * Scans the codebase for translation key usages and cross-references them
 * against the English locale definitions.
 *
 * Outputs a report file at: scripts/reports/missing-locale-keys.md
 *
 * Usage: npx tsx scripts/find-missing-locale-keys.ts
 * =============================================================================
 */

import * as fs from "fs";
import * as path from "path";

// =============================================================================
// CONFIGURATION
// =============================================================================

const PROJECT_ROOT = path.resolve(__dirname, "..");
const SCAN_DIRS = ["app", "components", "lib"].map((d) =>
  path.join(PROJECT_ROOT, d),
);
const LOCALE_DIR = path.join(PROJECT_ROOT, "locales", "frontend");
const REPORT_DIR = path.join(PROJECT_ROOT, "scripts", "reports");
const REPORT_FILE = path.join(REPORT_DIR, "missing-locale-keys.md");
const EXTENSIONS = [".ts", ".tsx"];

const SKIP_PATTERNS = [
  "node_modules",
  ".next",
  "locales",
  "__tests__",
  ".test.",
  ".spec.",
];

// =============================================================================
// TYPES
// =============================================================================

interface TranslationUsage {
  namespace: string;
  key: string;
  fullKey: string;
  file: string;
  line: number;
}

// =============================================================================
// LOCALE LOADING
// =============================================================================

function toPosixPath(value: string): string {
  return value.replace(/\\/g, "/");
}

function discoverLocaleModules(): string[] {
  const modules: string[] = [];

  function walk(dir: string, relative = ""): void {
    if (!fs.existsSync(dir)) return;

    if (relative && fs.existsSync(path.join(dir, "en.ts"))) {
      modules.push(toPosixPath(relative));
    }

    const entries = fs
      .readdirSync(dir, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name));

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      walk(path.join(dir, entry.name), path.join(relative, entry.name));
    }
  }

  walk(LOCALE_DIR);
  return modules.sort();
}

/**
 * Recursively flatten an object to dot-separated key paths.
 * Example: { Common: { save: "Save" } } becomes ["Common.save"].
 */
function flattenKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      keys.push(...flattenKeys(value as Record<string, unknown>, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

async function loadAllEnglishKeys(): Promise<Set<string>> {
  const allKeys = new Set<string>();

  for (const subModule of discoverLocaleModules()) {
    const filePath = path.join(LOCALE_DIR, subModule, "en.ts");

    try {
      // eslint-disable-next-line @next/next/no-assign-module-variable
      const module = await import(`file://${toPosixPath(filePath)}`);
      const messages = module.default;
      if (messages && typeof messages === "object") {
        const keys = flattenKeys(messages as Record<string, unknown>);
        for (const key of keys) {
          allKeys.add(key);
        }
      }
    } catch (err) {
      console.warn(`[warn] Failed to load: ${filePath}`, err);
    }
  }

  return allKeys;
}

// =============================================================================
// CODEBASE SCAN
// =============================================================================

function collectFiles(dirs: string[]): string[] {
  const files: string[] = [];

  function walk(dir: string): void {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (SKIP_PATTERNS.some((p) => fullPath.includes(p))) continue;
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (EXTENSIONS.some((ext) => entry.name.endsWith(ext))) {
        files.push(fullPath);
      }
    }
  }

  for (const dir of dirs) {
    walk(dir);
  }
  return files;
}

function mapDirectTranslationVariables(
  content: string,
  varToNamespace: Map<string, string>,
): void {
  const nsPattern =
    /\b(?:const|let)\s+(\w+)\s*=\s*(?:await\s+)?(?:useTranslations|getTranslations)\(\s*["']([^"']+)["']\s*\)/g;

  let match: RegExpExecArray | null;
  while ((match = nsPattern.exec(content)) !== null) {
    varToNamespace.set(match[1], match[2]);
  }
}

function mapPromiseAllTranslationVariables(
  content: string,
  varToNamespace: Map<string, string>,
): void {
  const promiseAllPattern =
    /\bconst\s*\[\s*([^\]]+)\]\s*=\s*await\s*Promise\.all\(\s*\[([\s\S]*?)\]\s*\)/g;

  let match: RegExpExecArray | null;
  while ((match = promiseAllPattern.exec(content)) !== null) {
    const variables = match[1]
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
    const namespaces = [...match[2].matchAll(
      /getTranslations\(\s*["']([^"']+)["']\s*\)/g,
    )].map((namespaceMatch) => namespaceMatch[1]);

    for (let i = 0; i < Math.min(variables.length, namespaces.length); i++) {
      varToNamespace.set(variables[i], namespaces[i]);
    }
  }
}

function extractUsagesFromFile(
  filePath: string,
  content: string,
): TranslationUsage[] {
  const usages: TranslationUsage[] = [];
  const lines = content.split("\n");
  const varToNamespace = new Map<string, string>();

  mapDirectTranslationVariables(content, varToNamespace);
  mapPromiseAllTranslationVariables(content, varToNamespace);

  if (varToNamespace.size === 0) return usages;

  for (const [varName, namespace] of varToNamespace) {
    const escapedVar = varName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const keyPattern = new RegExp(
      `(?<![\\w.])${escapedVar}(?:\\.\\s*(?:rich|markup|raw))?\\(\\s*["'\`]([^"'\`]+)["'\`]`,
      "g",
    );

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      let match: RegExpExecArray | null;
      keyPattern.lastIndex = 0;

      while ((match = keyPattern.exec(line)) !== null) {
        const key = match[1];
        if (key.includes("${")) continue;

        const fullKey = `${namespace}.${key}`;
        usages.push({
          namespace,
          key,
          fullKey,
          file: toPosixPath(path.relative(PROJECT_ROOT, filePath)),
          line: i + 1,
        });
      }
    }
  }

  return usages;
}

// =============================================================================
// REPORT
// =============================================================================

function generateReport(
  usages: TranslationUsage[],
  definedKeys: Set<string>,
): string {
  const missing = usages.filter((u) => !definedKeys.has(u.fullKey));
  const grouped = new Map<
    string,
    { fullKey: string; files: { file: string; line: number }[] }
  >();

  for (const m of missing) {
    const existing = grouped.get(m.fullKey);
    if (existing) {
      existing.files.push({ file: m.file, line: m.line });
    } else {
      grouped.set(m.fullKey, {
        fullKey: m.fullKey,
        files: [{ file: m.file, line: m.line }],
      });
    }
  }

  const sortedEntries = [...grouped.values()].sort((a, b) =>
    a.fullKey.localeCompare(b.fullKey),
  );
  const timestamp = new Date().toISOString();

  let report = `# Missing Locale Keys Report\n\n`;
  report += `> Generated: ${timestamp}\n\n`;
  report += `**Total missing keys: ${sortedEntries.length}**\n\n`;
  report += `These keys are referenced in the codebase but NOT defined in any \`en.ts\` locale file.\n\n`;

  if (sortedEntries.length === 0) {
    report += `[ok] No missing keys found. All translation references have matching locale definitions.\n`;
    return report;
  }

  report += `| # | Full Key | Referenced In |\n`;
  report += `|---|---------|---------------|\n`;

  for (let i = 0; i < sortedEntries.length; i++) {
    const entry = sortedEntries[i];
    const fileRefs = entry.files
      .map((f) => `\`${f.file}:${f.line}\``)
      .join(", ");
    report += `| ${i + 1} | \`${entry.fullKey}\` | ${fileRefs} |\n`;
  }

  report += `\n---\n\n`;
  report += `## Summary by Namespace\n\n`;
  report += `| Namespace | Missing Keys |\n`;
  report += `|-----------|-------------|\n`;

  const byNamespace = new Map<string, number>();
  for (const entry of sortedEntries) {
    const ns = entry.fullKey.split(".")[0];
    byNamespace.set(ns, (byNamespace.get(ns) || 0) + 1);
  }

  for (const [ns, count] of [...byNamespace.entries()].sort()) {
    report += `| \`${ns}\` | ${count} |\n`;
  }

  return report;
}

// =============================================================================
// MAIN
// =============================================================================

async function main(): Promise<void> {
  console.log("[scan] Loading English locale definitions...");
  const definedKeys = await loadAllEnglishKeys();
  console.log(`   Found ${definedKeys.size} defined keys.\n`);

  console.log("[scan] Scanning codebase for translation usages...");
  const files = collectFiles(SCAN_DIRS);
  console.log(`   Found ${files.length} source files to scan.\n`);

  const allUsages: TranslationUsage[] = [];
  for (const file of files) {
    const content = fs.readFileSync(file, "utf-8");
    allUsages.push(...extractUsagesFromFile(file, content));
  }
  console.log(`   Found ${allUsages.length} translation references.\n`);

  console.log("[report] Generating report...");
  const report = generateReport(allUsages, definedKeys);

  if (!fs.existsSync(REPORT_DIR)) {
    fs.mkdirSync(REPORT_DIR, { recursive: true });
  }

  fs.writeFileSync(REPORT_FILE, report, "utf-8");
  console.log(`[ok] Report saved to: ${REPORT_FILE}\n`);
}

main().catch((err: unknown) => {
  console.error("[fail] Missing locale key scan failed.", err);
  process.exit(1);
});
