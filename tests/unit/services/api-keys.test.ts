/**
 * =============================================================================
 * API KEYS SERVICE UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/api-keys/index.ts — generateApiKey, hashApiKey, validateApiKey.
 * generateApiKey and hashApiKey are pure crypto functions tested directly.
 * validateApiKey requires DB mocking.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

// Mock DB for validateApiKey
const mockDbSelect = vi.fn();
const mockDbUpdate = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    select: (...args: unknown[]) => mockDbSelect(...args),
    update: (...args: unknown[]) => mockDbUpdate(...args),
  },
}));

// Mock schema
vi.mock("@/lib/db/schema", () => ({
  apiKeys: {
    id: "id",
    keyHash: "keyHash",
    keyPrefix: "keyPrefix",
    isActive: "isActive",
    userId: "userId",
    scopes: "scopes",
    expiresAt: "expiresAt",
    lastUsedAt: "lastUsedAt",
    usageCount: "usageCount",
  },
}));

// Mock drizzle-orm
vi.mock("drizzle-orm", () => ({
  eq: vi.fn((...args: unknown[]) => ({ type: "eq", args })),
  and: vi.fn((...args: unknown[]) => ({ type: "and", args })),
  sql: Object.assign(
    (strings: TemplateStringsArray, ...values: unknown[]) => ({
      type: "sql",
      strings: Array.from(strings),
      values,
    }),
    { raw: vi.fn() },
  ),
}));

// =============================================================================
// TESTS
// =============================================================================

describe("API Keys Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  // ---------------------------------------------------------------------------
  // generateApiKey (pure crypto)
  // ---------------------------------------------------------------------------

  describe("generateApiKey", () => {
    it("should generate a key starting with sk_live_", async () => {
      const { generateApiKey } = await import("@/lib/api-keys");
      const { key } = generateApiKey();

      expect(key).toMatch(/^sk_live_/);
    });

    it("should generate a full key of correct length (sk_live_ + 64 hex chars)", async () => {
      const { generateApiKey } = await import("@/lib/api-keys");
      const { key } = generateApiKey();

      // sk_live_ (8 chars) + 64 hex chars = 72 total
      expect(key).toHaveLength(72);
    });

    it("should generate prefix as first 13 chars of key and last 5 chars", async () => {
      const { generateApiKey } = await import("@/lib/api-keys");
      const { key, keyPrefix } = generateApiKey();

      expect(keyPrefix).toBe(
        `${key.substring(0, 13)}......${key.substring(key.length - 5)}`,
      );
    });

    it("should generate deterministic hash from the key", async () => {
      const { generateApiKey, hashApiKey } = await import("@/lib/api-keys");
      const { key, keyHash } = generateApiKey();

      // Re-hash should produce same result
      expect(hashApiKey(key)).toBe(keyHash);
    });

    it("should generate unique keys on each call", async () => {
      const { generateApiKey } = await import("@/lib/api-keys");
      const key1 = generateApiKey();
      const key2 = generateApiKey();

      expect(key1.key).not.toBe(key2.key);
      expect(key1.keyHash).not.toBe(key2.keyHash);
    });
  });

  // ---------------------------------------------------------------------------
  // hashApiKey (pure crypto)
  // ---------------------------------------------------------------------------

  describe("hashApiKey", () => {
    it("should produce 64-char hex string", async () => {
      const { hashApiKey } = await import("@/lib/api-keys");
      const hash = hashApiKey("sk_test123");

      expect(hash).toMatch(/^[0-9a-f]{64}$/);
    });

    it("should be deterministic", async () => {
      const { hashApiKey } = await import("@/lib/api-keys");
      const hash1 = hashApiKey("sk_test123");
      const hash2 = hashApiKey("sk_test123");

      expect(hash1).toBe(hash2);
    });

    it("should produce different hashes for different keys", async () => {
      const { hashApiKey } = await import("@/lib/api-keys");
      const hash1 = hashApiKey("sk_key_aaa");
      const hash2 = hashApiKey("sk_key_bbb");

      expect(hash1).not.toBe(hash2);
    });
  });

  // ---------------------------------------------------------------------------
  // validateApiKey (requires DB)
  // ---------------------------------------------------------------------------

  describe("validateApiKey", () => {
    it("should return userId and scopes for valid key", async () => {
      const futureDate = new Date(Date.now() + 86400000); // tomorrow

      mockDbSelect.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([
            {
              id: "key_1",
              userId: "user_123",
              scopes: "read,write",
              expiresAt: futureDate,
              usageCount: 5,
            },
          ]),
        }),
      });

      // Fire-and-forget update
      mockDbUpdate.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      const { validateApiKey } = await import("@/lib/api-keys");
      const result = await validateApiKey(
        "sk_live_test_valid_key_here_00000000000000000000000000000000000000000000",
      );

      expect(result).toEqual({
        userId: "user_123",
        scopes: "read,write",
      });
    });

    it("should return null for invalid/unknown key", async () => {
      mockDbSelect.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([]),
        }),
      });

      const { validateApiKey } = await import("@/lib/api-keys");
      const result = await validateApiKey(
        "sk_live_invalid_key_does_not_exist_0000000000000000000000000000000000000",
      );

      expect(result).toBeNull();
    });

    it("should return null for expired key", async () => {
      const pastDate = new Date(Date.now() - 86400000); // yesterday

      mockDbSelect.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([
            {
              id: "key_expired",
              userId: "user_123",
              scopes: "read",
              expiresAt: pastDate,
              usageCount: 10,
            },
          ]),
        }),
      });

      const { validateApiKey } = await import("@/lib/api-keys");
      const result = await validateApiKey(
        "sk_live_expired_key_test_000000000000000000000000000000000000000000000000",
      );

      expect(result).toBeNull();
    });

    it("should update lastUsedAt and usageCount on valid key", async () => {
      mockDbSelect.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([
            {
              id: "key_1",
              userId: "user_123",
              scopes: "read",
              expiresAt: null, // no expiration
              usageCount: 3,
            },
          ]),
        }),
      });

      const mockSetWhere = vi.fn().mockResolvedValue([]);
      const mockSet = vi.fn().mockReturnValue({ where: mockSetWhere });
      mockDbUpdate.mockReturnValue({ set: mockSet });

      const { validateApiKey } = await import("@/lib/api-keys");
      await validateApiKey(
        "sk_live_valid_active_key_000000000000000000000000000000000000000000000000",
      );

      expect(mockDbUpdate).toHaveBeenCalled();
      expect(mockSet).toHaveBeenCalledWith(
        expect.objectContaining({
          usageCount: expect.objectContaining({ type: "sql" }),
        }),
      );
    });
  });
});
