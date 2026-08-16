/**
 * =============================================================================
 * WIZARD STATE CHECKPOINT
 * =============================================================================
 *
 * Serializes partial wizard progress to a project-scoped checkpoint so users
 * can resume after a crash or interruption with --resume.
 *
 * API keys are NEVER persisted. Only provider selections and project identity
 * are saved; keys must always be re-entered on resume.
 *
 * =============================================================================
 */

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";
import type { SetupAnswers, SideEffect, StepResult, WizardPhase } from "./types.js";

const LEGACY_STATE_FILE = join(homedir(), ".vibe44", "state.json");

export interface WizardCheckpoint {
  version: 2;
  runId: string;
  timestamp: string;
  projectDir: string;
  phase: WizardPhase;
  completedGroups: number;
  completedPhases: WizardPhase[];
  sideEffects: SideEffect[];
  failures: StepResult[];
  /** Partial answers - apiKeys are stripped for security. */
  partialAnswers: Partial<SetupAnswers>;
}

export interface CheckpointOptions {
  phase?: WizardPhase;
  completedPhases?: WizardPhase[];
  sideEffects?: SideEffect[];
  failures?: StepResult[];
}

export function saveCheckpoint(
  projectDir: string,
  completedGroups: number,
  partialAnswers: Partial<SetupAnswers>,
  options: CheckpointOptions = {},
): void {
  const stateDir = getStateDir();
  mkdirSync(stateDir, { recursive: true });

  const safeAnswers: Partial<SetupAnswers> = { ...partialAnswers };
  delete safeAnswers.apiKeys;

  const checkpoint: WizardCheckpoint = {
    version: 2,
    runId: randomUUID(),
    timestamp: new Date().toISOString(),
    projectDir,
    phase: options.phase ?? phaseFromCompletedGroups(completedGroups),
    completedGroups,
    completedPhases:
      options.completedPhases ?? phasesFromCompletedGroups(completedGroups),
    sideEffects: options.sideEffects ?? [],
    failures: options.failures ?? [],
    partialAnswers: safeAnswers,
  };

  atomicWrite(getStateFile(projectDir), JSON.stringify(checkpoint, null, 2));
}

export function loadCheckpoint(projectDir?: string): WizardCheckpoint | null {
  if (projectDir) {
    return readCheckpoint(getStateFile(projectDir), projectDir);
  }

  const latest = loadMostRecentScopedCheckpoint();
  if (latest) return latest;

  return readCheckpoint(LEGACY_STATE_FILE);
}

export function clearCheckpoint(projectDir?: string): void {
  if (projectDir) {
    removeIfExists(getStateFile(projectDir));
    return;
  }

  removeIfExists(LEGACY_STATE_FILE);

  const stateDir = getStateDir();
  if (!existsSync(stateDir)) return;

  for (const file of readdirSync(stateDir)) {
    if (file.endsWith(".json")) {
      removeIfExists(join(stateDir, file));
    }
  }
}

export function hasCheckpoint(projectDir?: string): boolean {
  if (projectDir) return existsSync(getStateFile(projectDir));
  return loadCheckpoint() !== null;
}

function getStateDir(): string {
  return (
    process.env.SETUP_WIZARD_STATE_DIR ??
    join(homedir(), ".vibe44", "setup-wizard")
  );
}

function getStateFile(projectDir: string): string {
  return join(getStateDir(), `${hashProjectDir(projectDir)}.json`);
}

function hashProjectDir(projectDir: string): string {
  return createHash("sha256")
    .update(projectDir.trim().toLowerCase())
    .digest("hex")
    .slice(0, 24);
}

function atomicWrite(filePath: string, content: string): void {
  const tempPath = `${filePath}.${process.pid}.tmp`;
  writeFileSync(tempPath, content, "utf-8");
  renameSync(tempPath, filePath);
}

function readCheckpoint(
  filePath: string,
  expectedProjectDir?: string,
): WizardCheckpoint | null {
  if (!existsSync(filePath)) return null;

  try {
    const checkpoint = JSON.parse(readFileSync(filePath, "utf-8")) as WizardCheckpoint;

    if (checkpoint.version !== 2) return null;
    if (expectedProjectDir && checkpoint.projectDir !== expectedProjectDir) {
      return null;
    }

    return checkpoint;
  } catch {
    return null;
  }
}

function loadMostRecentScopedCheckpoint(): WizardCheckpoint | null {
  const stateDir = getStateDir();
  if (!existsSync(stateDir)) return null;

  const checkpoints = readdirSync(stateDir)
    .filter((file) => file.endsWith(".json"))
    .map((file) => readCheckpoint(join(stateDir, file)))
    .filter((checkpoint): checkpoint is WizardCheckpoint => checkpoint !== null)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  return checkpoints[0] ?? null;
}

function removeIfExists(path: string): void {
  if (existsSync(path)) {
    unlinkSync(path);
  }
}

function phaseFromCompletedGroups(completedGroups: number): WizardPhase {
  if (completedGroups >= 2) return "secrets";
  if (completedGroups === 1) return "infrastructure";
  return "identity";
}

function phasesFromCompletedGroups(completedGroups: number): WizardPhase[] {
  if (completedGroups >= 2) return ["identity", "infrastructure"];
  if (completedGroups === 1) return ["identity"];
  return [];
}
