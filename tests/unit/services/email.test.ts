/**
 * =============================================================================
 * EMAIL SERVICE UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/email/index.ts — sendEmail.
 * Mocks the provider loading via dynamic imports and template components.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

// Mock the provider modules with full aliased paths matching the dynamic import()
const mockPostmarkSend = vi.fn();
const mockResendSend = vi.fn();
const mockSendgridSend = vi.fn();
const mockBrevoSend = vi.fn();

vi.mock("@/lib/email/providers/postmark", () => ({
  postmarkProvider: {
    send: (...args: unknown[]) => mockPostmarkSend(...args),
    name: "postmark",
  },
}));

vi.mock("@/lib/email/providers/resend", () => ({
  resendProvider: {
    send: (...args: unknown[]) => mockResendSend(...args),
    name: "resend",
  },
}));

vi.mock("@/lib/email/providers/sendgrid", () => ({
  sendgridProvider: {
    send: (...args: unknown[]) => mockSendgridSend(...args),
    name: "sendgrid",
  },
}));

vi.mock("@/lib/email/providers/brevo", () => ({
  brevoProvider: {
    send: (...args: unknown[]) => mockBrevoSend(...args),
    name: "brevo",
  },
}));

// Mock email content
vi.mock("@/lib/email/content", () => ({
  getEmailContent: vi.fn().mockReturnValue({
    welcome: { subject: "Welcome!", greeting: "Hey", body: "Welcome aboard" },
  }),
  interpolate: vi.fn((template: string) => template),
}));

// Mock React email templates
vi.mock("@/lib/email/templates/welcome", () => ({
  WelcomeEmail: vi.fn(() => null),
}));
vi.mock("@/lib/email/templates/password-reset", () => ({
  PasswordResetEmail: vi.fn(() => null),
}));
vi.mock("@/lib/email/templates/subscription-confirmed", () => ({
  SubscriptionConfirmedEmail: vi.fn(() => null),
}));
vi.mock("@/lib/email/templates/payment-receipt", () => ({
  PaymentReceiptEmail: vi.fn(() => null),
}));
vi.mock("@/lib/email/templates/trial-expiring", () => ({
  TrialExpiringEmail: vi.fn(() => null),
}));
vi.mock("@/lib/email/templates/contact-notification", () => ({
  ContactNotificationEmail: vi.fn(() => null),
}));
vi.mock("@/lib/email/templates/purchase-confirmation", () => ({
  PurchaseConfirmationEmail: vi.fn(() => null),
}));

// =============================================================================
// TESTS
// =============================================================================

describe("Email Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  // ---------------------------------------------------------------------------
  // sendEmail
  // ---------------------------------------------------------------------------

  describe("sendEmail", () => {
    it("should send email via provider and return success", async () => {
      vi.stubEnv("POSTMARK_API_KEY", "test_postmark_key");
      vi.stubEnv("EMAIL_PROVIDER", "postmark");

      mockPostmarkSend.mockResolvedValue({ success: true, id: "msg_123" });

      const { sendEmail } = await import("@/lib/email");
      const result = await sendEmail({
        to: "user@example.com",
        subject: "Test Subject",
        html: "<h1>Hello</h1>",
      });

      expect(result.success).toBe(true);
      expect(mockPostmarkSend).toHaveBeenCalledWith(
        expect.objectContaining({
          to: "user@example.com",
          subject: "Test Subject",
        }),
      );
    });

    it("should return error on provider failure", async () => {
      vi.stubEnv("POSTMARK_API_KEY", "test_postmark_key");
      vi.stubEnv("EMAIL_PROVIDER", "postmark");

      mockPostmarkSend.mockRejectedValue(new Error("Provider rate limited"));

      const { sendEmail } = await import("@/lib/email");
      const result = await sendEmail({
        to: "user@example.com",
        subject: "Test",
        html: "Hi",
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe("Provider rate limited");
    });

    it("should return error when EMAIL_PROVIDER is invalid", async () => {
      vi.stubEnv("EMAIL_PROVIDER", "typo-provider");
      vi.stubEnv("POSTMARK_API_KEY", "test_postmark_key");

      const { sendEmail } = await import("@/lib/email");
      const result = await sendEmail({
        to: "user@example.com",
        subject: "Test",
        html: "Hi",
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain("Unknown EMAIL_PROVIDER");
      expect(mockPostmarkSend).not.toHaveBeenCalled();
    });

    it("should fall back from unconfigured SendGrid to Resend before Postmark", async () => {
      vi.stubEnv("EMAIL_PROVIDER", "sendgrid");
      vi.stubEnv("SENDGRID_API_KEY", "");
      vi.stubEnv("RESEND_API_KEY", "test_resend_key");
      vi.stubEnv("POSTMARK_API_KEY", "test_postmark_key");

      mockResendSend.mockResolvedValue({ success: true, id: "resend_123" });

      const { sendEmail } = await import("@/lib/email");
      const result = await sendEmail({
        to: "user@example.com",
        subject: "Test",
        html: "Hi",
      });

      expect(result).toEqual({ success: true, id: "resend_123" });
      expect(mockResendSend).toHaveBeenCalledOnce();
      expect(mockPostmarkSend).not.toHaveBeenCalled();
    });

    it("should return error when no provider is configured", async () => {
      vi.stubEnv("POSTMARK_API_KEY", "");
      vi.stubEnv("RESEND_API_KEY", "");
      vi.stubEnv("EMAIL_PROVIDER", "");

      const { sendEmail } = await import("@/lib/email");
      const result = await sendEmail({
        to: "user@example.com",
        subject: "Test",
        html: "Hi",
      });

      // sendEmail catches the error and returns failure
      expect(result.success).toBe(false);
      expect(result.error).toContain("No email provider");
    });
  });
});
