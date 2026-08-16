/**
 * =============================================================================
 * .ENV FILE PARSER & MERGE ENGINE
 * =============================================================================
 *
 * Parses existing .env files into key-value maps and merges new content
 * with intelligent conflict resolution (preserve non-empty existing values,
 * append new keys, update empty keys).
 *
 * =============================================================================
 */

import { readFileSync } from "node:fs";

// =============================================================================
// TYPES
// =============================================================================

export interface MergeResult {
  content: string;
  added: string[];
  updated: string[];
  preserved: string[];
}

// =============================================================================
// PARSER
// =============================================================================

/**
 * Parse a .env string into a key-value record.
 * Handles comments, blank lines, and quoted values.
 */
export function parseEnvString(content: string): Record<string, string> {
  const entries: Record<string, string> = {};

  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;

    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();

    // Remove surrounding quotes
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    entries[key] = value;
  }

  return entries;
}

/**
 * Parse a .env file from disk into a key-value record.
 */
export function parseEnvFile(filePath: string): Record<string, string> {
  const raw = readFileSync(filePath, "utf-8");
  return parseEnvString(raw);
}

// =============================================================================
// MERGE ENGINE
// =============================================================================

/**
 * Merge new .env content into existing .env content.
 *
 * Strategy:
 *  - Keys only in new → appended at the end
 *  - Keys in both, existing is non-empty → preserved (keep existing value)
 *  - Keys in both, existing is empty, new is non-empty → updated
 *  - Keys only in existing → left untouched
 */
export function mergeEnvContent(
  existingContent: string,
  newContent: string,
): MergeResult {
  const existingEntries = parseEnvString(existingContent);
  const newEntries = parseEnvString(newContent);

  const added: string[] = [];
  const updated: string[] = [];
  const preserved: string[] = [];

  // Classify each new key
  for (const [key, newValue] of Object.entries(newEntries)) {
    if (!(key in existingEntries)) {
      added.push(key);
    } else if (existingEntries[key] && existingEntries[key] !== newValue) {
      // Existing has a non-empty value — preserve it
      preserved.push(key);
    } else if (!existingEntries[key] && newValue) {
      // Existing is empty, new has a value — update
      updated.push(key);
    }
  }

  // Start with the existing content as the base
  let result = existingContent;

  // Update empty keys with new values
  for (const key of updated) {
    const regex = new RegExp(`^(${escapeRegex(key)})=(.*)$`, "m");
    result = result.replace(regex, `$1="${newEntries[key]}"`);
  }

  // Append new keys
  if (added.length > 0) {
    result +=
      "\n\n# ─── Added by setup-wizard ──────────────────────────────────────\n";
    for (const key of added) {
      result += `${key}="${newEntries[key]}"\n`;
    }
  }

  return { content: result, added, updated, preserved };
}

// =============================================================================
// HELPERS
// =============================================================================

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
