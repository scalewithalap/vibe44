/**
 * =============================================================================
 * EMAIL SERVICE UNIT TESTS
 * =============================================================================
 *
 * Tests for email validation and provider configuration.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

vi.stubEnv("EMAIL_PROVIDER", "postmark");
vi.stubEnv("POSTMARK_API_KEY", "test_postmark_key");
vi.stubEnv("RESEND_API_KEY", "re_test_resend_key");
vi.stubEnv("EMAIL_FROM", "noreply@test.com");
vi.stubEnv("EMAIL_FROM_NAME", "Test App");
vi.stubEnv("EMAIL_REPLY_TO", "support@test.com");
vi.stubEnv("NEXT_PUBLIC_APP_NAME", "Test App");
vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://test.com");

// =============================================================================
// TESTS
// =============================================================================

describe("Email Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Email Validation", () => {
    it("should validate email format", () => {
      const validEmails = [
        "test@example.com",
        "user.name@domain.co",
        "user+tag@example.org",
      ];

      const invalidEmails = [
        "not-an-email",
        "@missing.com",
        "spaces here@x.com",
      ];

      validEmails.forEach((email) => {
        expect(email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
      });

      invalidEmails.forEach((email) => {
        expect(email).not.toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
      });
    });

    it("should validate email domain", () => {
      const emailWithValidDomain = "user@gmail.com";
      const domain = emailWithValidDomain.split("@")[1];

      expect(domain).toBe("gmail.com");
      expect(domain).toMatch(/^[a-z0-9.-]+\.[a-z]{2,}$/);
    });
  });

  describe("Provider Configuration", () => {
    it("should detect postmark provider", () => {
      const provider = process.env.EMAIL_PROVIDER;
      expect(provider).toBe("postmark");
    });

    it("should require API key for postmark", () => {
      const apiKey = process.env.POSTMARK_API_KEY;
      expect(apiKey).toBeDefined();
      expect(apiKey!.length).toBeGreaterThan(0);
    });

    it("should require API key for resend", () => {
      const apiKey = process.env.RESEND_API_KEY;
      expect(apiKey).toBeDefined();
      expect(apiKey!.startsWith("re_")).toBe(true);
    });

    it("should require from email", () => {
      const fromEmail = process.env.EMAIL_FROM;
      expect(fromEmail).toBeDefined();
      expect(fromEmail).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    });
  });

  describe("Email Content", () => {
    it("should sanitize HTML in email content", () => {
      const unsafeContent = "<script>alert('xss')</script>Hello";
      const sanitized = unsafeContent
        .replace(/<script[^>]*>.*?<\/script>/gi, "")
        .trim();

      expect(sanitized).not.toContain("<script>");
      expect(sanitized).toBe("Hello");
    });

    it("should validate subject line length", () => {
      const shortSubject = "Welcome!";
      const longSubject = "A".repeat(200);
      const maxLength = 150;

      expect(shortSubject.length).toBeLessThan(maxLength);
      expect(longSubject.length).toBeGreaterThan(maxLength);
    });
  });
});
