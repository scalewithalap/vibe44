/**
 * =============================================================================
 * ASYNC COMMAND EXECUTOR
 * =============================================================================
 *
 * Replaces execSync with a non-blocking spawn wrapper that supports:
 *  - Real-time output streaming via callback
 *  - Configurable timeouts with graceful SIGTERM → SIGKILL
 *  - Captured stdout/stderr for error diagnosis
 *  - Elapsed time tracking
 *
 * =============================================================================
 */

import { spawn } from "node:child_process";

// =============================================================================
// TYPES
// =============================================================================

export interface RunOptions {
  cwd: string;
  timeout: number;
  /** Optional callback invoked for each line of stdout */
  onOutput?: (line: string) => void;
}

export interface RunResult {
  exitCode: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  /** Wall-clock milliseconds */
  elapsed: number;
}

// =============================================================================
// COMMAND RUNNER
// =============================================================================

/**
 * Run a shell command asynchronously with streaming output and timeout.
 */
export function runCommand(
  command: string,
  args: string[],
  options: RunOptions,
): Promise<RunResult> {
  return new Promise((resolve) => {
    const startTime = performance.now();
    const stdoutChunks: string[] = [];
    const stderrChunks: string[] = [];
    let timedOut = false;

    // Use shell on Windows for npm/npx commands that need it
    const isWindows = process.platform === "win32";
    const needsShell = isWindows && /^(npm|npx)$/i.test(command);

    const proc = spawn(command, args, {
      cwd: options.cwd,
      stdio: "pipe",
      shell: needsShell,
    });

    proc.stdout.on("data", (chunk: Buffer) => {
      const text = chunk.toString();
      stdoutChunks.push(text);
      if (options.onOutput) {
        for (const line of text.split("\n").filter(Boolean)) {
          options.onOutput(line);
        }
      }
    });

    proc.stderr.on("data", (chunk: Buffer) => {
      stderrChunks.push(chunk.toString());
    });

    // Timeout handler: SIGTERM first, then force SIGKILL after 5s
    const timer = setTimeout(() => {
      timedOut = true;
      proc.kill("SIGTERM");
      setTimeout(() => {
        try {
          proc.kill("SIGKILL");
        } catch {
          /* process already exited */
        }
      }, 5_000);
    }, options.timeout);

    proc.on("close", (code) => {
      clearTimeout(timer);
      resolve({
        exitCode: code,
        stdout: stdoutChunks.join(""),
        stderr: stderrChunks.join(""),
        timedOut,
        elapsed: performance.now() - startTime,
      });
    });

    proc.on("error", (err) => {
      clearTimeout(timer);
      resolve({
        exitCode: 1,
        stdout: stdoutChunks.join(""),
        stderr: err.message,
        timedOut: false,
        elapsed: performance.now() - startTime,
      });
    });
  });
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Format elapsed milliseconds into a human-readable string.
 */
export function formatElapsed(ms: number): string {
  if (ms < 1_000) return `${Math.round(ms)}ms`;
  const seconds = ms / 1_000;
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.round(seconds % 60);
  return `${minutes}m ${remainingSeconds}s`;
}
