/**
 * =============================================================================
 * STATE CHECKPOINT TESTS
 * =============================================================================
 */

import { describe, it, expect, afterEach } from "vitest";
import {
  saveCheckpoint,
  loadCheckpoint,
  clearCheckpoint,
  hasCheckpoint,
} from "../state.js";

// The state module uses ~/.vibe44/state.json.
// These tests exercise the real path and clean up after themselves.

describe("state checkpoint", () => {

  afterEach(() => {
    clearCheckpoint();
  });

  it("saveCheckpoint creates a file that loadCheckpoint can read", () => {
    saveCheckpoint("/test/project", 1, {
      projectName: "test-app",
      displayName: "Test App",
    });

    expect(hasCheckpoint()).toBe(true);

    const checkpoint = loadCheckpoint();
    expect(checkpoint).not.toBeNull();
    expect(checkpoint?.version).toBe(1);
    expect(checkpoint?.projectDir).toBe("/test/project");
    expect(checkpoint?.completedGroups).toBe(1);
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
    expect(hasCheckpoint()).toBe(true);

    clearCheckpoint();
    expect(hasCheckpoint()).toBe(false);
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
});
