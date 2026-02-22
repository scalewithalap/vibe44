/**
 * =============================================================================
 * FIND MISSING TRANSLATION KEYS
 * =============================================================================
 *
 * Scans the codebase for translation key usages (useTranslations / getTranslations)
 * and cross-references them against the defined EN locale keys.
 *
 * Uses TypeScript AST for BOTH locale parsing AND source file scanning —
 * no regex heuristics for function call detection.
 *
 * Usage: node find-missing-keys.mjs
 * Output: missing.txt (one key per line, sorted)
 *
 * @module find-missing-keys
 * =============================================================================
 */

import fs from "fs";
import path from "path";
import ts from "typescript";

// =============================================================================
// CONFIGURATION
// =============================================================================

const ROOT = process.cwd();
const LOCALE_DIR = path.join(ROOT, "locales", "frontend");
const SCAN_DIRS = ["app", "components", "lib"].map((d) => path.join(ROOT, d));
const SKIP_DIRS = new Set([
  "node_modules",
  ".next",
  ".git",
  "dist",
  "__tests__",
  "__mocks__",
]);

// =============================================================================
// 1. FILE DISCOVERY
// =============================================================================

/** Recursively walk a directory, returning files matching a filter function. */
function walkDir(dir, filter) {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) {
        results.push(...walkDir(fullPath, filter));
      }
    } else if (filter(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

// =============================================================================
// 2. LOCALE KEY EXTRACTION (AST-based)
// =============================================================================

/**
 * Parse a TypeScript locale file and extract all leaf-level string keys.
 * Returns an array of dot-separated key paths, e.g. ["Common.nav.home", "Auth.login"].
 */
function extractKeysFromLocaleFile(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const sourceFile = ts.createSourceFile(
    path.basename(filePath),
    content,
    ts.ScriptTarget.Latest,
    true,
  );

  const keys = [];
  const pathStack = [];

  function visitNode(node) {
    if (ts.isPropertyAssignment(node)) {
      const keyName = ts.isIdentifier(node.name)
        ? node.name.text
        : ts.isStringLiteral(node.name)
          ? node.name.text
          : ts.isNumericLiteral(node.name)
            ? node.name.text
            : null;

      if (keyName === null) return;

      pathStack.push(keyName);

      if (
        ts.isStringLiteral(node.initializer) ||
        ts.isNoSubstitutionTemplateLiteral(node.initializer)
      ) {
        // Leaf string value — record the key path
        keys.push(pathStack.join("."));
      } else if (ts.isObjectLiteralExpression(node.initializer)) {
        // Nested object — recurse into its properties only
        for (const prop of node.initializer.properties) {
          visitNode(prop);
        }
      }
      // Skip arrays, functions, template expressions, etc.

      pathStack.pop();
      return; // Don't recurse further — we handled children manually
    }

    // For top-level nodes (SourceFile, VariableStatement, ExportAssignment, etc.)
    ts.forEachChild(node, visitNode);
  }

  visitNode(sourceFile);
  return keys;
}

/**
 * Load all defined EN locale keys across all en.ts files.
 * Returns a Set of all leaf key paths.
 */
function loadAllLocaleKeys() {
  const allKeys = new Set();
  const localeFiles = walkDir(LOCALE_DIR, (name) => name === "en.ts");

  // Skip the aggregate en.ts (it just re-exports)
  const moduleFiles = localeFiles.filter(
    (f) => path.basename(path.dirname(f)) !== "frontend",
  );

  for (const file of moduleFiles) {
    for (const key of extractKeysFromLocaleFile(file)) {
      allKeys.add(key);
    }
  }

  return allKeys;
}

// =============================================================================
// 3. SOURCE FILE SCANNING (AST-based)
// =============================================================================

/**
 * Scan a source file for translation key usages.
 *
 * Strategy:
 * 1. Find all `useTranslations("Namespace")` / `getTranslations("Namespace")` calls
 *    and record the variable alias → namespace mapping.
 * 2. Find all calls to those aliases: `t("key")`, `t.rich("key")`, etc.
 * 3. Construct full keys as `Namespace.key` and check against known keys.
 *
 * Returns an array of { fullKey, file, line } for missing keys.
 */
function scanSourceFile(filePath, definedKeys) {
  const content = fs.readFileSync(filePath, "utf8");
  const sourceFile = ts.createSourceFile(
    path.basename(filePath),
    content,
    ts.ScriptTarget.Latest,
    true,
  );

  // Step 1: Build alias → namespace map
  const aliasMap = new Map(); // variableName → namespace string

  function findTranslationBindings(node) {
    // Pattern: const t = useTranslations("Ns") or const t = await getTranslations("Ns")
    if (ts.isVariableDeclaration(node) && node.initializer) {
      let callExpr = node.initializer;

      // Unwrap `await` expressions
      if (ts.isAwaitExpression(callExpr)) {
        callExpr = callExpr.expression;
      }

      if (ts.isCallExpression(callExpr)) {
        const fnName = callExpr.expression.getText(sourceFile);
        if (fnName === "useTranslations" || fnName === "getTranslations") {
          const varName = node.name.getText(sourceFile);
          const args = callExpr.arguments;
          if (args.length > 0 && ts.isStringLiteral(args[0])) {
            aliasMap.set(varName, args[0].text);
          } else {
            // No namespace arg — root-level translations
            aliasMap.set(varName, "");
          }
        }
      }
    }
    ts.forEachChild(node, findTranslationBindings);
  }

  findTranslationBindings(sourceFile);

  // If no translation bindings found, skip this file entirely
  if (aliasMap.size === 0) return [];

  // Step 2: Find all t("key"), t.rich("key"), t.markup("key"), t.raw("key") calls
  const missing = [];
  const SUB_METHODS = new Set(["rich", "markup", "raw", "has"]);

  function findTranslationCalls(node) {
    if (ts.isCallExpression(node)) {
      let callerName = null;
      const expr = node.expression;

      if (ts.isIdentifier(expr)) {
        // Direct call: t("key")
        callerName = expr.text;
      } else if (ts.isPropertyAccessExpression(expr)) {
        // Method call: t.rich("key"), t.markup("key")
        if (
          ts.isIdentifier(expr.expression) &&
          SUB_METHODS.has(expr.name.text)
        ) {
          callerName = expr.expression.text;
        }
      }

      if (callerName && aliasMap.has(callerName)) {
        const namespace = aliasMap.get(callerName);
        const args = node.arguments;

        if (args.length > 0 && ts.isStringLiteral(args[0])) {
          const subKey = args[0].text;

          // Skip dynamic/interpolated keys
          if (subKey.includes("${") || subKey.length === 0) {
            // fall through to recurse children
          } else {
            const fullKey = namespace ? `${namespace}.${subKey}` : subKey;

            if (!definedKeys.has(fullKey)) {
              // Get the line number for reporting
              const { line } = sourceFile.getLineAndCharacterOfPosition(
                node.getStart(sourceFile),
              );
              missing.push({
                fullKey,
                file: path.relative(ROOT, filePath),
                line: line + 1,
              });
            }
          }
        }
      }
    }

    ts.forEachChild(node, findTranslationCalls);
  }

  findTranslationCalls(sourceFile);
  return missing;
}

// =============================================================================
// 4. MAIN EXECUTION
// =============================================================================

console.log("=== MISSING TRANSLATION KEYS ===\n");

// Load all defined locale keys
const definedKeys = loadAllLocaleKeys();
console.log(`Loaded ${definedKeys.size} defined keys from EN locale files.\n`);

// Scan all source files
const sourceFiles = SCAN_DIRS.flatMap((dir) =>
  walkDir(dir, (name) => name.endsWith(".ts") || name.endsWith(".tsx")),
);

console.log(`Scanning ${sourceFiles.length} source files...\n`);

const allMissing = [];
for (const file of sourceFiles) {
  const fileMissing = scanSourceFile(file, definedKeys);
  allMissing.push(...fileMissing);
}

// Deduplicate by fullKey (keep first occurrence for location reporting)
const seen = new Map();
for (const entry of allMissing) {
  if (!seen.has(entry.fullKey)) {
    seen.set(entry.fullKey, entry);
  }
}

const uniqueMissing = Array.from(seen.values()).sort((a, b) =>
  a.fullKey.localeCompare(b.fullKey),
);

// Output results
if (uniqueMissing.length === 0) {
  console.log("✅ No missing keys found! All translation keys are defined.");
  fs.writeFileSync("missing.txt", "", "utf8");
} else {
  console.log(`Found ${uniqueMissing.length} missing keys:\n`);

  // Group by namespace prefix for readability
  let currentPrefix = "";
  const lines = [];
  for (const { fullKey, file, line } of uniqueMissing) {
    const prefix = fullKey.split(".")[0];
    if (prefix !== currentPrefix) {
      if (currentPrefix) lines.push("");
      currentPrefix = prefix;
    }
    lines.push(`  ${fullKey}`);
    lines.push(`    → ${file}:${line}`);
  }

  console.log(lines.join("\n"));

  // Write flat key list for programmatic use
  const flatList = uniqueMissing.map((e) => e.fullKey).join("\n");
  fs.writeFileSync("missing.txt", flatList, "utf8");
  console.log(`\nSaved ${uniqueMissing.length} missing keys to missing.txt.`);
}
