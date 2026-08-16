/**
 * =============================================================================
 * FIND MISSING TRANSLATIONS (ES / FR vs EN)
 * =============================================================================
 *
 * Compares the key structures of all en.ts locale files against their
 * corresponding es.ts and fr.ts counterparts. Reports:
 * - Keys in EN but missing from ES or FR
 * - Keys in ES/FR but missing from EN (orphan keys)
 *
 * Outputs a report file at: scripts/reports/missing-translations.md
 *
 * Usage: npx tsx scripts/find-missing-translations.ts
 * =============================================================================
 */

import * as fs from "fs";
import * as path from "path";

// =============================================================================
// CONFIGURATION
// =============================================================================

const PROJECT_ROOT = path.resolve(__dirname, "..");
const LOCALE_DIR = path.join(PROJECT_ROOT, "locales", "frontend");
const REPORT_DIR = path.join(PROJECT_ROOT, "scripts", "reports");
const REPORT_FILE = path.join(REPORT_DIR, "missing-translations.md");

// =============================================================================
// TYPES
// =============================================================================

interface SubModuleReport {
  subModule: string;
  enKeyCount: number;
  missingInEs: string[];
  missingInFr: string[];
  orphanInEs: string[];
  orphanInFr: string[];
}

// =============================================================================
// KEY LOADING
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

async function loadLocaleKeys(filePath: string): Promise<string[]> {
  if (!fs.existsSync(filePath)) {
    return [];
  }

  try {
    // eslint-disable-next-line @next/next/no-assign-module-variable
    const module = await import(`file://${toPosixPath(filePath)}`);
    const messages = module.default;
    if (messages && typeof messages === "object") {
      return flattenKeys(messages as Record<string, unknown>);
    }
  } catch (err) {
    console.warn(`[warn] Failed to load: ${filePath}`, err);
  }

  return [];
}

// =============================================================================
// COMPARISON LOGIC
// =============================================================================

async function compareSubModule(subModule: string): Promise<SubModuleReport> {
  const enPath = path.join(LOCALE_DIR, subModule, "en.ts");
  const esPath = path.join(LOCALE_DIR, subModule, "es.ts");
  const frPath = path.join(LOCALE_DIR, subModule, "fr.ts");

  const enKeys = new Set(await loadLocaleKeys(enPath));
  const esKeys = new Set(await loadLocaleKeys(esPath));
  const frKeys = new Set(await loadLocaleKeys(frPath));

  const missingInEs = [...enKeys].filter((k) => !esKeys.has(k)).sort();
  const missingInFr = [...enKeys].filter((k) => !frKeys.has(k)).sort();
  const orphanInEs = [...esKeys].filter((k) => !enKeys.has(k)).sort();
  const orphanInFr = [...frKeys].filter((k) => !enKeys.has(k)).sort();

  return {
    subModule,
    enKeyCount: enKeys.size,
    missingInEs,
    missingInFr,
    orphanInEs,
    orphanInFr,
  };
}

// =============================================================================
// REPORT GENERATION
// =============================================================================

