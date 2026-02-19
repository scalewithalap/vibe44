import { test } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

test("debug login page DOM", async ({ page }) => {
  await page.goto("/login");
  // Wait generously for hydration
  await page.waitForTimeout(10000);

  const results: string[] = [];

  // Find all inputs
  const inputs = await page.locator("input").evaluateAll((els) =>
    els.map((el) => ({
      id: el.id,
      name: el.getAttribute("name"),
      type: el.type,
      placeholder: el.placeholder,
      visible: el.offsetHeight > 0,
    })),
  );
  results.push("=== INPUTS ===");
  results.push(JSON.stringify(inputs, null, 2));

  // Find all labels
  const labels = await page.locator("label").evaluateAll((els) =>
    els.map((el) => ({
      htmlFor: el.htmlFor,
      textContent: el.textContent?.trim().slice(0, 50),
      visible: el.offsetHeight > 0,
    })),
  );
  results.push("=== LABELS ===");
  results.push(JSON.stringify(labels, null, 2));

  // Find all headings
  const headings = await page.locator("h1, h2, h3").evaluateAll((els) =>
    els.map((el) => ({
      tag: el.tagName,
      text: el.textContent?.trim().slice(0, 80),
      visible: el.offsetHeight > 0,
    })),
  );
  results.push("=== HEADINGS ===");
  results.push(JSON.stringify(headings, null, 2));

  // Check specific selectors
  const emailCount = await page.locator("#email").count();
  const passwordCount = await page.locator("#password").count();
  results.push(
    `=== SELECTOR COUNTS === #email: ${emailCount}, #password: ${passwordCount}`,
  );

  // Check form count
  const formCount = await page.locator("form").count();
  results.push(`=== FORM COUNT === ${formCount}`);

  // Get page URL
  results.push(`=== FINAL URL === ${page.url()}`);

  // Write to file
  const outputPath = path.join(process.cwd(), "debug-login-output.txt");
  fs.writeFileSync(outputPath, results.join("\n"), "utf8");
});
