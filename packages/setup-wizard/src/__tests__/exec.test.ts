/**
 * =============================================================================
 * ASYNC EXEC TESTS
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { formatElapsed, runCommand } from "../exec.js";

describe("formatElapsed", () => {
  it("formats milliseconds for short durations", () => {
    expect(formatElapsed(500)).toBe("500ms");
    expect(formatElapsed(999)).toBe("999ms");
  });

  it("formats seconds for medium durations", () => {
    expect(formatElapsed(1_000)).toBe("1.0s");
    expect(formatElapsed(5_500)).toBe("5.5s");
    expect(formatElapsed(59_000)).toBe("59.0s");
  });

  it("formats minutes for long durations", () => {
    expect(formatElapsed(60_000)).toBe("1m 0s");
    expect(formatElapsed(90_000)).toBe("1m 30s");
    expect(formatElapsed(300_000)).toBe("5m 0s");
  });
});

describe("runCommand", () => {
  it("runs a simple command and captures stdout", async () => {
    const result = await runCommand("node", ["-e", 'console.log("hello")'], {
      cwd: process.cwd(),
      timeout: 5_000,
    });

    expect(result.exitCode).toBe(0);
    expect(result.stdout.trim()).toBe("hello");
    expect(result.timedOut).toBe(false);
    expect(result.elapsed).toBeGreaterThan(0);
  });

  it("captures non-zero exit codes", async () => {
    const result = await runCommand("node", ["-e", "process.exit(42)"], {
      cwd: process.cwd(),
      timeout: 5_000,
    });

    expect(result.exitCode).toBe(42);
    expect(result.timedOut).toBe(false);
  });

  it("captures stderr output", async () => {
    const result = await runCommand(
      "node",
      ["-e", 'console.error("err_msg")'],
      { cwd: process.cwd(), timeout: 5_000 },
    );

    expect(result.stderr).toContain("err_msg");
  });

  it("invokes onOutput callback with stdout data", async () => {
    const chunks: string[] = [];
    const result = await runCommand("node", ["-e", 'console.log("test_output")'], {
      cwd: process.cwd(),
      timeout: 5_000,
      onOutput: (line) => chunks.push(line),
    });

    // The callback receives stdout data; the full stdout should contain our text
    expect(result.stdout).toContain("test_output");
    expect(chunks.length).toBeGreaterThan(0);
  });

  it("handles timeout correctly", async () => {
    const result = await runCommand(
      "node",
      ["-e", "setInterval(() => {}, 1000)"],
      { cwd: process.cwd(), timeout: 300 },
    );

    // On timeout, the process should be killed
    expect(result.timedOut).toBe(true);
    expect(result.errorKind).toBe("timeout");
    expect(result.elapsed).toBeGreaterThanOrEqual(250);
  }, 15_000);

  it("bounds captured output when maxBufferBytes is set", async () => {
    const result = await runCommand(
      "node",
      ["-e", 'console.log("x".repeat(100))'],
      { cwd: process.cwd(), timeout: 5_000, maxBufferBytes: 10 },
    );

    expect(result.stdout.length).toBeLessThanOrEqual(10);
    expect(result.outputTruncated).toBe(true);
  });

  it("returns a RunResult with errorKind spawn when spawn throws synchronously", async () => {
    // Pass an invalid cwd that will cause spawn() to throw synchronously
    const result = await runCommand("node", ["-e", "1"], {
      cwd: "/nonexistent-dir-" + Date.now(),
      timeout: 5_000,
    });

    expect(result.errorKind).toBe("spawn");
    expect(result.exitCode).toBe(1);
    expect(result.stderr.length).toBeGreaterThan(0);
  });
});
