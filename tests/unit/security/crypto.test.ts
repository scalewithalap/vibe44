/**
 * =============================================================================
 * CRYPTO UTILITIES UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/security/crypto.ts — secureRandomString and secureRandomHex
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { secureRandomString, secureRandomHex } from "@/lib/security/crypto";

// =============================================================================
// secureRandomString() TESTS
// =============================================================================

describe("secureRandomString", () => {
  it("should return a string of the requested length", () => {
    expect(secureRandomString(8)).toHaveLength(8);
    expect(secureRandomString(16)).toHaveLength(16);
    expect(secureRandomString(32)).toHaveLength(32);
  });

  it("should default to length 8", () => {
    expect(secureRandomString()).toHaveLength(8);
  });

  it("should only contain base-36 characters [a-z0-9]", () => {
    const result = secureRandomString(64);
    expect(result).toMatch(/^[a-z0-9]+$/);
  });

  it("should produce unique values across calls", () => {
    const results = new Set(
      Array.from({ length: 50 }, () => secureRandomString(12)),
    );
    // With 36^12 possible values, collisions are astronomically unlikely
    expect(results.size).toBe(50);
  });

  it("should handle length of 1", () => {
    const result = secureRandomString(1);
    expect(result).toHaveLength(1);
    expect(result).toMatch(/^[a-z0-9]$/);
  });
});

// =============================================================================
// secureRandomHex() TESTS
// =============================================================================

describe("secureRandomHex", () => {
  it("should return a hex string of length bytes * 2", () => {
    expect(secureRandomHex(16)).toHaveLength(32);
    expect(secureRandomHex(32)).toHaveLength(64);
    expect(secureRandomHex(8)).toHaveLength(16);
  });

  it("should default to 16 bytes (32 hex chars)", () => {
    expect(secureRandomHex()).toHaveLength(32);
  });

  it("should only contain hex characters [a-f0-9]", () => {
    const result = secureRandomHex(32);
    expect(result).toMatch(/^[a-f0-9]+$/);
  });

  it("should produce unique values across calls", () => {
    const results = new Set(
      Array.from({ length: 50 }, () => secureRandomHex(16)),
    );
    expect(results.size).toBe(50);
  });

  it("should handle 1 byte (2 hex chars)", () => {
    const result = secureRandomHex(1);
    expect(result).toHaveLength(2);
    expect(result).toMatch(/^[a-f0-9]{2}$/);
  });
});
