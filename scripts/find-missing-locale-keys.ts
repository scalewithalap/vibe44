/**
 * =============================================================================
 * FIND MISSING LOCALE KEYS
 * =============================================================================
 *
 * Scans the codebase for translation key usages (useTranslations, getTranslations, t())
 * and cross-references them against the English locale definitions.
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

// Directories/patterns to skip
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
// STEP 1: LOAD ALL EN.TS LOCALE KEYS
// =============================================================================

/**
 * Recursively flatten an object to dot-separated key paths.
 * e.g., { Common: { save: "Save", Labels: { name: "Name" } } }
 * → ["Common.save", "Common.Labels.name"]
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

/**
 * Dynamically load all en.ts sub-module files and flatten their keys.
 */
async function loadAllEnglishKeys(): Promise<Set<string>> {
  const allKeys = new Set<string>();

  // Sub-module directories (each has an en.ts)
  const subModules = [
    "admin",
    "auth",
    "auth/header",
    "billing",
    "common",
    "dashboard",
    "form",
    "legal",
    "marketing",
    "navigation",
    "onboarding",
    "pages",
    "projects",
    "support",
  ];

  for (const subModule of subModules) {
    const filePath = path.join(LOCALE_DIR, subModule, "en.ts");
    if (!fs.existsSync(filePath)) {
      console.warn(`⚠️  Missing locale file: ${filePath}`);
      continue;
    }

    try {
      // Use dynamic import with file:// URL for ESM compatibility
      // eslint-disable-next-line @next/next/no-assign-module-variable
      const module = await import(`file://${filePath.replace(/\\/g, "/")}`);
      const messages = module.default;
      if (messages && typeof messages === "object") {
        const keys = flattenKeys(messages as Record<string, unknown>);
        for (const key of keys) {
          allKeys.add(key);
        }
      }
    } catch (err) {
      console.warn(`⚠️  Failed to load: ${filePath}`, err);
    }
  }

  return allKeys;
}

// =============================================================================
// STEP 2: SCAN CODEBASE FOR TRANSLATION USAGES
// =============================================================================

/**
 * Recursively collect all .ts / .tsx files under the given directories.
 */
function collectFiles(dirs: string[]): string[] {
  const files: string[] = [];

  function walk(dir: string) {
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

/**
 * Extract translation usages from a single file.
 *
 * Approach:
 * 1. Find all useTranslations("Namespace") and getTranslations("Namespace") calls
 *    to determine which variable maps to which namespace.
 * 2. Find all t("key") / tCommon("key") / tBilling("key") etc. calls.
 * 3. Combine namespace + key to get the full path.
 */
function extractUsagesFromFile(
  filePath: string,
  content: string,
): TranslationUsage[] {
  const usages: TranslationUsage[] = [];
  const lines = content.split("\n");

  // Map variable names to namespaces
  // e.g., const t = useTranslations("Dashboard.Projects") → t → "Dashboard.Projects"
  const varToNamespace = new Map<string, string>();

  // Pattern: const t = useTranslations("Namespace") or const t = await getTranslations("Namespace")
  const nsPattern =
    /(?:const|let)\s+(\w+)\s*=\s*(?:await\s+)?(?:useTranslations|getTranslations)\(\s*["']([^"']+)["']\s*\)/g;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let match: RegExpExecArray | null;
    nsPattern.lastIndex = 0;

    while ((match = nsPattern.exec(line)) !== null) {
      const varName = match[1];
      const namespace = match[2];
      varToNamespace.set(varName, namespace);
    }
  }

  // If no translation variables found, skip
  if (varToNamespace.size === 0) return usages;

  // Pattern: t("key") or t("key", { ... }) — matches any variable name from the map
  for (const [varName, namespace] of varToNamespace) {
    // Escape var name for regex, match varName("key") or varName(`key`)
    const escapedVar = varName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const keyPattern = new RegExp(
      `(?<![\\w.])${escapedVar}\\(\\s*["'\`]([^"'\`]+)["'\`]`,
      "g",
    );

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      let match: RegExpExecArray | null;
      keyPattern.lastIndex = 0;

      while ((match = keyPattern.exec(line)) !== null) {
        const key = match[1];

        // Skip dynamic template strings as they cannot be statically verified
        if (key.includes("${")) {
          continue;
        }

        const fullKey = `${namespace}.${key}`;
        usages.push({
          namespace,
          key,
          fullKey,
          file: path.relative(PROJECT_ROOT, filePath).replace(/\\/g, "/"),
          line: i + 1,
        });
      }
    }
  }

  return usages;
}

// =============================================================================
// STEP 3: DIFF AND GENERATE REPORT
// =============================================================================

function generateReport(
  usages: TranslationUsage[],
  definedKeys: Set<string>,
): string {
  // Find usages where the full key is NOT in definedKeys
  const missing = usages.filter((u) => !definedKeys.has(u.fullKey));

  // Deduplicate by fullKey, keeping all file references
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

  // Build report
  const timestamp = new Date().toISOString();
  let report = `# Missing Locale Keys Report\n\n`;
  report += `> Generated: ${timestamp}\n\n`;
  report += `**Total missing keys: ${sortedEntries.length}**\n\n`;
  report += `These keys are referenced in the codebase but NOT defined in any \`en.ts\` locale file.\n\n`;

  if (sortedEntries.length === 0) {
    report += `✅ No missing keys found! All translation references have matching locale definitions.\n`;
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

  // Group by top-level namespace
  const byNamespace = new Map<string, number>();
  for (const entry of sortedEntries) {
    const ns = entry.fullKey.split(".")[0];
    byNamespace.set(ns, (byNamespace.get(ns) || 0) + 1);
  }

  report += `| Namespace | Missing Keys |\n`;
  report += `|-----------|-------------|\n`;
  for (const [ns, count] of [...byNamespace.entries()].sort()) {
    report += `| \`${ns}\` | ${count} |\n`;
  }

  return report;
}

// =============================================================================
// MAIN
// =============================================================================

async function main() {
  console.log("🔍 Loading English locale definitions...");
  const definedKeys = await loadAllEnglishKeys();
  console.log(`   Found ${definedKeys.size} defined keys.\n`);

  console.log("📂 Scanning codebase for translation usages...");
  const files = collectFiles(SCAN_DIRS);
  console.log(`   Found ${files.length} source files to scan.\n`);

  const allUsages: TranslationUsage[] = [];
  for (const file of files) {
    const content = fs.readFileSync(file, "utf-8");
    const usages = extractUsagesFromFile(file, content);
    allUsages.push(...usages);
  }
  console.log(`   Found ${allUsages.length} translation references.\n`);

  console.log("📝 Generating report...");
  const report = generateReport(allUsages, definedKeys);

  // Ensure report directory exists
  if (!fs.existsSync(REPORT_DIR)) {
    fs.mkdirSync(REPORT_DIR, { recursive: true });
  }

  fs.writeFileSync(REPORT_FILE, report, "utf-8");
  console.log(`✅ Report saved to: ${REPORT_FILE}\n`);
}

main().catch(console.error);
