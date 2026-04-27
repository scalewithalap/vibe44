import { describe, expect, it } from "vitest";
import {
  WIZARD_PHASES,
  createInitialRunState,
  getNextPhase,
  isRetryableResult,
  recordStepResult,
} from "../state-machine.js";

// Locks the pure phase transition contract used by resumable checkpoint state.
describe("wizard state machine", () => {
  it("defines the setup flow in executable order", () => {
    expect(WIZARD_PHASES).toEqual([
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
    ]);
  });

  it("advances through phases without skipping boundaries", () => {
    expect(getNextPhase("preflight")).toBe("identity");
    expect(getNextPhase("write-env")).toBe("install");
    expect(getNextPhase("summary")).toBeNull();
  });

  it("records successful phases and leaves failed phases resumable", () => {
    const state = createInitialRunState("C:/repo/app");
    const afterSuccess = recordStepResult(state, {
      phase: "preflight",
      status: "success",
      message: "ok",
    });
    const afterFailure = recordStepResult(afterSuccess, {
      phase: "install",
      status: "failed",
      message: "npm install failed",
      retryable: true,
    });

    expect(afterFailure.completedPhases).toContain("preflight");
    expect(afterFailure.completedPhases).not.toContain("install");
    expect(afterFailure.failures).toHaveLength(1);
    expect(afterFailure.phase).toBe("install");
  });

  it("only treats failed or degraded retryable results as retryable", () => {
    expect(
      isRetryableResult({
        phase: "install",
        status: "failed",
        message: "network",
        retryable: true,
      }),
    ).toBe(true);
    expect(
      isRetryableResult({
        phase: "write-env",
        status: "success",
        message: "written",
        retryable: true,
      }),
    ).toBe(false);
  });
});
