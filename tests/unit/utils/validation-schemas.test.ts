/**
 * =============================================================================
 * VALIDATION SCHEMAS UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/validations/index.ts — getProjectSchemas, getSettingsSchemas,
 * getAdminSchemas, billingSchemas, and getAuthSchemas.
 *
 * =============================================================================
 */

import { describe, it, expect } from "vitest";
import {
  getProjectSchemas,
  getSettingsSchemas,
  getAdminSchemas,
  billingSchemas,
  getAuthSchemas,
} from "@/lib/validations";

// =============================================================================
// MOCK SETUP
// =============================================================================

/** Passthrough translation function — returns the key itself as the message. */
const t = (key: string) => key;

const VALID_UUID = "550e8400-e29b-41d4-a716-446655440000";

// =============================================================================
// getProjectSchemas() TESTS
// =============================================================================

describe("getProjectSchemas", () => {
  const schemas = getProjectSchemas(t);

  describe("create", () => {
    it("should accept valid project input", () => {
      const result = schemas.create.safeParse({
        title: "My Project",
        description: "A valid description",
        status: "active",
      });
      expect(result.success).toBe(true);
    });

    it("should accept minimal input (title only, status defaults)", () => {
      const result = schemas.create.safeParse({ title: "X" });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.status).toBe("active");
      }
    });

    it("should reject empty title", () => {
      const result = schemas.create.safeParse({ title: "" });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("titleRequired");
      }
    });

    it("should reject title exceeding 100 characters", () => {
      const result = schemas.create.safeParse({ title: "A".repeat(101) });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("titleTooLong");
      }
    });

    it("should accept title at exactly 100 characters", () => {
      const result = schemas.create.safeParse({ title: "A".repeat(100) });
      expect(result.success).toBe(true);
    });

    it("should reject description exceeding 500 characters", () => {
      const result = schemas.create.safeParse({
        title: "Valid",
        description: "D".repeat(501),
      });
      expect(result.success).toBe(false);
    });

    it("should reject invalid status values", () => {
      const result = schemas.create.safeParse({
        title: "Valid",
        status: "invalid_status",
      });
      expect(result.success).toBe(false);
    });

    it("should accept all valid status values", () => {
      for (const status of ["active", "in_progress", "completed", "archived"]) {
        const result = schemas.create.safeParse({ title: "Valid", status });
        expect(result.success).toBe(true);
      }
    });
  });

  describe("update", () => {
    it("should accept valid update with all fields", () => {
      const result = schemas.update.safeParse({
        id: VALID_UUID,
        title: "Updated",
        description: "Updated desc",
        status: "completed",
      });
      expect(result.success).toBe(true);
    });

    it("should accept update with id only", () => {
      const result = schemas.update.safeParse({ id: VALID_UUID });
      expect(result.success).toBe(true);
    });

    it("should reject invalid UUID", () => {
      const result = schemas.update.safeParse({ id: "not-a-uuid" });
      expect(result.success).toBe(false);
    });

    it("should accept null description", () => {
      const result = schemas.update.safeParse({
        id: VALID_UUID,
        description: null,
      });
      expect(result.success).toBe(true);
    });
  });

  describe("delete", () => {
    it("should accept valid UUID", () => {
      const result = schemas.delete.safeParse({ id: VALID_UUID });
      expect(result.success).toBe(true);
    });

    it("should reject invalid UUID", () => {
      const result = schemas.delete.safeParse({ id: "bad" });
      expect(result.success).toBe(false);
    });
  });
});

// =============================================================================
// getSettingsSchemas() TESTS
// =============================================================================

