/**
 * =============================================================================
 * WIZARD STATE CHECKPOINT
 * =============================================================================
 *
 * Serializes partial wizard progress to ~/.vibe44/state.json so users
 * can resume after a crash or interruption with --resume.
 *
 * API keys are NEVER persisted — only provider selections and project
 * identity are saved. API keys must always be re-entered.
 *
 * =============================================================================
 */

import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  unlinkSync,
} from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import type { SetupAnswers } from "./types.js";

// =============================================================================
// PATHS
// =============================================================================

const STATE_DIR = join(homedir(), ".vibe44");
const STATE_FILE = join(STATE_DIR, "state.json");

// =============================================================================
// TYPES
// =============================================================================

export interface WizardCheckpoint {
  version: 1;
  timestamp: string;
  projectDir: string;
  completedGroups: number;
  /** Partial answers — apiKeys are stripped for security */
  partialAnswers: Partial<SetupAnswers>;
}

// =============================================================================
// PUBLIC API
// =============================================================================

/**
 * Save a checkpoint after a prompt group completes.
 * API keys are stripped — users must re-enter them on resume.
 */
export function saveCheckpoint(
  projectDir: string,
  completedGroups: number,
  partialAnswers: Partial<SetupAnswers>,
): void {
  mkdirSync(STATE_DIR, { recursive: true });

  // Strip API keys for security — never persist secrets to disk
  const safeAnswers: Partial<SetupAnswers> = { ...partialAnswers };
  delete safeAnswers.apiKeys;

  const checkpoint: WizardCheckpoint = {
    version: 1,
    timestamp: new Date().toISOString(),
    projectDir,
    completedGroups,
    partialAnswers: safeAnswers,
  };

  writeFileSync(STATE_FILE, JSON.stringify(checkpoint, null, 2), "utf-8");
}

/**
 * Load a previously saved checkpoint, or null if none exists.
 */
export function loadCheckpoint(): WizardCheckpoint | null {
  if (!existsSync(STATE_FILE)) return null;

  try {
    const raw = readFileSync(STATE_FILE, "utf-8");
    const checkpoint = JSON.parse(raw) as WizardCheckpoint;

    // Only accept version 1 checkpoints
    if (checkpoint.version !== 1) return null;

    return checkpoint;
  } catch {
    return null;
  }
}

/**
 * Remove the checkpoint file after successful completion.
 */
export function clearCheckpoint(): void {
  if (existsSync(STATE_FILE)) {
    unlinkSync(STATE_FILE);
  }
}

/**
 * Check if a checkpoint exists without loading it.
 */
export function hasCheckpoint(): boolean {
  return existsSync(STATE_FILE);
}
