/* eslint-disable @typescript-eslint/no-unused-vars */
import fs from "fs";
import path from "path";

const ROOT_DIR = "c:\\Users\\alapp\\Desktop\\agentnative-dev";
const TARGET_DIRS = ["app", "components", "hooks", "lib"]; // Focus on frontend relevant dirs
const IGNORE_PATTERNS = ["node_modules", ".next", "dist", "build", ".git"];

function walkDir(dir: string, fileList: string[] = []) {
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
      if (file.endsWith(".ts") || file.endsWith(".tsx")) {
        fileList.push(filePath);
      }
    }
  }
  return fileList;
}

function hasFileHeader(content: string): boolean {
  // Check if file starts with /** (ignoring whitespace)
  return content.trimStart().startsWith("/**");
}

function hasRefToL3Docs(content: string): boolean {
  // Basic heuristic: checks if any exported function/const/class/interface/type is NOT preceded by '*/'
  const lines = content.split("\n");
  let hasExport = false;
  let missingComment = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    // Regex for exported declarations
    if (
      line.match(
        /^export (async )?(function|const|class|interface|type|enum|default)/,
      )
    ) {
      hasExport = true;
      // Scan backwards to find '*/' or simple comments
      let foundComment = false;
      for (let j = i - 1; j >= 0; j--) {
        const prevLine = lines[j].trim();
        if (prevLine === "") continue; // Skip empty lines
        if (prevLine.endsWith("*/")) {
          foundComment = true;
          break;
        }
        if (prevLine.startsWith("//")) {
          // Single line comments might precede, but policy says L3 should be /** ... */
          // We can potentially allow // for now as "has comment", but strictly it should be block.
          // The policy says L3 is /** ... */ TSDoc. So // is technically wrong for declarations.
          // But // === section separators are okay.
          // Let's count them as strict failure if it's export default function or similar.
        }
        // If code, break
        if (!prevLine.startsWith("//") && !prevLine.startsWith("*")) {
          break;
        }
      }
      if (!foundComment) {
        missingComment = true;
        break;
      }
    }
  }
  return missingComment;
}

const allFiles = TARGET_DIRS.map((d) => path.join(ROOT_DIR, d)).flatMap((d) =>
  walkDir(d),
);

const results = {
  missingHeader: [] as string[],
  missingL3: [] as string[],
  totalFiles: allFiles.length,
};

for (const file of allFiles) {
  try {
    const content = fs.readFileSync(file, "utf-8");
    if (!hasFileHeader(content)) {
      results.missingHeader.push(file);
    } else if (hasRefToL3Docs(content)) {
      // If header exists but L3 missing
      results.missingL3.push(file);
    }
  } catch (e) {
    console.error(`Error reading ${file}:`, e);
  }
}

fs.writeFileSync(
  path.join(ROOT_DIR, "audit_results.json"),
  JSON.stringify(results, null, 2),
);
console.log("Audit complete. Results written to audit_results.json");
