/**
 * =============================================================================
 * ACTION ERROR HANDLER UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/actions/error-handler.ts — handleActionError.
 * Validates error capture, console logging, and return shape.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the captureError dependency
vi.mock("@/lib/system/sentry", () => ({
  captureError: vi.fn(),
}));

import { handleActionError } from "@/lib/actions/error-handler";
import { captureError } from "@/lib/system/sentry";

// =============================================================================
// TESTS
// =============================================================================

describe("handleActionError", () => {
  const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return { success: false, error: fallbackMessage }", () => {
    const result = handleActionError(
      new Error("DB connection failed"),
      "createProject",
      "Something went wrong",
    );
    expect(result).toEqual({
      success: false,
      error: "Something went wrong",
    });
  });

  it("should call captureError with the error and context", () => {
    const err = new Error("Test error");
    handleActionError(err, "updateProfile", "Failed");
    expect(captureError).toHaveBeenCalledWith(err, "updateProfile");
  });

  it("should log the error to console with context prefix", () => {
    const err = new Error("Timeout");
    handleActionError(err, "getTickets", "Failed to fetch");
    expect(consoleSpy).toHaveBeenCalledWith("[getTickets] Error:", err);
  });

  it("should handle string errors (not just Error instances)", () => {
    const result = handleActionError(
      "raw string error",
      "deleteAccount",
      "Account deletion failed",
    );
    expect(result.success).toBe(false);
    expect(result.error).toBe("Account deletion failed");
    expect(captureError).toHaveBeenCalledWith(
      "raw string error",
      "deleteAccount",
    );
  });

  it("should handle null/undefined errors gracefully", () => {
    const result = handleActionError(null, "unknownAction", "Unknown error");
    expect(result.success).toBe(false);
    expect(result.error).toBe("Unknown error");
    expect(captureError).toHaveBeenCalledWith(null, "unknownAction");
  });

  it("should always return success: false as a literal", () => {
    const result = handleActionError(new Error("test"), "test", "test message");
    // TypeScript type check: success must be literal false, not boolean
    expect(result.success).toBe(false);
    expect(typeof result.success).toBe("boolean");
  });

  it("should use the fallback message, not the error message", () => {
    const result = handleActionError(
      new Error("Internal: SQL injection detected"),
      "createOrg",
      "Organization creation failed",
    );
    // The user-facing message should be the fallback, not the internal error
    expect(result.error).toBe("Organization creation failed");
    expect(result.error).not.toContain("SQL injection");
  });
});
