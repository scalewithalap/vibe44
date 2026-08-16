/**
 * =============================================================================
 * TYPED ERROR CLASSES
 * =============================================================================
 *
 * Structured error hierarchy for the setup wizard.
 * The top-level orchestrator in index.ts catches these and renders
 * user-friendly messages with remediation hints.
 *
 * =============================================================================
 */

// =============================================================================
// BASE ERROR
// =============================================================================

export class SetupWizardError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly remediation?: string,
  ) {
    super(message);
    this.name = "SetupWizardError";
  }
}

// =============================================================================
// CANCEL — user pressed Ctrl+C or cancelled a prompt
// =============================================================================

export class CancelError extends SetupWizardError {
  constructor() {
    super("Setup cancelled by user.", "CANCELLED");
  }
}

// =============================================================================
// FILE SYSTEM — disk full, permission denied, path too long
// =============================================================================

export class FileSystemError extends SetupWizardError {
  constructor(operation: string, path: string, cause?: Error) {
    super(
      `Failed to ${operation} "${path}"${cause ? `: ${cause.message}` : ""}`,
      "FS_ERROR",
      `Check file permissions and available disk space. Path: ${path}`,
    );
  }
}

// =============================================================================
// VALIDATION — API key format mismatch
// =============================================================================

export class ValidationError extends SetupWizardError {
  constructor(key: string, message: string) {
    super(
      `Validation failed for ${key}: ${message}`,
      "VALIDATION_ERROR",
    );
  }
}

// =============================================================================
// TIMEOUT — child process exceeded time limit
// =============================================================================

export class TimeoutError extends SetupWizardError {
  constructor(command: string, timeoutMs: number) {
    super(
      `Command "${command}" timed out after ${Math.round(timeoutMs / 1000)}s`,
      "TIMEOUT_ERROR",
      "Try running the command manually or check your network connection.",
    );
  }
}
