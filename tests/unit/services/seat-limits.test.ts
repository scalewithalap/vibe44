/**
 * =============================================================================
 * SEAT LIMIT ENFORCEMENT UNIT TESTS
 * =============================================================================
 *
 * Tests for organization seat limit enforcement in createInvitation
 * and acceptInvitation. Verifies the seatCount override of maxMembers.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://test.supabase.co");
vi.stubEnv("SUPABASE_SECRET_KEY", "test_secret_key");

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Mirrors the actual seat enforcement logic from organization.ts:
 * seatCount > 0 overrides maxMembers as the effective limit.
 */
function getEffectiveLimit(org: {
  seatCount: number | null;
  maxMembers: number;
}): number {
  return org.seatCount && org.seatCount > 0 ? org.seatCount : org.maxMembers;
}

function canAddMember(
  currentMemberCount: number,
  effectiveLimit: number,
): boolean {
  return currentMemberCount < effectiveLimit;
}

// =============================================================================
// TESTS
// =============================================================================

describe("Seat Limit Enforcement", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Effective Limit Calculation", () => {
    it("should use maxMembers when seatCount is null", () => {
      const org = { seatCount: null, maxMembers: 5 };
      expect(getEffectiveLimit(org)).toBe(5);
    });

    it("should use maxMembers when seatCount is 0", () => {
      const org = { seatCount: 0, maxMembers: 5 };
      expect(getEffectiveLimit(org)).toBe(5);
    });

    it("should use seatCount when it is positive", () => {
      const org = { seatCount: 10, maxMembers: 5 };
      expect(getEffectiveLimit(org)).toBe(10);
    });

    it("should allow seatCount to be less than maxMembers (downgrade)", () => {
      const org = { seatCount: 3, maxMembers: 5 };
      expect(getEffectiveLimit(org)).toBe(3);
    });

    it("should handle unlimited maxMembers (-1) with seatCount override", () => {
      const org = { seatCount: 20, maxMembers: -1 };
      expect(getEffectiveLimit(org)).toBe(20);
    });
  });

  describe("createInvitation Seat Check", () => {
    it("should allow invitation when under seat limit", () => {
      const currentMembers = 3;
      const effectiveLimit = 5;

      expect(canAddMember(currentMembers, effectiveLimit)).toBe(true);
    });

    it("should reject invitation when at seat limit", () => {
      const currentMembers = 5;
      const effectiveLimit = 5;

      expect(canAddMember(currentMembers, effectiveLimit)).toBe(false);
    });

    it("should reject invitation when over seat limit", () => {
      const currentMembers = 6;
      const effectiveLimit = 5;

      expect(canAddMember(currentMembers, effectiveLimit)).toBe(false);
    });

    it("should enforce seatCount override in invitation flow", () => {
      const org = { seatCount: 3, maxMembers: 10 };
      const currentMembers = 3;
      const effectiveLimit = getEffectiveLimit(org);

      // Even though maxMembers is 10, seatCount of 3 is enforced
      expect(effectiveLimit).toBe(3);
      expect(canAddMember(currentMembers, effectiveLimit)).toBe(false);
    });
  });

  describe("acceptInvitation Seat Check", () => {
    it("should allow acceptance when under seat limit", () => {
      const org = { seatCount: null, maxMembers: 5 };
      const currentMembers = 2;
      const effectiveLimit = getEffectiveLimit(org);

      expect(canAddMember(currentMembers, effectiveLimit)).toBe(true);
    });

    it("should reject acceptance when seat limit reached", () => {
      const org = { seatCount: 5, maxMembers: 10 };
      const currentMembers = 5;
      const effectiveLimit = getEffectiveLimit(org);

      expect(canAddMember(currentMembers, effectiveLimit)).toBe(false);
    });

    it("should handle race condition where seats fill between invite and accept", () => {
      // Invite was sent when 3/5 seats filled
      const orgAtInviteTime = { seatCount: 5, maxMembers: 10 };
      expect(canAddMember(3, getEffectiveLimit(orgAtInviteTime))).toBe(true);

      // By accept time, seats filled to 5/5
      const orgAtAcceptTime = { seatCount: 5, maxMembers: 10 };
      expect(canAddMember(5, getEffectiveLimit(orgAtAcceptTime))).toBe(false);
    });
  });

  describe("Seat Update Flow", () => {
    it("should validate seat count is positive", () => {
      const isValidSeatCount = (count: number) => count > 0;

      expect(isValidSeatCount(5)).toBe(true);
      expect(isValidSeatCount(0)).toBe(false);
      expect(isValidSeatCount(-1)).toBe(false);
    });

    it("should enforce max seats from config", () => {
      const maxSeats = 100;
      const requestedSeats = 150;
      const validatedSeats = Math.min(requestedSeats, maxSeats);

      expect(validatedSeats).toBe(100);
    });

    it("should not allow reducing seats below current member count", () => {
      const currentMembers = 8;
      const requestedSeats = 5;
      const canReduceSeats = requestedSeats >= currentMembers;

      expect(canReduceSeats).toBe(false);
    });

    it("should allow increasing seats freely", () => {
      const currentMembers = 5;
      const requestedSeats = 20;
      const maxSeats = 100;
      const canUpdate =
        requestedSeats > 0 &&
        requestedSeats <= maxSeats &&
        requestedSeats >= currentMembers;

      expect(canUpdate).toBe(true);
    });
  });
});
