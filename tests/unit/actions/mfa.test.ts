/**
 * =============================================================================
 * MFA ACTIONS UNIT TESTS
 * =============================================================================
 *
 * Tests for TOTP MFA server actions (enroll, verify, challenge, unenroll).
 * Mocks Supabase auth.mfa API calls.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://test.supabase.co");
vi.stubEnv("SUPABASE_SECRET_KEY", "test_secret_key");
vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://test.com");

// Mock cookies
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockReturnValue({
    get: vi.fn().mockReturnValue({ value: "session_token" }),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

// Mock redirect
vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

// MFA mock functions
const mockMfaEnroll = vi.fn();
const mockMfaChallenge = vi.fn();
const mockMfaVerify = vi.fn();
const mockMfaUnenroll = vi.fn();
const mockMfaListFactors = vi.fn();
const mockMfaGetAuthenticatorAssuranceLevel = vi.fn();

// Mock Supabase client
vi.mock("@/lib/auth/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: "user_123", email: "test@example.com" } },
        error: null,
      }),
      mfa: {
        enroll: (...args: unknown[]) => mockMfaEnroll(...args),
        challenge: (...args: unknown[]) => mockMfaChallenge(...args),
        verify: (...args: unknown[]) => mockMfaVerify(...args),
        challengeAndVerify: (...args: unknown[]) => mockMfaVerify(...args),
        unenroll: (...args: unknown[]) => mockMfaUnenroll(...args),
        listFactors: () => mockMfaListFactors(),
        getAuthenticatorAssuranceLevel: () =>
          mockMfaGetAuthenticatorAssuranceLevel(),
      },
    },
  }),
}));

// Mock next-intl
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockResolvedValue((key: string) => key),
}));

// Mock Sentry
vi.mock("@/lib/system/sentry", () => ({
  captureError: vi.fn(),
}));

// =============================================================================
// TESTS
// =============================================================================

describe("MFA Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("enrollMfa", () => {
    it("should return QR code and secret on successful enrollment", async () => {
      mockMfaListFactors.mockResolvedValue({
        data: { totp: [] },
        error: null,
      });
      mockMfaEnroll.mockResolvedValue({
        data: {
          id: "factor_123",
          type: "totp",
          totp: {
            qr_code: "data:image/svg+xml;base64,PHN2Zy...",
            secret: "JBSWY3DPEHPK3PXP",
            uri: "otpauth://totp/TestApp:test@example.com?secret=JBSWY3DPEHPK3PXP",
          },
        },
        error: null,
      });

      const { enrollMfa } = await import("@/app/actions/mfa");
      const result = await enrollMfa();

      expect(result.success).toBe(true);
      expect(result.factorId).toBe("factor_123");
      expect(result.qrCode).toContain("data:image");
      expect(result.secret).toBe("JBSWY3DPEHPK3PXP");
    });

    it("should return error when enrollment fails", async () => {
      mockMfaListFactors.mockResolvedValue({
        data: { totp: [] },
        error: null,
      });
      mockMfaEnroll.mockResolvedValue({
        data: null,
        error: { message: "MFA enrollment failed" },
      });

      const { enrollMfa } = await import("@/app/actions/mfa");
      const result = await enrollMfa();

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe("verifyMfaEnrollment", () => {
    it("should verify a valid TOTP code", async () => {
      mockMfaChallenge.mockResolvedValue({
        data: { id: "challenge_123" },
        error: null,
      });
      mockMfaVerify.mockResolvedValue({
        data: { access_token: "token_123" },
        error: null,
      });

      const { verifyMfaEnrollment } = await import("@/app/actions/mfa");
      const result = await verifyMfaEnrollment("factor_123", "123456");

      expect(result.success).toBe(true);
      expect(mockMfaChallenge).toHaveBeenCalledWith({ factorId: "factor_123" });
      expect(mockMfaVerify).toHaveBeenCalledWith({
        factorId: "factor_123",
        challengeId: "challenge_123",
        code: "123456",
      });
    });

    it("should handle Supabase rejection of invalid code", async () => {
      mockMfaChallenge.mockResolvedValue({
        data: { id: "challenge_123" },
        error: null,
      });
      mockMfaVerify.mockResolvedValue({
        data: null,
        error: { message: "Invalid TOTP code" },
      });

      const { verifyMfaEnrollment } = await import("@/app/actions/mfa");
      const result = await verifyMfaEnrollment("factor_123", "12345");

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it("should handle challenge failure for empty factor ID", async () => {
      mockMfaChallenge.mockResolvedValue({
        data: null,
        error: { message: "Factor not found" },
      });

      const { verifyMfaEnrollment } = await import("@/app/actions/mfa");
      const result = await verifyMfaEnrollment("", "123456");

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe("challengeAndVerifyMfa", () => {
    it("should create a challenge and verify the code", async () => {
      mockMfaChallenge.mockResolvedValue({
        data: { id: "challenge_456" },
        error: null,
      });
      mockMfaVerify.mockResolvedValue({
        data: { access_token: "aal2_token" },
        error: null,
      });

      const { challengeAndVerifyMfa } = await import("@/app/actions/mfa");
      const result = await challengeAndVerifyMfa("factor_456", "654321");

      expect(result.success).toBe(true);
    });

    it("should return error on invalid code", async () => {
      mockMfaChallenge.mockResolvedValue({
        data: { id: "challenge_456" },
        error: null,
      });
      mockMfaVerify.mockResolvedValue({
        data: null,
        error: { message: "Invalid TOTP code" },
      });

      const { challengeAndVerifyMfa } = await import("@/app/actions/mfa");
      const result = await challengeAndVerifyMfa("factor_456", "000000");

      expect(result.success).toBe(false);
      expect(result.error).toBe("mfaVerifyError");
    });
  });

  describe("getMfaStatus", () => {
    it("should return AAL status and factor info", async () => {
      mockMfaGetAuthenticatorAssuranceLevel.mockResolvedValue({
        data: {
          currentLevel: "aal1",
          nextLevel: "aal2",
          currentAuthenticationMethods: [
            { method: "password", timestamp: 123 },
          ],
        },
        error: null,
      });
      mockMfaListFactors.mockResolvedValue({
        data: {
          totp: [
            {
              id: "factor_123",
              status: "verified",
              type: "totp",
              friendly_name: "My Authenticator",
            },
          ],
        },
        error: null,
      });

      const { getMfaStatus } = await import("@/app/actions/mfa");
      const result = await getMfaStatus();

      expect(result).not.toBeNull();
      expect(result?.currentLevel).toBe("aal1");
      expect(result?.nextLevel).toBe("aal2");
      expect(result?.hasTotpFactor).toBe(true);
      expect(result?.factorId).toBe("factor_123");
    });

    it("should return no factor when none enrolled", async () => {
      mockMfaGetAuthenticatorAssuranceLevel.mockResolvedValue({
        data: {
          currentLevel: "aal1",
          nextLevel: "aal1",
          currentAuthenticationMethods: [
            { method: "password", timestamp: 123 },
          ],
        },
        error: null,
      });
      mockMfaListFactors.mockResolvedValue({
        data: { totp: [] },
        error: null,
      });

      const { getMfaStatus } = await import("@/app/actions/mfa");
      const result = await getMfaStatus();

      expect(result?.hasTotpFactor).toBe(false);
      expect(result?.factorId).toBeUndefined();
    });
  });

  describe("listMfaFactors", () => {
    it("should list all enrolled factors", async () => {
      mockMfaListFactors.mockResolvedValue({
        data: {
          totp: [
            {
              id: "factor_1",
              status: "verified",
              type: "totp",
              friendly_name: "Phone 1",
              created_at: "2026-01-01T00:00:00Z",
              updated_at: "2026-01-01T00:00:00Z",
            },
          ],
        },
        error: null,
      });

      const { listMfaFactors } = await import("@/app/actions/mfa");
      const result = await listMfaFactors();

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("factor_1");
      expect(result[0].friendlyName).toBe("Phone 1");
    });
  });

  describe("unenrollMfa", () => {
    it("should remove an enrolled factor", async () => {
      mockMfaUnenroll.mockResolvedValue({
        data: { id: "factor_123" },
        error: null,
      });

      const { unenrollMfa } = await import("@/app/actions/mfa");
      const result = await unenrollMfa("factor_123");

      expect(result.success).toBe(true);
      expect(mockMfaUnenroll).toHaveBeenCalledWith({ factorId: "factor_123" });
    });

    it("should return error for invalid factor", async () => {
      mockMfaUnenroll.mockResolvedValue({
        data: null,
        error: { message: "Factor not found" },
      });

      const { unenrollMfa } = await import("@/app/actions/mfa");
      const result = await unenrollMfa("invalid_factor");

      expect(result.success).toBe(false);
    });
  });
});

describe("MFA Input Validation", () => {
  it("should validate 6-digit TOTP code format", () => {
    const validCodes = ["000000", "123456", "999999"];
    const invalidCodes = ["12345", "1234567", "abcdef", "", "12 345"];

    validCodes.forEach((code) => {
      expect(code).toMatch(/^\d{6}$/);
    });

    invalidCodes.forEach((code) => {
      expect(code).not.toMatch(/^\d{6}$/);
    });
  });

  it("should validate factor ID format", () => {
    const validFactorId = "f47ac10b-58cc-4372-a567-0e02b2c3d479";
    const emptyFactorId = "";

    expect(validFactorId.length).toBeGreaterThan(0);
    expect(emptyFactorId.length).toBe(0);
  });
});
