/**
 * =============================================================================
 * QSTASH SIGNATURE VERIFICATION UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/qstash/receiver.ts — verifyQStashSignature & isReceiverConfigured.
 * Mocks the @upstash/qstash Receiver class to validate signature handling.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Mock the @upstash/qstash module with a proper class constructor
const mockVerify = vi.fn();

vi.mock("@upstash/qstash", () => {
  return {
    Receiver: class MockReceiver {
      verify = mockVerify;
    },
  };
});

describe("QStash receiver", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
    mockVerify.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  // ===========================================================================
  // isReceiverConfigured()
  // ===========================================================================

  describe("isReceiverConfigured", () => {
    it("should return true when both signing keys are set", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "key1");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "key2");
      const { isReceiverConfigured } = await import("@/lib/qstash/receiver");
      expect(isReceiverConfigured()).toBe(true);
    });

    it("should return false when current signing key is missing", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "key2");
      const { isReceiverConfigured } = await import("@/lib/qstash/receiver");
      expect(isReceiverConfigured()).toBe(false);
    });

    it("should return false when next signing key is missing", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "key1");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "");
      const { isReceiverConfigured } = await import("@/lib/qstash/receiver");
      expect(isReceiverConfigured()).toBe(false);
    });

    it("should return false when both signing keys are missing", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "");
      const { isReceiverConfigured } = await import("@/lib/qstash/receiver");
      expect(isReceiverConfigured()).toBe(false);
    });
  });

  // ===========================================================================
  // verifyQStashSignature()
  // ===========================================================================

  describe("verifyQStashSignature", () => {
    function makeRequest(
      body: string,
      headers: Record<string, string> = {},
    ): Request {
      return new Request("https://example.com/api/cron", {
        method: "POST",
        body,
        headers,
      });
    }

    it("should return false when upstash-signature header is missing", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "key1");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "key2");
      const { verifyQStashSignature } = await import("@/lib/qstash/receiver");
      const req = makeRequest("{}");
      const result = await verifyQStashSignature(req);
      expect(result).toBe(false);
    });

    it("should return true when signature is valid", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "key1");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "key2");
      mockVerify.mockResolvedValueOnce(true);
      const { verifyQStashSignature } = await import("@/lib/qstash/receiver");
      const req = makeRequest("{}", {
        "upstash-signature": "valid-sig",
      });
      const result = await verifyQStashSignature(req);
      expect(result).toBe(true);
      expect(mockVerify).toHaveBeenCalledWith({
        signature: "valid-sig",
        body: "{}",
      });
    });

    it("should return false when signature verification throws", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "key1");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "key2");
      mockVerify.mockRejectedValueOnce(new Error("Invalid signature"));
      const { verifyQStashSignature } = await import("@/lib/qstash/receiver");
      const req = makeRequest("{}", {
        "upstash-signature": "invalid-sig",
      });
      const result = await verifyQStashSignature(req);
      expect(result).toBe(false);
    });

    it("should return false when receiver verify returns false", async () => {
      vi.stubEnv("QSTASH_CURRENT_SIGNING_KEY", "key1");
      vi.stubEnv("QSTASH_NEXT_SIGNING_KEY", "key2");
      mockVerify.mockResolvedValueOnce(false);
      const { verifyQStashSignature } = await import("@/lib/qstash/receiver");
      const req = makeRequest("{}", {
        "upstash-signature": "bad-sig",
      });
      const result = await verifyQStashSignature(req);
      expect(result).toBe(false);
    });
  });
});
