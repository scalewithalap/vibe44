/**
 * =============================================================================
 * ERROR CLASSES TESTS
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import {
  SetupWizardError,
  CancelError,
  FileSystemError,
  ValidationError,
  TimeoutError,
} from "../errors.js";

describe("SetupWizardError", () => {
  it("stores code and remediation", () => {
    const err = new SetupWizardError("test", "TEST_CODE", "try again");
    expect(err.message).toBe("test");
    expect(err.code).toBe("TEST_CODE");
    expect(err.remediation).toBe("try again");
    expect(err.name).toBe("SetupWizardError");
    expect(err).toBeInstanceOf(Error);
  });
});

describe("CancelError", () => {
  it("has CANCELLED code and no remediation", () => {
    const err = new CancelError();
    expect(err.code).toBe("CANCELLED");
    expect(err.message).toContain("cancelled");
    expect(err).toBeInstanceOf(SetupWizardError);
  });
});

describe("FileSystemError", () => {
  it("includes operation and path in message", () => {
    const err = new FileSystemError("write", "/tmp/test.env");
    expect(err.message).toContain("write");
    expect(err.message).toContain("/tmp/test.env");
    expect(err.code).toBe("FS_ERROR");
    expect(err.remediation).toContain("permissions");
  });

  it("includes cause message when provided", () => {
    const cause = new Error("EPERM");
    const err = new FileSystemError("write", "/tmp/test.env", cause);
    expect(err.message).toContain("EPERM");
  });
});

describe("ValidationError", () => {
  it("includes key and message", () => {
    const err = new ValidationError("STRIPE_SECRET_KEY", "bad prefix");
    expect(err.message).toContain("STRIPE_SECRET_KEY");
    expect(err.message).toContain("bad prefix");
    expect(err.code).toBe("VALIDATION_ERROR");
  });
});

describe("TimeoutError", () => {
  it("formats timeout in seconds", () => {
    const err = new TimeoutError("npm install", 300_000);
    expect(err.message).toContain("300s");
    expect(err.message).toContain("npm install");
    expect(err.code).toBe("TIMEOUT_ERROR");
    expect(err.remediation).toContain("manually");
  });
});
