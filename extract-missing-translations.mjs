import { Project, SyntaxKind } from "ts-morph";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LOCALES_DIR = path.join(__dirname, "locales", "frontend");

const project = new Project({
  tsConfigFilePath: "tsconfig.json",
  skipAddingFilesFromTsConfig: true,
});

// We only need to check the exact `frontend/*` folders that contain en.ts, es.ts, and fr.ts
// Add all locales files
project.addSourceFilesAtPaths(`${LOCALES_DIR}/**/*.ts`);

// 1) Helper: recursively extract key paths -> value strings from an AST ObjectLiteralExpression
function extractLocaleKeys(objExpr, prefix = "") {
  const map = new Map();
  if (!objExpr) return map;

  const properties = objExpr.getProperties();
  for (const prop of properties) {
    if (prop.isKind(SyntaxKind.PropertyAssignment)) {
      const nameNode = prop.getNameNode();
      if (!nameNode) continue;

      let key = "";
      if (nameNode.isKind(SyntaxKind.Identifier)) {
        key = nameNode.getText();
      } else if (nameNode.isKind(SyntaxKind.StringLiteral)) {
        key = nameNode.getLiteralValue();
      }

      if (!key) continue;

      const fullKey = prefix ? `${prefix}.${key}` : key;
      const initializer = prop.getInitializer();

      if (!initializer) continue;

      if (initializer.isKind(SyntaxKind.ObjectLiteralExpression)) {
        // Recursive extraction for nested objects
        const childMap = extractLocaleKeys(initializer, fullKey);
        for (const [k, v] of childMap.entries()) {
          map.set(k, v);
        }
      } else if (
        initializer.isKind(SyntaxKind.StringLiteral) ||
        initializer.isKind(SyntaxKind.NoSubstitutionTemplateLiteral)
      ) {
        // We found a string value
        map.set(fullKey, initializer.getLiteralText());
      }
    }
  }

  return map;
}

// 2) Parse a locale file and return its flat key->value map
function parseLocaleFile(filePath) {
  const sourceFile = project.getSourceFile(filePath);
  if (!sourceFile) return new Map();

  // Find the primary exported object (usually `const messages = { ... }`)
  const messagesDecl = sourceFile.getVariableDeclaration("messages");
  if (!messagesDecl) return new Map();

  const initializer = messagesDecl.getInitializerIfKind(SyntaxKind.AsExpression)
    ? messagesDecl
        .getInitializerIfKind(SyntaxKind.AsExpression)
        .getExpressionIfKind(SyntaxKind.ObjectLiteralExpression)
    : messagesDecl.getInitializerIfKind(SyntaxKind.ObjectLiteralExpression);

  if (!initializer) return new Map();

  return extractLocaleKeys(initializer);
}

// 3) Process a single domain directory (e.g., locales/frontend/admin)
function processDomainDir(domainDir) {
  const enPath = path.join(domainDir, "en.ts");
  const esPath = path.join(domainDir, "es.ts");
  const frPath = path.join(domainDir, "fr.ts");

  if (!fs.existsSync(enPath)) return { esPending: {}, frPending: {} };

  console.log(`Processing domain: ${path.basename(domainDir)}`);

  const enMap = parseLocaleFile(enPath);
  const esMap = fs.existsSync(esPath) ? parseLocaleFile(esPath) : new Map();
  const frMap = fs.existsSync(frPath) ? parseLocaleFile(frPath) : new Map();

  const esPending = {};
  const frPending = {};

  // For every key in EN, check if it's missing in ES and FR
  for (const [enKey, enValue] of enMap.entries()) {
    // Determine the full AST path string, we can track it as `{domain}.{key}`
    const domainName = path.basename(domainDir);
    const namespacedKey = `${domainName}::${enKey}`;

    if (!esMap.has(enKey)) {
      esPending[namespacedKey] = enValue;
    }

    if (!frMap.has(enKey)) {
      frPending[namespacedKey] = enValue;
    }
  }

  return { esPending, frPending };
}

// 4) Execute Extraction
function run() {
  const pendingEs = {};
  const pendingFr = {};
  let totalEsKeys = 0;
  let totalFrKeys = 0;

  console.log("=== EXTRACTING MISSING TRANSLATIONS (ES/FR) ===");

  const domainDirs = fs
    .readdirSync(LOCALES_DIR, { withFileTypes: true })
    .filter((dirent) => dirent.isDirectory())
    .map((dirent) => path.join(LOCALES_DIR, dirent.name));

  for (const domainDir of domainDirs) {
    const { esPending, frPending } = processDomainDir(domainDir);

    // Assign to masters
    Object.assign(pendingEs, esPending);
    Object.assign(pendingFr, frPending);

    totalEsKeys += Object.keys(esPending).length;
    totalFrKeys += Object.keys(frPending).length;
  }

  // Write to JSON
  fs.writeFileSync(
    path.join(__dirname, "pending-es.json"),
    JSON.stringify(pendingEs, null, 2),
    "utf-8",
  );
  fs.writeFileSync(
    path.join(__dirname, "pending-fr.json"),
    JSON.stringify(pendingFr, null, 2),
    "utf-8",
  );

  console.log(`\n✅ Extraction Complete!`);
  console.log(
    `Generated pending-es.json with ${totalEsKeys} keys to translate.`,
  );
  console.log(
    `Generated pending-fr.json with ${totalFrKeys} keys to translate.`,
  );
}

run();
