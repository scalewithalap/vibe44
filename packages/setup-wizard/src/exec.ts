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
  /** Optional callback invoked for each line of stderr */
  onErrorOutput?: (line: string) => void;
  /** Maximum captured stdout/stderr characters per stream */
  maxBufferBytes?: number;
  /** Abort the child process when this signal aborts */
  signal?: AbortSignal;
}

export interface RunResult {
  exitCode: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  errorKind: "exit" | "spawn" | "timeout" | "aborted" | null;
  outputTruncated: boolean;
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
    const maxBufferBytes = options.maxBufferBytes ?? 128_000;
    let timedOut = false;
    let aborted = false;
    let outputTruncated = false;
    let settled = false;

    const commandToRun = normalizeCommand(command);

    // Windows .cmd scripts (npm.cmd, npx.cmd, etc.) require a shell
    // interpreter — spawning them directly causes EINVAL on Node ≥ 22.
    const useShell = process.platform === "win32" && commandToRun.endsWith(".cmd");

    // spawn() can throw synchronously (e.g. EINVAL on Windows, invalid args,
    // or stricter validation in newer Node.js versions). Catch it so callers
    // always receive a RunResult instead of an uncaught exception.
    let proc;
    try {
      // When shell mode is required (Windows .cmd scripts), join command + args
      // into a single string to avoid Node ≥ 24 DEP0190 deprecation warning
      // ("Passing args to a child process with shell option true…").
      const spawnCmd = useShell
        ? [commandToRun, ...args].join(" ")
        : commandToRun;
      const spawnArgs = useShell ? [] : args;

      proc = spawn(spawnCmd, spawnArgs, {
        cwd: options.cwd,
        stdio: "pipe",
        shell: useShell,
      });
    } catch (err) {
      resolve({
        exitCode: 1,
        stdout: "",
        stderr: err instanceof Error ? err.message : String(err),
        timedOut: false,
        errorKind: "spawn",
        outputTruncated: false,
        elapsed: performance.now() - startTime,
      });
      return;
    }

    proc.stdout.on("data", (chunk: Buffer) => {
      const text = chunk.toString();
      outputTruncated = appendBounded(stdoutChunks, text, maxBufferBytes) || outputTruncated;
      if (options.onOutput) {
        for (const line of text.split("\n").filter(Boolean)) {
          options.onOutput(line);
        }
      }
    });

    proc.stderr.on("data", (chunk: Buffer) => {
      const text = chunk.toString();
      outputTruncated = appendBounded(stderrChunks, text, maxBufferBytes) || outputTruncated;
      if (options.onErrorOutput) {
        for (const line of text.split("\n").filter(Boolean)) {
          options.onErrorOutput(line);
        }
      }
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

    const onAbort = (): void => {
      aborted = true;
      proc.kill("SIGTERM");
    };

    if (options.signal) {
      if (options.signal.aborted) {
        onAbort();
      } else {
        options.signal.addEventListener("abort", onAbort, { once: true });
      }
    }

    proc.on("close", (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      options.signal?.removeEventListener("abort", onAbort);
      resolve({
        exitCode: code,
        stdout: stdoutChunks.join(""),
        stderr: stderrChunks.join(""),
        timedOut,
        errorKind: timedOut
          ? "timeout"
          : aborted
            ? "aborted"
            : code && code !== 0
              ? "exit"
              : null,
        outputTruncated,
        elapsed: performance.now() - startTime,
      });
    });

    proc.on("error", (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      options.signal?.removeEventListener("abort", onAbort);
      resolve({
        exitCode: 1,
        stdout: stdoutChunks.join(""),
        stderr: err.message,
        timedOut: false,
        errorKind: "spawn",
        outputTruncated,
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

function appendBounded(chunks: string[], text: string, maxBufferBytes: number): boolean {
  const currentLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const remaining = maxBufferBytes - currentLength;

  if (remaining <= 0) return true;
  if (text.length <= remaining) {
    chunks.push(text);
    return false;
  }

  chunks.push(text.slice(0, remaining));
  return true;
}

function normalizeCommand(command: string): string {
  if (process.platform !== "win32") return command;
  if (/^(npm|npx|pnpm|yarn|bun|bunx)$/i.test(command)) {
    return `${command}.cmd`;
  }
  return command;
}
