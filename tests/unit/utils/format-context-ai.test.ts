/**
 * =============================================================================
 * FORMAT CONTEXT FOR AI UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/ai/context.ts — formatContextForAI pure function.
 * Validates output format, missing fields, and PII exclusion.
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { formatContextForAI, type UserContext } from "@/lib/ai/context";

// =============================================================================
// FIXTURES
// =============================================================================

const baseContext: UserContext = {
  userId: "user_123",
  email: "test@example.com",
  name: "Jane Doe",
  plan: "pro",
  createdAt: "2024-01-15T00:00:00.000Z",
};

// =============================================================================
// TESTS
// =============================================================================

describe("formatContextForAI", () => {
  it("should include name and plan in output", () => {
    const result = formatContextForAI(baseContext);
    expect(result).toContain("Name: Jane Doe");
    expect(result).toContain("Plan: pro");
  });

  it("should include formatted account creation date", () => {
    const result = formatContextForAI(baseContext);
    expect(result).toContain("Account Created:");
    // The date string should be present (locale-dependent format)
    expect(result).toMatch(/Account Created: .+/);
  });

  it("should default name to 'User' when null", () => {
    const result = formatContextForAI({ ...baseContext, name: null });
    expect(result).toContain("Name: User");
  });

  it("should exclude userId from output (PII prevention)", () => {
    const result = formatContextForAI(baseContext);
    expect(result).not.toContain("user_123");
  });

  it("should exclude email from output (PII prevention)", () => {
    const result = formatContextForAI(baseContext);
    expect(result).not.toContain("test@example.com");
  });

  it("should include subscription status when present", () => {
    const result = formatContextForAI({
      ...baseContext,
      subscriptionStatus: "active",
    });
    expect(result).toContain("Subscription Status: active");
  });

  it("should omit subscription status when absent", () => {
    const result = formatContextForAI(baseContext);
    expect(result).not.toContain("Subscription Status");
  });

  it("should include recent activity when present", () => {
    const result = formatContextForAI({
      ...baseContext,
      recentActivity: ["created_project", "updated_settings"],
    });
    expect(result).toContain(
      "Recent Activity: created_project, updated_settings",
    );
  });

  it("should omit recent activity when empty array", () => {
    const result = formatContextForAI({
      ...baseContext,
      recentActivity: [],
    });
    expect(result).not.toContain("Recent Activity");
  });

  it("should omit recent activity when undefined", () => {
    const result = formatContextForAI(baseContext);
    expect(result).not.toContain("Recent Activity");
  });

  it("should produce newline-separated lines", () => {
    const result = formatContextForAI(baseContext);
    const lines = result.split("\n");
    expect(lines.length).toBeGreaterThanOrEqual(3);
    expect(lines[0]).toMatch(/^Name:/);
    expect(lines[1]).toMatch(/^Plan:/);
    expect(lines[2]).toMatch(/^Account Created:/);
  });
});
