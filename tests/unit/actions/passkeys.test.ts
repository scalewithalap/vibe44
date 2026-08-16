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
    get: vi.fn().mockReturnValue(undefined),
    getAll: vi.fn().mockReturnValue([]),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

// Mock next-intl
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockResolvedValue((key: string) => key),
}));

const mockRevalidatePath = vi.fn();
const mockRevalidateTag = vi.fn();
vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args),
  revalidateTag: (...args: unknown[]) => mockRevalidateTag(...args),
}));

vi.mock("@/lib/config/cache", () => ({
  CACHE_TAGS: {
    user: "user",
  },
}));

// Mock Sentry
vi.mock("@/lib/system/sentry", () => ({
  captureError: vi.fn(),
}));

// Mock auth server — passkeys.ts imports requireUser/getUser directly
const mockGetUser = vi.fn();
const mockRequireUser = vi.fn();
vi.mock("@/lib/auth/server", () => ({
  getUser: (...args: unknown[]) => mockGetUser(...args),
  requireUser: (...args: unknown[]) => mockRequireUser(...args),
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
const mockDbInsert = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    select: (...args: unknown[]) => mockDbSelect(...args),
    update: (...args: unknown[]) => mockDbUpdate(...args),
    delete: (...args: unknown[]) => mockDbDelete(...args),
    insert: (...args: unknown[]) => mockDbInsert(...args),
  },
}));

mockDbInsert.mockReturnValue({
  values: vi.fn().mockResolvedValue([{ id: "pk_1" }]),
});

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
  activityLogs: {
    id: "id",
    userId: "userId",
    action: "action",
    description: "description",
    metadata: "metadata",
    createdAt: "createdAt",
    ipAddress: "ipAddress",
    userAgent: "userAgent",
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
  const passkeyId = "11111111-1111-4111-8111-111111111111";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  // ---------------------------------------------------------------------------
  // listPasskeys
  // ---------------------------------------------------------------------------

  describe("listPasskeys", () => {
    it("should return empty array when unauthenticated", async () => {
      mockGetUser.mockResolvedValue(null);

      const { listPasskeys } = await import("@/app/actions/passkeys");
      const result = await listPasskeys();

      expect(result).toEqual([]);
    });

    it("should return mapped passkey data for authenticated user", async () => {
      const now = new Date("2024-01-15T12:00:00Z");
      mockGetUser.mockResolvedValue({
        id: "user_123",
        email: "test@example.com",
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
      mockRequireUser.mockRejectedValue(new Error("Authentication required"));

      const { renamePasskey } = await import("@/app/actions/passkeys");
      const result = await renamePasskey(passkeyId, "New Name");

      expect(result).toEqual({ success: false, error: "passkeyRenameError" });
    });

    it("should reject names exceeding 100 characters", async () => {
      mockRequireUser.mockResolvedValue({ id: "user_123" });

      const { renamePasskey } = await import("@/app/actions/passkeys");
      const longName = "A".repeat(101);
      const result = await renamePasskey(passkeyId, longName);

      expect(result).toEqual({ success: false, error: "passkeyNameLength" });
    });

    it("should reject empty names", async () => {
      mockRequireUser.mockResolvedValue({ id: "user_123" });

      const { renamePasskey } = await import("@/app/actions/passkeys");
      const result = await renamePasskey(passkeyId, "   ");

      expect(result).toEqual({ success: false, error: "passkeyNameLength" });
    });

    it("should reject invalid passkey ids", async () => {
      mockRequireUser.mockResolvedValue({ id: "user_123" });

      const { renamePasskey } = await import("@/app/actions/passkeys");
      const result = await renamePasskey("pk_1", "New Name");

      expect(result).toEqual({ success: false, error: "invalidInput" });
    });

    it("should rename passkey on success", async () => {
      mockRequireUser.mockResolvedValue({ id: "user_123" });

      mockDbUpdate.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ id: "pk_1" }]),
          }),
        }),
      });

      const { renamePasskey } = await import("@/app/actions/passkeys");
      const result = await renamePasskey(passkeyId, "My YubiKey");

      expect(result).toEqual({ success: true });
      expect(mockRevalidatePath).toHaveBeenCalledWith("/dashboard/settings");
      expect(mockRevalidateTag).toHaveBeenCalledWith("user", "max");
    });

    it("should return error when passkey not found", async () => {
      mockRequireUser.mockResolvedValue({ id: "user_123" });

      mockDbUpdate.mockReturnValue({
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([]),
          }),
        }),
      });

      const { renamePasskey } = await import("@/app/actions/passkeys");
      const result = await renamePasskey(passkeyId, "My Key");

      expect(result).toEqual({ success: false, error: "passkeyNotFound" });
    });
  });

  // ---------------------------------------------------------------------------
  // deletePasskey
  // ---------------------------------------------------------------------------

  describe("deletePasskey", () => {
    it("should reject unauthenticated users", async () => {
      mockRequireUser.mockRejectedValue(new Error("Authentication required"));

      const { deletePasskey } = await import("@/app/actions/passkeys");
      const result = await deletePasskey(passkeyId);

      expect(result).toEqual({ success: false, error: "passkeyDeleteError" });
    });

    it("should delete passkey on success", async () => {
      mockRequireUser.mockResolvedValue({ id: "user_123" });

      mockDbDelete.mockReturnValue({
        where: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ id: "pk_1" }]),
        }),
      });

      const { deletePasskey } = await import("@/app/actions/passkeys");
      const result = await deletePasskey(passkeyId);

      expect(result).toEqual({ success: true });
      expect(mockRevalidatePath).toHaveBeenCalledWith("/dashboard/settings");
      expect(mockRevalidateTag).toHaveBeenCalledWith("user", "max");
    });

    it("should reject invalid passkey ids", async () => {
      mockRequireUser.mockResolvedValue({ id: "user_123" });

      const { deletePasskey } = await import("@/app/actions/passkeys");
      const result = await deletePasskey("pk_1");

      expect(result).toEqual({ success: false, error: "invalidInput" });
    });

    it("should return error when passkey not found or not owned", async () => {
      mockRequireUser.mockResolvedValue({ id: "user_123" });

      mockDbDelete.mockReturnValue({
        where: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([]),
        }),
      });

      const { deletePasskey } = await import("@/app/actions/passkeys");
      const result = await deletePasskey(passkeyId);

      expect(result).toEqual({ success: false, error: "passkeyNotFound" });
    });
  });
});
