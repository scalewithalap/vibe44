/**
 * =============================================================================
 * ADMIN VALIDATION SCHEMAS — UNIT TESTS
 * =============================================================================
 *
 * Tests for getAdminSchemas() from lib/validations/index.ts.
 * Covers: updateUserRole, generateLegalDoc, publishLegalDoc.
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { getAdminSchemas } from "@/lib/validations";

const schemas = getAdminSchemas();

// =============================================================================
// updateUserRole
// =============================================================================

describe("getAdminSchemas", () => {
  describe("updateUserRole", () => {
    it("should accept valid UUID + known role", () => {
      const result = schemas.updateUserRole.safeParse({
        userId: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        role: "super-admin",
      });
      expect(result.success).toBe(true);
    });

    it('should accept role "user"', () => {
      const result = schemas.updateUserRole.safeParse({
        userId: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        role: "user",
      });
      expect(result.success).toBe(true);
    });

    it('should accept role "admin"', () => {
      const result = schemas.updateUserRole.safeParse({
        userId: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        role: "admin",
      });
      expect(result.success).toBe(true);
    });

    it("should reject non-UUID userId", () => {
      const result = schemas.updateUserRole.safeParse({
        userId: "not-a-uuid",
        role: "user",
      });
      expect(result.success).toBe(false);
    });

    it("should reject unknown role", () => {
      const result = schemas.updateUserRole.safeParse({
        userId: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        role: "moderator",
      });
      expect(result.success).toBe(false);
    });

    it("should reject missing fields", () => {
      expect(schemas.updateUserRole.safeParse({}).success).toBe(false);
      expect(
        schemas.updateUserRole.safeParse({
          userId: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        }).success,
      ).toBe(false);
      expect(schemas.updateUserRole.safeParse({ role: "user" }).success).toBe(
        false,
      );
    });
  });

  // =============================================================================
  // generateLegalDoc
  // =============================================================================

  describe("generateLegalDoc", () => {
    it.each([
      "privacy_policy",
      "terms_of_service",
      "cookie_policy",
      "refund_policy",
    ] as const)('should accept type "%s"', (type) => {
      const result = schemas.generateLegalDoc.safeParse({ type });
      expect(result.success).toBe(true);
    });

    it("should reject unknown type", () => {
      const result = schemas.generateLegalDoc.safeParse({ type: "nda" });
      expect(result.success).toBe(false);
    });

    it("should reject missing type", () => {
      expect(schemas.generateLegalDoc.safeParse({}).success).toBe(false);
    });
  });

  // =============================================================================
  // publishLegalDoc
  // =============================================================================

  describe("publishLegalDoc", () => {
    it("should accept valid UUID", () => {
      const result = schemas.publishLegalDoc.safeParse({
        id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      });
      expect(result.success).toBe(true);
    });

    it("should reject non-UUID id", () => {
      const result = schemas.publishLegalDoc.safeParse({ id: "abc123" });
      expect(result.success).toBe(false);
    });

    it("should reject missing id", () => {
      expect(schemas.publishLegalDoc.safeParse({}).success).toBe(false);
    });
  });
});
