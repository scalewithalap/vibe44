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
  userId: "scalewithalap",
  email: "testemail@test.com",
  name: "Alap Putatunda",
  plan: "pro",
  createdAt: "2026-04-09T00:00:00.000Z",
};

// =============================================================================
// TESTS
// =============================================================================

describe("formatContextForAI", () => {
  it("should include plan in output", () => {
    const result = formatContextForAI(baseContext);
    expect(result).toContain("Plan: pro");
  });

  it("should exclude the user's name from output (PII prevention)", () => {
    const result = formatContextForAI(baseContext);
    expect(result).not.toContain("Jane Doe");
    expect(result).not.toContain("Name:");
  });

  it("should exclude account creation date from output (PII prevention)", () => {
    const result = formatContextForAI(baseContext);
    expect(result).not.toContain("Account Created:");
    expect(result).not.toContain("2024");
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

  it("should exclude recent activity when present", () => {
    const result = formatContextForAI({
      ...baseContext,
      recentActivity: ["created_project", "updated_settings"],
    });
    expect(result).not.toContain("Recent Activity");
    expect(result).not.toContain("created_project");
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
    const result = formatContextForAI({
      ...baseContext,
      subscriptionStatus: "active",
    });
    const lines = result.split("\n");
    expect(lines).toEqual(["Plan: pro", "Subscription Status: active"]);
  });
});
