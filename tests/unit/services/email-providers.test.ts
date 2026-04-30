/**
 * =============================================================================
 * EMAIL PROVIDER UNIT TESTS
 * =============================================================================
 *
 * Provider-specific regressions for SDK request mapping.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

const mockResendBatchSend = vi.fn();
const mockPostmarkSendEmailBatch = vi.fn();

// Constructor mocks keep these tests at the SDK boundary: they verify the exact
// payload sent to each official client without opening network connections.
vi.mock("resend", () => {
  const Resend = function (this: unknown) {
    return {
      batch: {
        send: (...args: unknown[]) => mockResendBatchSend(...args),
      },
      emails: {
        send: vi.fn(),
      },
    };
  };
  return { Resend };
});

vi.mock("postmark", () => {
  const ServerClient = function (this: unknown) {
    return {
      sendEmail: vi.fn(),
      sendEmailBatch: (...args: unknown[]) => mockPostmarkSendEmailBatch(...args),
    };
  };
  return { ServerClient };
});

// PostmarkProvider may render React Email components before batching; the test
// only cares about provider payload mapping, so rendering is deterministic.
vi.mock("react-email", () => ({
  render: vi.fn(async () => "<p>rendered</p>"),
}));

describe("Email provider SDK request mapping", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("preserves cc, bcc, and custom headers in Resend batch sends", async () => {
    vi.stubEnv("RESEND_API_KEY", "test_resend_key");
    vi.stubEnv("EMAIL_FROM", "noreply@example.com");
    vi.stubEnv("EMAIL_FROM_NAME", "Vibe44");
    mockResendBatchSend.mockResolvedValue({
      data: { data: [{ id: "resend_1" }] },
      error: null,
    });

    const { ResendProvider } = await import("@/lib/email/providers/resend");
    const provider = new ResendProvider();

    const result = await provider.sendBatch([
      {
        to: "user@example.com",
        subject: "Test",
        html: "<p>Hello</p>",
        cc: "cc@example.com",
        bcc: ["bcc@example.com"],
        headers: { "X-Test": "1" },
      },
    ]);

    expect(result).toEqual([{ success: true, id: "resend_1" }]);
    expect(mockResendBatchSend).toHaveBeenCalledWith([
      expect.objectContaining({
        cc: ["cc@example.com"],
        bcc: ["bcc@example.com"],
        headers: { "X-Test": "1" },
      }),
    ]);
  });

  it("uses the official Postmark SDK and preserves batch metadata", async () => {
    vi.stubEnv("POSTMARK_API_KEY", "test_postmark_key");
    vi.stubEnv("EMAIL_FROM", "noreply@example.com");
    vi.stubEnv("EMAIL_FROM_NAME", "Vibe44");
    mockPostmarkSendEmailBatch.mockResolvedValue([
      { ErrorCode: 0, MessageID: "postmark_1", Message: "OK" },
    ]);

    const { PostmarkProvider } = await import("@/lib/email/providers/postmark");
    const provider = new PostmarkProvider();

    const result = await provider.sendBatch([
      {
        to: "user@example.com",
        subject: "Test",
        html: "<p>Hello</p>",
        cc: "cc@example.com",
        bcc: ["bcc@example.com"],
        headers: { "X-Test": "1" },
        tags: [{ name: "type", value: "welcome" }],
      },
    ]);

    expect(result).toEqual([{ success: true, id: "postmark_1" }]);
    expect(mockPostmarkSendEmailBatch).toHaveBeenCalledWith([
      expect.objectContaining({
        From: "Vibe44 <noreply@example.com>",
        To: "user@example.com",
        Cc: "cc@example.com",
        Bcc: "bcc@example.com",
        Headers: [{ Name: "X-Test", Value: "1" }],
        Tag: "welcome",
        MessageStream: "outbound",
      }),
    ]);
  });
});