describe("getSettingsSchemas", () => {
  const schemas = getSettingsSchemas(t);

  describe("profile", () => {
    it("should accept valid profile", () => {
      const result = schemas.profile.safeParse({
        username: "john",
        email: "john@example.com",
        bio: "Hello world",
      });
      expect(result.success).toBe(true);
    });

    it("should reject username shorter than 2 chars", () => {
      const result = schemas.profile.safeParse({
        username: "j",
        email: "j@e.com",
        bio: "Valid bio here",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("usernameMin");
      }
    });

    it("should reject username longer than 30 chars", () => {
      const result = schemas.profile.safeParse({
        username: "a".repeat(31),
        email: "j@e.com",
        bio: "Valid bio here",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("usernameMax");
      }
    });

    it("should reject invalid email", () => {
      const result = schemas.profile.safeParse({
        username: "valid",
        email: "not-an-email",
        bio: "Valid bio here",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("emailInvalid");
      }
    });

    it("should reject bio shorter than 4 chars", () => {
      const result = schemas.profile.safeParse({
        username: "valid",
        email: "j@e.com",
        bio: "Hi",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("bioMin");
      }
    });

    it("should reject bio longer than 160 chars", () => {
      const result = schemas.profile.safeParse({
        username: "valid",
        email: "j@e.com",
        bio: "B".repeat(161),
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("bioMax");
      }
    });

    it("should accept valid optional URL", () => {
      const result = schemas.profile.safeParse({
        username: "valid",
        email: "j@e.com",
        bio: "Valid bio here",
        urls: { value: "https://example.com" },
      });
      expect(result.success).toBe(true);
    });

    it("should reject invalid URL in urls field", () => {
      const result = schemas.profile.safeParse({
        username: "valid",
        email: "j@e.com",
        bio: "Valid bio here",
        urls: { value: "not-a-url" },
      });
      expect(result.success).toBe(false);
    });
  });
});

// =============================================================================
// getAdminSchemas() TESTS
// =============================================================================

describe("getAdminSchemas", () => {
  const schemas = getAdminSchemas();

  describe("updateUserRole", () => {
    it("should accept valid user role update", () => {
      const result = schemas.updateUserRole.safeParse({
        userId: VALID_UUID,
        role: "admin",
      });
      expect(result.success).toBe(true);
    });

    it("should accept all valid roles", () => {
      for (const role of ["user", "admin", "super-admin"]) {
        const result = schemas.updateUserRole.safeParse({
          userId: VALID_UUID,
          role,
        });
        expect(result.success).toBe(true);
      }
    });

    it("should reject invalid role", () => {
      const result = schemas.updateUserRole.safeParse({
        userId: VALID_UUID,
        role: "superuser",
      });
      expect(result.success).toBe(false);
    });

    it("should reject invalid userId", () => {
      const result = schemas.updateUserRole.safeParse({
        userId: "bad",
        role: "user",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("generateLegalDoc", () => {
    it("should accept all valid doc types", () => {
      for (const type of [
        "privacy_policy",
        "terms_of_service",
        "cookie_policy",
        "refund_policy",
      ]) {
        const result = schemas.generateLegalDoc.safeParse({ type });
        expect(result.success).toBe(true);
      }
    });

    it("should reject invalid doc type", () => {
      const result = schemas.generateLegalDoc.safeParse({ type: "eula" });
      expect(result.success).toBe(false);
    });
  });

  describe("publishLegalDoc", () => {
    it("should accept valid UUID", () => {
      const result = schemas.publishLegalDoc.safeParse({ id: VALID_UUID });
      expect(result.success).toBe(true);
    });

    it("should reject invalid UUID", () => {
      const result = schemas.publishLegalDoc.safeParse({ id: "bad" });
      expect(result.success).toBe(false);
    });
  });
});

// =============================================================================
// billingSchemas TESTS
// =============================================================================

describe("billingSchemas", () => {
  describe("checkout", () => {
    it("should accept valid checkout input", () => {
      const result = billingSchemas.checkout.safeParse({
        tierId: "starter",
        interval: "month",
      });
      expect(result.success).toBe(true);
    });

    it("should accept checkout with all optional fields", () => {
      const result = billingSchemas.checkout.safeParse({
        tierId: "pro",
        interval: "year",
        successUrl: "https://example.com/success",
        cancelUrl: "https://example.com/cancel",
        couponCode: "SAVE20",
        quantity: 5,
      });
      expect(result.success).toBe(true);
    });

    it("should reject invalid tier", () => {
      const result = billingSchemas.checkout.safeParse({
        tierId: "enterprise",
        interval: "month",
      });
      expect(result.success).toBe(false);
    });

    it("should reject invalid interval", () => {
      const result = billingSchemas.checkout.safeParse({
        tierId: "pro",
        interval: "weekly",
      });
      expect(result.success).toBe(false);
    });

    it("should reject quantity below 1", () => {
      const result = billingSchemas.checkout.safeParse({
        tierId: "pro",
        interval: "month",
        quantity: 0,
      });
      expect(result.success).toBe(false);
    });

    it("should reject quantity above 500", () => {
      const result = billingSchemas.checkout.safeParse({
        tierId: "pro",
        interval: "month",
        quantity: 501,
      });
      expect(result.success).toBe(false);
    });

    it("should accept one_time interval", () => {
      const result = billingSchemas.checkout.safeParse({
        tierId: "pro",
        interval: "one_time",
      });
      expect(result.success).toBe(true);
    });
  });

  describe("cancelSubscription", () => {
    it("should accept empty input (all optional)", () => {
      const result = billingSchemas.cancelSubscription.safeParse({});
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.immediate).toBe(false);
      }
    });

    it("should accept all valid cancellation reasons", () => {
      for (const reason of [
        "too_expensive",
        "missing_features",
        "switched_competitor",
        "no_longer_needed",
        "other",
      ]) {
        const result = billingSchemas.cancelSubscription.safeParse({ reason });
        expect(result.success).toBe(true);
      }
    });

    it("should reject invalid reason", () => {
      const result = billingSchemas.cancelSubscription.safeParse({
        reason: "bad_service",
      });
      expect(result.success).toBe(false);
    });

    it("should reject feedback exceeding 1000 chars", () => {
      const result = billingSchemas.cancelSubscription.safeParse({
        feedback: "F".repeat(1001),
      });
      expect(result.success).toBe(false);
    });
  });

  describe("portalSession", () => {
    it("should accept empty input", () => {
      const result = billingSchemas.portalSession.safeParse({});
      expect(result.success).toBe(true);
    });

    it("should accept valid return URL", () => {
      const result = billingSchemas.portalSession.safeParse({
        returnUrl: "https://app.example.com/dashboard/billing",
      });
      expect(result.success).toBe(true);
    });

    it("should reject invalid URL", () => {
      const result = billingSchemas.portalSession.safeParse({
        returnUrl: "not-a-url",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("updateSeats", () => {
    it("should accept valid seat update", () => {
      const result = billingSchemas.updateSeats.safeParse({
        organizationId: VALID_UUID,
        newSeatCount: 10,
      });
      expect(result.success).toBe(true);
    });

    it("should reject seat count below 1", () => {
      const result = billingSchemas.updateSeats.safeParse({
        organizationId: VALID_UUID,
        newSeatCount: 0,
      });
      expect(result.success).toBe(false);
    });

    it("should reject seat count above 500", () => {
      const result = billingSchemas.updateSeats.safeParse({
        organizationId: VALID_UUID,
        newSeatCount: 501,
      });
      expect(result.success).toBe(false);
    });

    it("should reject invalid organization UUID", () => {
      const result = billingSchemas.updateSeats.safeParse({
        organizationId: "bad",
        newSeatCount: 5,
      });
      expect(result.success).toBe(false);
    });
  });
});

// =============================================================================
// getAuthSchemas() TESTS
// =============================================================================

describe("getAuthSchemas", () => {
  const schemas = getAuthSchemas(t);

  describe("resetPassword", () => {
    it("should accept valid password (8+ chars)", () => {
      const result = schemas.resetPassword.safeParse({
        password: "secureP@ss123",
      });
      expect(result.success).toBe(true);
    });

    it("should accept password at exactly 8 characters", () => {
      const result = schemas.resetPassword.safeParse({
        password: "12345678",
      });
      expect(result.success).toBe(true);
    });

    it("should reject password shorter than 8 characters", () => {
      const result = schemas.resetPassword.safeParse({
        password: "short",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("passwordMin");
      }
    });

    it("should reject empty password", () => {
      const result = schemas.resetPassword.safeParse({ password: "" });
      expect(result.success).toBe(false);
    });
  });
});
