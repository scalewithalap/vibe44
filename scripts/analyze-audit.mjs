import fs from "fs";
import path from "path";

const ROOT_DIR = process.cwd();
const RESULT_PATH = path.join(ROOT_DIR, "audit-i18n-results.json");

if (!fs.existsSync(RESULT_PATH)) {
  console.error("No audit results found.");
  process.exit(1);
}

const report = JSON.parse(fs.readFileSync(RESULT_PATH, "utf-8"));
const summary = {};
const filesByCount = [];

for (const [filePath, issues] of Object.entries(report)) {
  // Categorize by directory
  const dir = path.dirname(filePath).replace(/\\/g, "/");
  const topDir = dir.split("/")[0];

  if (!summary[dir]) summary[dir] = 0;
  summary[dir] += issues.length;

  filesByCount.push({ filePath, count: issues.length });
}

filesByCount.sort((a, b) => b.count - a.count);

console.log("--- Summary by Directory ---");
const sortedDirs = Object.entries(summary).sort((a, b) => b[1] - a[1]);
for (const [dir, count] of sortedDirs.slice(0, 20)) {
  console.log(`${dir}: ${count}`);
}

console.log("\n--- Top 20 Files with Issues ---");
for (const file of filesByCount.slice(0, 20)) {
  console.log(`${file.filePath}: ${file.count}`);
}

console.log('\n--- Sample of "Text" Findings (Likely true positives) ---');
// Filter for text causing issues
let samples = 0;
for (const [filePath, issues] of Object.entries(report)) {
  for (const issue of issues) {
    if (issue.text.length > 20 && issue.text.includes(" ")) {
      console.log(
        `[${filePath}:${issue.line}] ${issue.text.substring(0, 60)}...`,
      );
      samples++;
      if (samples > 20) break;
    }
  }
  if (samples > 20) break;
}
