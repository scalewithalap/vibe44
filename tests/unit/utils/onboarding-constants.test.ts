/**
 * =============================================================================
 * ONBOARDING CONSTANTS UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/constants/onboarding.ts — verifies that derived maps
 * (GOALS_MAP, ROLES_MAP, etc.) are correctly reduced from source arrays.
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import {
  GOALS,
  GOALS_MAP,
  ROLES,
  ROLES_MAP,
  EXPERIENCE_LEVELS,
  EXPERIENCE_LEVELS_MAP,
  PRODUCT_USAGES,
  PRODUCT_USAGES_MAP,
} from "@/lib/constants/onboarding";

// =============================================================================
// GOALS
// =============================================================================

describe("GOALS_MAP", () => {
  it("should have the same number of entries as GOALS array", () => {
    expect(Object.keys(GOALS_MAP)).toHaveLength(GOALS.length);
  });

  it("should map each goal ID to its label", () => {
    for (const goal of GOALS) {
      expect(GOALS_MAP[goal.id]).toBe(goal.label);
    }
  });

  it("should contain expected IDs", () => {
    expect(GOALS_MAP).toHaveProperty("launch");
    expect(GOALS_MAP).toHaveProperty("scale");
    expect(GOALS_MAP).toHaveProperty("learn");
  });

  it("should have no undefined values", () => {
    for (const value of Object.values(GOALS_MAP)) {
      expect(value).toBeDefined();
      expect(value).not.toBe("");
    }
  });
});

// =============================================================================
// ROLES
// =============================================================================

describe("ROLES_MAP", () => {
  it("should have the same number of entries as ROLES array", () => {
    expect(Object.keys(ROLES_MAP)).toHaveLength(ROLES.length);
  });

  it("should map each role ID to its label", () => {
    for (const role of ROLES) {
      expect(ROLES_MAP[role.id]).toBe(role.label);
    }
  });

  it("should contain expected IDs", () => {
    expect(ROLES_MAP).toHaveProperty("developer");
    expect(ROLES_MAP).toHaveProperty("designer");
    expect(ROLES_MAP).toHaveProperty("founder");
  });
});

// =============================================================================
// EXPERIENCE LEVELS
// =============================================================================

describe("EXPERIENCE_LEVELS_MAP", () => {
  it("should have the same number of entries as EXPERIENCE_LEVELS array", () => {
    expect(Object.keys(EXPERIENCE_LEVELS_MAP)).toHaveLength(
      EXPERIENCE_LEVELS.length,
    );
  });

  it("should map each level ID to its label", () => {
    for (const level of EXPERIENCE_LEVELS) {
      expect(EXPERIENCE_LEVELS_MAP[level.id]).toBe(level.label);
    }
  });

  it("should contain beginner, intermediate, expert", () => {
    expect(EXPERIENCE_LEVELS_MAP).toHaveProperty("beginner");
    expect(EXPERIENCE_LEVELS_MAP).toHaveProperty("intermediate");
    expect(EXPERIENCE_LEVELS_MAP).toHaveProperty("expert");
  });
});

// =============================================================================
// PRODUCT USAGES
// =============================================================================

describe("PRODUCT_USAGES_MAP", () => {
  it("should have the same number of entries as PRODUCT_USAGES array", () => {
    expect(Object.keys(PRODUCT_USAGES_MAP)).toHaveLength(PRODUCT_USAGES.length);
  });

  it("should map each usage ID to its label", () => {
    for (const usage of PRODUCT_USAGES) {
      expect(PRODUCT_USAGES_MAP[usage.id]).toBe(usage.label);
    }
  });

  it("should contain expected IDs", () => {
    expect(PRODUCT_USAGES_MAP).toHaveProperty("personal");
    expect(PRODUCT_USAGES_MAP).toHaveProperty("freelance");
    expect(PRODUCT_USAGES_MAP).toHaveProperty("startup");
    expect(PRODUCT_USAGES_MAP).toHaveProperty("enterprise");
  });
});

// =============================================================================
// CROSS-ARRAY CONSTRAINTS
// =============================================================================

describe("array integrity", () => {
  it("should have no duplicate IDs in GOALS", () => {
    const ids = GOALS.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("should have no duplicate IDs in ROLES", () => {
    const ids = ROLES.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("should have no duplicate IDs in EXPERIENCE_LEVELS", () => {
    const ids = EXPERIENCE_LEVELS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("should have no duplicate IDs in PRODUCT_USAGES", () => {
    const ids = PRODUCT_USAGES.map((u) => u.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
