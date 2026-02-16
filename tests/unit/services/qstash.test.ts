/**
 * =============================================================================
 * QSTASH RECEIVER UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/qstash/receiver.ts — verifyQStashSignature,
 * parseVerifiedBody, isReceiverConfigured.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

const mockVerify = vi.fn();

vi.mock("@upstash/qstash", () => {
  // Must use `function` (not arrow) so it can be instantiated with `new`
  const Receiver = function (this: unknown) {
    return {
      verify: (...args: unknown[]) => mockVerify(...args),
    };
  };
  return { Receiver };
});

// =============================================================================
// TESTS
// =============================================================================

describe("QStash Receiver", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  // ---------------------------------------------------------------------------
  // isReceiverConfigured
  // ---------------------------------------------------------------------------

  describe("isReceiverConfigured", () => {
    it("should return true when both signing keys are set", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "qsk_current_test");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "qsk_next_test");

      const { isReceiverConfigured } = await import("@/lib/qstash/receiver");
      expect(isReceiverConfigured()).toBe(true);
    });

    it("should return false when current signing key is missing", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "qsk_next_test");

      const { isReceiverConfigured } = await import("@/lib/qstash/receiver");
      expect(isReceiverConfigured()).toBe(false);
    });

    it("should return false when next signing key is missing", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "qsk_current_test");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "");

      const { isReceiverConfigured } = await import("@/lib/qstash/receiver");
      expect(isReceiverConfigured()).toBe(false);
    });

    it("should return false when both keys are missing", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "");

      const { isReceiverConfigured } = await import("@/lib/qstash/receiver");
      expect(isReceiverConfigured()).toBe(false);
    });
  });

  // ---------------------------------------------------------------------------
  // verifyQStashSignature
  // ---------------------------------------------------------------------------

  describe("verifyQStashSignature", () => {
    it("should return false when upstash-signature header is missing", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "qsk_current_test");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "qsk_next_test");

      const request = new Request("https://test.com/api/cron", {
        method: "POST",
        body: '{"type":"cron"}',
      });

      const { verifyQStashSignature } = await import("@/lib/qstash/receiver");
      const result = await verifyQStashSignature(request);

      expect(result).toBe(false);
      expect(mockVerify).not.toHaveBeenCalled();
    });

    it("should return true when signature is valid", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "qsk_current_test");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "qsk_next_test");

      mockVerify.mockResolvedValue(true);

      const request = new Request("https://test.com/api/cron", {
        method: "POST",
        body: '{"type":"cron"}',
        headers: {
          "upstash-signature": "valid_signature_123",
        },
      });

      const { verifyQStashSignature } = await import("@/lib/qstash/receiver");
      const result = await verifyQStashSignature(request);

      expect(result).toBe(true);
      expect(mockVerify).toHaveBeenCalledWith({
        signature: "valid_signature_123",
        body: '{"type":"cron"}',
      });
    });

    it("should return false when receiver throws", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "qsk_current_test");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "qsk_next_test");

      mockVerify.mockRejectedValue(new Error("Invalid signature"));

      const request = new Request("https://test.com/api/cron", {
        method: "POST",
        body: '{"type":"cron"}',
        headers: {
          "upstash-signature": "invalid_sig",
        },
      });

      const { verifyQStashSignature } = await import("@/lib/qstash/receiver");
      const result = await verifyQStashSignature(request);

      expect(result).toBe(false);
    });
  });

  // ---------------------------------------------------------------------------
  // parseVerifiedBody
  // ---------------------------------------------------------------------------

  describe("parseVerifiedBody", () => {
    it("should return null when signature is missing", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "qsk_current_test");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "qsk_next_test");

      const request = new Request("https://test.com/api/cron", {
        method: "POST",
        body: '{"type":"cron"}',
      });

      const { parseVerifiedBody } = await import("@/lib/qstash/receiver");
      const result = await parseVerifiedBody(request);

      expect(result).toBeNull();
    });

    it("should return parsed body on valid signature", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "qsk_current_test");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "qsk_next_test");

      mockVerify.mockResolvedValue(true);

      const payload = { type: "usage_reset", userId: "user_123" };
      const request = new Request("https://test.com/api/cron", {
        method: "POST",
        body: JSON.stringify(payload),
        headers: {
          "upstash-signature": "valid_sig_456",
        },
      });

      const { parseVerifiedBody } = await import("@/lib/qstash/receiver");
      const result = await parseVerifiedBody<typeof payload>(request);

      expect(result).not.toBeNull();
      expect(result!.body).toEqual(payload);
      expect(result!.raw).toBe(JSON.stringify(payload));
    });

    it("should return null on invalid signature", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "qsk_current_test");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "qsk_next_test");

      mockVerify.mockResolvedValue(false);

      const request = new Request("https://test.com/api/cron", {
        method: "POST",
        body: '{"type":"cron"}',
        headers: {
          "upstash-signature": "bad_sig",
        },
      });

      const { parseVerifiedBody } = await import("@/lib/qstash/receiver");
      const result = await parseVerifiedBody(request);

      expect(result).toBeNull();
    });
  });
});
