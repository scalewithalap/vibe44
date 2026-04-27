/**
 * =============================================================================
 * STATE CHECKPOINT TESTS
 * =============================================================================
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import {
  saveCheckpoint,
  loadCheckpoint,
  clearCheckpoint,
  hasCheckpoint,
} from "../state.js";

describe("state checkpoint", () => {
  let stateDir: string;

  beforeEach(() => {
    stateDir = mkdtempSync(join(tmpdir(), "setup-wizard-state-"));
    process.env.SETUP_WIZARD_STATE_DIR = stateDir;
  });

  afterEach(() => {
    clearCheckpoint();
    delete process.env.SETUP_WIZARD_STATE_DIR;
    rmSync(stateDir, { recursive: true, force: true });
  });

  it("saveCheckpoint creates a file that loadCheckpoint can read", () => {
    saveCheckpoint("/test/project", 1, {
      projectName: "test-app",
      displayName: "Test App",
    });

    expect(hasCheckpoint()).toBe(true);

    const checkpoint = loadCheckpoint();
    expect(checkpoint).not.toBeNull();
    expect(checkpoint?.version).toBe(2);
    expect(checkpoint?.projectDir).toBe("/test/project");
    expect(checkpoint?.completedGroups).toBe(1);
    expect(checkpoint?.phase).toBe("infrastructure");
    expect(checkpoint?.partialAnswers.projectName).toBe("test-app");
  });

  it("strips apiKeys from checkpoint for security", () => {
    saveCheckpoint("/test/project", 2, {
      projectName: "test-app",
      apiKeys: {
        STRIPE_SECRET_KEY: "sk_live_real_secret",
        GEMINI_API_KEY: "AIzaSy_real_key",
      },
    });

    const checkpoint = loadCheckpoint();
    expect(checkpoint?.partialAnswers.apiKeys).toBeUndefined();
  });

  it("clearCheckpoint removes the file", () => {
    saveCheckpoint("/test/project", 1, { projectName: "test" });
    expect(hasCheckpoint("/test/project")).toBe(true);

    clearCheckpoint("/test/project");
    expect(hasCheckpoint("/test/project")).toBe(false);
  });

  it("loadCheckpoint returns null when no file exists", () => {
    clearCheckpoint();
    expect(loadCheckpoint()).toBeNull();
  });

  it("hasCheckpoint returns false when no file exists", () => {
    clearCheckpoint();
    expect(hasCheckpoint()).toBe(false);
  });

  it("saveCheckpoint updates existing checkpoint", () => {
    saveCheckpoint("/test/project", 1, { projectName: "first" });
    saveCheckpoint("/test/project", 2, {
      projectName: "first",
      paymentProvider: "stripe",
    });

    const checkpoint = loadCheckpoint();
    expect(checkpoint?.completedGroups).toBe(2);
    expect(checkpoint?.partialAnswers.paymentProvider).toBe("stripe");
  });

  it("does not resume another project's checkpoint", () => {
    saveCheckpoint("/test/project-a", 1, { projectName: "first" });

    expect(loadCheckpoint("/test/project-b")).toBeNull();
    expect(hasCheckpoint("/test/project-b")).toBe(false);
  });
});
