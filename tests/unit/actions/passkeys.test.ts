/**
 * =============================================================================
 * PASSKEYS ACTIONS UNIT TESTS
 * =============================================================================
 *
 * Tests for app/actions/passkeys.ts server actions.
 * Mocks Supabase, DB, and i18n.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://test.supabase.co");
vi.stubEnv("SUPABASE_SECRET_KEY", "test_secret_key");
vi.stubEnv(
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test",
);

// Mock cookies
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    getAll: vi.fn().mockReturnValue([]),
    set: vi.fn(),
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

// Mock Supabase client
const mockGetUser = vi.fn();
vi.mock("@/lib/auth/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: {
      getUser: () => mockGetUser(),
    },
  }),
}));

// Mock DB
const mockDbSelect = vi.fn();
const mockDbUpdate = vi.fn();
const mockDbDelete = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    select: (...args: unknown[]) => mockDbSelect(...args),
    update: (...args: unknown[]) => mockDbUpdate(...args),
    delete: (...args: unknown[]) => mockDbDelete(...args),
  },
}));

// Mock schema
vi.mock("@/lib/db/schema", () => ({
  passkeys: {
    id: "id",
    userId: "userId",
    friendlyName: "friendlyName",
    deviceType: "deviceType",
    backedUp: "backedUp",
    createdAt: "createdAt",
    lastUsedAt: "lastUsedAt",
  },
}));

// Mock drizzle-orm operators
vi.mock("drizzle-orm", () => ({
  eq: vi.fn((...args: unknown[]) => ({ type: "eq", args })),
  and: vi.fn((...args: unknown[]) => ({ type: "and", args })),
}));

// =============================================================================
// TESTS
// =============================================================================

describe("Passkeys Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  // ---------------------------------------------------------------------------
  // listPasskeys
  // ---------------------------------------------------------------------------

  describe("listPasskeys", () => {
    it("should return empty array when unauthenticated", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const { listPasskeys } = await import("@/app/actions/passkeys");
      const result = await listPasskeys();

      expect(result).toEqual([]);
    });

    it("should return mapped passkey data for authenticated user", async () => {
      const now = new Date("2024-01-15T12:00:00Z");
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user_123", email: "test@example.com" } },
        error: null,
      });

      mockDbSelect.mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([
            {
              id: "pk_1",
              friendlyName: "MacBook Pro",
              deviceType: "platform",
              backedUp: true,
              createdAt: now,
              lastUsedAt: now,
            },
          ]),
        }),
      });

      const { listPasskeys } = await import("@/app/actions/passkeys");
      const result = await listPasskeys();

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: "pk_1",
        friendlyName: "MacBook Pro",
        deviceType: "platform",
        backedUp: true,
        createdAt: now.toISOString(),
        lastUsedAt: now.toISOString(),
      });
    });
  });

  // ---------------------------------------------------------------------------
  // renamePasskey
  // ---------------------------------------------------------------------------

  describe("renamePasskey", () => {
    it("should reject unauthenticated users", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const { renamePasskey } = await import("@/app/actions/passkeys");
      const result = await renamePasskey("pk_1", "New Name");

      expect(result).toEqual({ success: false, error: "notAuthenticated" });
    });

    it("should reject names exceeding 100 characters", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user_123" } },
        error: null,
      });

      const { renamePasskey } = await import("@/app/actions/passkeys");
      const longName = "A".repeat(101);
      const result = await renamePasskey("pk_1", longName);

      expect(result).toEqual({ success: false, error: "passkeyNameLength" });
    });

    it("should reject empty names", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user_123" } },
        error: null,
      });

      const { renamePasskey } = await import("@/app/actions/passkeys");
      const result = await renamePasskey("pk_1", "   ");

      expect(result).toEqual({ success: false, error: "passkeyNameLength" });
    });

    it("should rename passkey on success", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user_123" } },
        error: null,
      });

      mockDbUpdate.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ id: "pk_1" }]),
          }),
        }),
      });

      const { renamePasskey } = await import("@/app/actions/passkeys");
      const result = await renamePasskey("pk_1", "My YubiKey");

      expect(result).toEqual({ success: true });
    });

    it("should return error when passkey not found", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user_123" } },
        error: null,
      });

      mockDbUpdate.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([]),
          }),
        }),
      });

      const { renamePasskey } = await import("@/app/actions/passkeys");
      const result = await renamePasskey("pk_nonexistent", "My Key");

      expect(result).toEqual({ success: false, error: "passkeyNotFound" });
    });
  });

  // ---------------------------------------------------------------------------
  // deletePasskey
  // ---------------------------------------------------------------------------

  describe("deletePasskey", () => {
    it("should reject unauthenticated users", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const { deletePasskey } = await import("@/app/actions/passkeys");
      const result = await deletePasskey("pk_1");

      expect(result).toEqual({ success: false, error: "notAuthenticated" });
    });

    it("should delete passkey on success", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user_123" } },
        error: null,
      });

      mockDbDelete.mockReturnValue({
        where: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ id: "pk_1" }]),
        }),
      });

      const { deletePasskey } = await import("@/app/actions/passkeys");
      const result = await deletePasskey("pk_1");

      expect(result).toEqual({ success: true });
    });

    it("should return error when passkey not found or not owned", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user_123" } },
        error: null,
      });

      mockDbDelete.mockReturnValue({
        where: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([]),
        }),
      });

      const { deletePasskey } = await import("@/app/actions/passkeys");
      const result = await deletePasskey("pk_other_user");

      expect(result).toEqual({ success: false, error: "passkeyNotFound" });
    });
  });
});