function generateReport(reports: SubModuleReport[]): string {
  const timestamp = new Date().toISOString();
  const totalMissingEs = reports.reduce(
    (sum, r) => sum + r.missingInEs.length,
    0,
  );
  const totalMissingFr = reports.reduce(
    (sum, r) => sum + r.missingInFr.length,
    0,
  );
  const totalOrphanEs = reports.reduce(
    (sum, r) => sum + r.orphanInEs.length,
    0,
  );
  const totalOrphanFr = reports.reduce(
    (sum, r) => sum + r.orphanInFr.length,
    0,
  );
  const totalEnKeys = reports.reduce((sum, r) => sum + r.enKeyCount, 0);

  let md = `# Missing Translations Report\n\n`;
  md += `> Generated: ${timestamp}\n\n`;
  md += `## Summary\n\n`;
  md += `| Metric | Count |\n`;
  md += `|--------|-------|\n`;
  md += `| Total EN keys | ${totalEnKeys} |\n`;
  md += `| Missing in ES | ${totalMissingEs} |\n`;
  md += `| Missing in FR | ${totalMissingFr} |\n`;
  md += `| Orphan in ES (not in EN) | ${totalOrphanEs} |\n`;
  md += `| Orphan in FR (not in EN) | ${totalOrphanFr} |\n\n`;

  if (
    totalMissingEs === 0 &&
    totalMissingFr === 0 &&
    totalOrphanEs === 0 &&
    totalOrphanFr === 0
  ) {
    md += `[ok] Perfect parity. All locales have identical key structures.\n`;
    return md;
  }

  md += `## Sub-Module Overview\n\n`;
  md += `| Sub-Module | EN Keys | Missing ES | Missing FR | Orphan ES | Orphan FR |\n`;
  md += `|-----------|---------|------------|------------|-----------|----------|\n`;

  for (const r of reports) {
    const hasIssues =
      r.missingInEs.length > 0 ||
      r.missingInFr.length > 0 ||
      r.orphanInEs.length > 0 ||
      r.orphanInFr.length > 0;
    const indicator = hasIssues ? "[warn]" : "[ok]";
    md += `| ${indicator} \`${r.subModule}\` | ${r.enKeyCount} | ${r.missingInEs.length} | ${r.missingInFr.length} | ${r.orphanInEs.length} | ${r.orphanInFr.length} |\n`;
  }

  md += `\n---\n\n`;
  md += `## Detailed Breakdown\n\n`;

  for (const r of reports) {
    const hasIssues =
      r.missingInEs.length > 0 ||
      r.missingInFr.length > 0 ||
      r.orphanInEs.length > 0 ||
      r.orphanInFr.length > 0;

    if (!hasIssues) continue;

    md += `### \`${r.subModule}/\`\n\n`;

    if (r.missingInEs.length > 0) {
      md += `**Missing in ES (${r.missingInEs.length}):**\n\n`;
      for (const key of r.missingInEs) {
        md += `- \`${key}\`\n`;
      }
      md += `\n`;
    }

    if (r.missingInFr.length > 0) {
      md += `**Missing in FR (${r.missingInFr.length}):**\n\n`;
      for (const key of r.missingInFr) {
        md += `- \`${key}\`\n`;
      }
      md += `\n`;
    }

    if (r.orphanInEs.length > 0) {
      md += `**Orphan keys in ES (not in EN) (${r.orphanInEs.length}):**\n\n`;
      for (const key of r.orphanInEs) {
        md += `- \`${key}\`\n`;
      }
      md += `\n`;
    }

    if (r.orphanInFr.length > 0) {
      md += `**Orphan keys in FR (not in EN) (${r.orphanInFr.length}):**\n\n`;
      for (const key of r.orphanInFr) {
        md += `- \`${key}\`\n`;
      }
      md += `\n`;
    }

    md += `---\n\n`;
  }

  return md;
}

// =============================================================================
// MAIN
// =============================================================================

async function main(): Promise<void> {
  console.log("[scan] Comparing locale files across sub-modules...\n");

  const reports: SubModuleReport[] = [];

  for (const subModule of discoverLocaleModules()) {
    process.stdout.write(`   [file] ${subModule.padEnd(16)} `);
    const report = await compareSubModule(subModule);
    reports.push(report);

    const issues =
      report.missingInEs.length +
      report.missingInFr.length +
      report.orphanInEs.length +
      report.orphanInFr.length;

    console.log(issues > 0 ? `[warn] ${issues} issue(s)` : "[ok]");
  }

  console.log("\n[report] Generating report...");
  const report = generateReport(reports);

  if (!fs.existsSync(REPORT_DIR)) {
    fs.mkdirSync(REPORT_DIR, { recursive: true });
  }

  fs.writeFileSync(REPORT_FILE, report, "utf-8");
  console.log(`[ok] Report saved to: ${REPORT_FILE}\n`);
}

main().catch((err: unknown) => {
  console.error("[fail] Missing translation scan failed.", err);
  process.exit(1);
});
