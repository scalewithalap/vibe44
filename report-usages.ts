import fs from "fs";
import path from "path";

const mapping = JSON.parse(fs.readFileSync("consolidation-map.json", "utf8"));

const CODE_DIRS = [
  path.join(process.cwd(), "app"),
  path.join(process.cwd(), "components"),
  path.join(process.cwd(), "lib"),
];

function getAllFiles(dirPath: string, arrayOfFiles: string[] = []) {
  if (!fs.existsSync(dirPath)) return arrayOfFiles;
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else if (fullPath.endsWith(".tsx") || fullPath.endsWith(".ts")) {
      arrayOfFiles.push(fullPath);
    }
  });

  return arrayOfFiles;
}

const allCodeFiles = CODE_DIRS.flatMap((dir) => getAllFiles(dir));

const results: Record<string, string[]> = {};

allCodeFiles.forEach((file) => {
  const content = fs.readFileSync(file, "utf8");
  Object.values(mapping).forEach((m: any) => {
    m.oldKeys.forEach((oldKey: string) => {
      const parts = oldKey.split(".");
      // It might be used as `t("detail.unknown")` if `useTranslations("Support.tickets")`
      for (let i = 0; i < parts.length; i++) {
        const sub = parts.slice(i).join(".");
        if (
          content.includes(`"${sub}"`) ||
          content.includes(`'${sub}'`) ||
          content.includes(`\`${sub}\``)
        ) {
          if (!results[oldKey]) results[oldKey] = [];
          results[oldKey].push(file);
        }
      }
    });
  });
});

fs.writeFileSync("usage-report.json", JSON.stringify(results, null, 2));
console.log(
  `Found usages across ${Object.values(results).flat().length} files.`,
);
