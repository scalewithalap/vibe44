/**
 * =============================================================================
 * VALIDATION SCHEMAS UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/validations/index.ts — getUserSchemas factory function.
 * Uses a mock translation function that returns the key as its own value.
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import { getUserSchemas } from "@/lib/validations";

// =============================================================================
// MOCK SETUP
// =============================================================================

/** Passthrough translation function — returns the key itself as the message. */
const t = (key: string) => key;

// =============================================================================
// getUserSchemas() TESTS
// =============================================================================

describe("getUserSchemas", () => {
  const schemas = getUserSchemas(t);

  // ---------------------------------------------------------------------------
  // updateProfile
  // ---------------------------------------------------------------------------

  describe("updateProfile", () => {
    it("should accept valid profile input", () => {
      const result = schemas.updateProfile.safeParse({
        fullName: "John Doe",
        avatarUrl: null,
      });
      expect(result.success).toBe(true);
    });

    it("should accept profile without avatarUrl", () => {
      const result = schemas.updateProfile.safeParse({
        fullName: "Jane Doe",
      });
      expect(result.success).toBe(true);
    });

    it("should reject name shorter than 2 characters", () => {
      const result = schemas.updateProfile.safeParse({
        fullName: "J",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        // Error message should be the translation key "nameMin"
        expect(result.error.issues[0].message).toBe("nameMin");
      }
    });

    it("should reject name longer than 100 characters", () => {
      const result = schemas.updateProfile.safeParse({
        fullName: "A".repeat(101),
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("nameTooLong");
      }
    });

    it("should accept a valid URL for avatarUrl", () => {
      const result = schemas.updateProfile.safeParse({
        fullName: "Valid Name",
        avatarUrl: "https://example.com/avatar.png",
      });
      expect(result.success).toBe(true);
    });

    it("should reject an invalid URL for avatarUrl", () => {
      const result = schemas.updateProfile.safeParse({
        fullName: "Valid Name",
        avatarUrl: "not-a-url",
      });
      expect(result.success).toBe(false);
    });
  });

  // ---------------------------------------------------------------------------
  // notificationPreferences
  // ---------------------------------------------------------------------------

  describe("notificationPreferences", () => {
    it("should accept valid boolean preferences", () => {
      const result = schemas.notificationPreferences.safeParse({
        marketingEmails: true,
        securityEmails: false,
        productUpdates: true,
        weeklyDigest: false,
      });
      expect(result.success).toBe(true);
    });

    it("should reject non-boolean values", () => {
      const result = schemas.notificationPreferences.safeParse({
        marketingEmails: "yes",
        securityEmails: false,
        productUpdates: true,
        weeklyDigest: false,
      });
      expect(result.success).toBe(false);
    });

    it("should reject missing required fields", () => {
      const result = schemas.notificationPreferences.safeParse({
        marketingEmails: true,
      });
      expect(result.success).toBe(false);
    });
  });
});
