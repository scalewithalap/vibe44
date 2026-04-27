import { randomUUID } from "node:crypto";
import type { SetupAnswers, SideEffect, StepResult, WizardPhase } from "./types.js";

/**
 * Canonical setup phase order. This module is pure state logic: no prompts, no
 * files, and no child processes, which keeps checkpoint behavior testable.
 */
export const WIZARD_PHASES = [
  "preflight",
  "identity",
  "infrastructure",
  "secrets",
  "validate",
  "plan",
  "write-env",
  "install",
  "supabase-link",
  "db-dry-run",
  "db-push",
  "verify",
  "summary",
] as const satisfies readonly WizardPhase[];

export interface WizardRunState {
  version: 2;
  runId: string;
  projectDir: string;
  phase: WizardPhase;
  completedPhases: WizardPhase[];
  completedGroups: number;
  partialAnswers: Partial<SetupAnswers>;
  sideEffects: SideEffect[];
  failures: StepResult[];
  createdAt: string;
  updatedAt: string;
}

/** Create a fresh resumable run record for the current project checkout. */
export function createInitialRunState(projectDir: string): WizardRunState {
  const now = new Date().toISOString();

  return {
    version: 2,
    runId: randomUUID(),
    projectDir,
    phase: "preflight",
    completedPhases: [],
    completedGroups: 0,
    partialAnswers: {},
    sideEffects: [],
    failures: [],
    createdAt: now,
    updatedAt: now,
  };
}

/** Return the next declared phase, or null when the phase is terminal. */
export function getNextPhase(phase: WizardPhase): WizardPhase | null {
  const index = WIZARD_PHASES.indexOf(phase);
  if (index === -1 || index === WIZARD_PHASES.length - 1) return null;
  return WIZARD_PHASES[index + 1];
}

/** Retryability is explicit and only applies to failed/degraded results. */
export function isRetryableResult(result: StepResult): boolean {
  return (
    result.retryable === true &&
    (result.status === "failed" || result.status === "degraded")
  );
}

/**
 * Apply one step result immutably. Successful phases advance; failed phases
 * remain current and replace stale failures for the same phase.
 */
export function recordStepResult(
  state: WizardRunState,
  result: StepResult,
): WizardRunState {
  const completed = new Set(state.completedPhases);
  const failures = state.failures.filter((failure) => failure.phase !== result.phase);

  if (result.status === "success" || result.status === "skipped") {
    completed.add(result.phase);
  } else if (result.status === "failed" || result.status === "degraded") {
    completed.delete(result.phase);
    failures.push(result);
  }

  return {
    ...state,
    phase:
      result.status === "success" || result.status === "skipped"
        ? getNextPhase(result.phase) ?? result.phase
        : result.phase,
    completedPhases: [...completed],
    failures,
    updatedAt: new Date().toISOString(),
  };
}
