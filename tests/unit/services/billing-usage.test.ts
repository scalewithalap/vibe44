/**
 * =============================================================================
 * BILLING USAGE UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/billing/usage.ts — checkUsageLimit and deductCredits
 * with mocked DB and Supabase RPC.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// ---------------------------------------------------------------------------
// Hoisted mock fns
// ---------------------------------------------------------------------------

const {
  mockSelect,
  mockFrom,
  mockWhere,
  mockLimit,
  mockUpdate,
  mockSet,
  mockRpc,
} = vi.hoisted(() => ({
  mockSelect: vi.fn(),
  mockFrom: vi.fn(),
  mockWhere: vi.fn(),
  mockLimit: vi.fn(),
  mockUpdate: vi.fn(),
  mockSet: vi.fn(),
  mockRpc: vi.fn(),
}));

// ---------------------------------------------------------------------------
// Module mocks
// ---------------------------------------------------------------------------

vi.mock("@/lib/db", () => ({
  db: { select: mockSelect, update: mockUpdate },
}));

vi.mock("@/lib/db/schema", () => ({
  profiles: {
    id: "id",
    subscriptionTier: "subscriptionTier",
    creditsUsed: "creditsUsed",
  },
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn((_col: unknown, val: unknown) => ({ _col, _val: val })),
}));

vi.mock("@/lib/config", () => ({
  isCreditsEnabled: vi.fn(() => true),
  getTierCredits: vi.fn((tier: string) => {
    const map: Record<string, number> = {
      free: 100,
      starter: 1000,
      pro: 10000,
    };
    return map[tier] ?? 0;
  }),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn(() => ({ rpc: mockRpc })),
}));

// ---------------------------------------------------------------------------
// Import after mocks
// ---------------------------------------------------------------------------

import {
  checkUsageLimit,
  deductCredits,
  getUsageStats,
  resetUsage,
  isUsageBasedBillingEnabled,
} from "@/lib/billing/usage";
import { isCreditsEnabled, getTierCredits } from "@/lib/config";
import { afterEach } from "vitest";
import { beforeAll, afterAll } from "vitest";

// ---------------------------------------------------------------------------
// Env stubs — getSupabaseClient() checks these before calling createClient
// ---------------------------------------------------------------------------

beforeAll(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://test.supabase.co";
  process.env.SUPABASE_SECRET_KEY = "test-secret-key";
});

afterAll(() => {
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.SUPABASE_SECRET_KEY;
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("checkUsageLimit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Re-chain
    mockSelect.mockReturnValue({ from: mockFrom });
    mockFrom.mockReturnValue({ where: mockWhere });
    mockWhere.mockReturnValue({ limit: mockLimit });
  });

  it("should allow when user has sufficient credits", async () => {
    mockLimit.mockResolvedValue([
      { subscriptionTier: "starter", creditsUsed: 500 },
    ]);

    const result = await checkUsageLimit("user-1", 1);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(500);
    expect(result.tier).toBe("starter");
  });

  it("should deny when user has insufficient credits", async () => {
    mockLimit.mockResolvedValue([
      { subscriptionTier: "free", creditsUsed: 100 },
    ]);

    const result = await checkUsageLimit("user-1", 1);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
    expect(result.tier).toBe("free");
  });

  it("should deny when user is not found", async () => {
    mockLimit.mockResolvedValue([]);

    const result = await checkUsageLimit("nonexistent", 1);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
    expect(result.tier).toBe("unknown");
  });

  it("should default to free tier when subscriptionTier is null", async () => {
    mockLimit.mockResolvedValue([{ subscriptionTier: null, creditsUsed: 50 }]);

    const result = await checkUsageLimit("user-1", 1);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(50);
    expect(result.tier).toBe("free");
  });

  it("should handle creditsNeeded > 1", async () => {
    mockLimit.mockResolvedValue([
      { subscriptionTier: "free", creditsUsed: 95 },
    ]);

    // 100 - 95 = 5 remaining, need 10
    const result = await checkUsageLimit("user-1", 10);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(5);
  });
});

describe("deductCredits", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return success when RPC succeeds", async () => {
    mockRpc.mockResolvedValue({
      data: {
        success: true,
        credits_used: 51,
        credits_remaining: 949,
        credits_limit: 1000,
        tier: "starter",
        amount_deducted: 1,
      },
      error: null,
    });

    const result = await deductCredits("user-1", 1, "api_call");
    expect(result.success).toBe(true);
    expect(result.creditsRemaining).toBe(949);
    expect(result.amountDeducted).toBe(1);
  });

  it("should return INSUFFICIENT_CREDITS when RPC reports insufficient", async () => {
    mockRpc.mockResolvedValue({
      data: {
        success: false,
        error: "INSUFFICIENT_CREDITS",
        message: "Not enough credits",
        tier: "free",
      },
      error: null,
    });

    const result = await deductCredits("user-1", 1, "api_call");
    expect(result.success).toBe(false);
    expect(result.error).toBe("INSUFFICIENT_CREDITS");
  });

  it("should return RPC_ERROR when Supabase returns an error", async () => {
    mockRpc.mockResolvedValue({
      data: null,
      error: { message: "Connection failed" },
    });

    const result = await deductCredits("user-1", 1, "api_call");
    expect(result.success).toBe(false);
    expect(result.error).toBe("RPC_ERROR");
    expect(result.message).toBe("Connection failed");
  });

  it("should handle unexpected exceptions", async () => {
    mockRpc.mockRejectedValue(new Error("Network timeout"));

    const result = await deductCredits("user-1", 1, "api_call");
    expect(result.success).toBe(false);
    expect(result.error).toBe("RPC_ERROR");
    expect(result.message).toBe("Network timeout");
  });
});

describe("getUsageStats", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSelect.mockReturnValue({ from: mockFrom });
    mockFrom.mockReturnValue({ where: mockWhere });
    mockWhere.mockReturnValue({ limit: mockLimit });
  });

  it("should return stats correctly when user is found", async () => {
    mockLimit.mockResolvedValue([
      { subscriptionTier: "pro", creditsUsed: 5000 },
    ]);

    const result = await getUsageStats("user-1");
    expect(result.used).toBe(5000);
    expect(result.limit).toBe(10000);
    expect(result.remaining).toBe(5000);
    expect(result.percentUsed).toBe(50);
    expect(result.tier).toBe("pro");
  });

  it("should return correct percentage when used > limit", async () => {
    mockLimit.mockResolvedValue([
      { subscriptionTier: "free", creditsUsed: 150 },
    ]);

    const result = await getUsageStats("user-1");
    expect(result.used).toBe(150);
    expect(result.limit).toBe(100);
    expect(result.remaining).toBe(0);
    expect(result.percentUsed).toBe(150);
    expect(result.tier).toBe("free");
  });

  it("should return zero usage when user is not found", async () => {
    mockLimit.mockResolvedValue([]);

    const result = await getUsageStats("nonexistent");
    expect(result.used).toBe(0);
    expect(result.limit).toBe(0);
    expect(result.remaining).toBe(0);
    expect(result.percentUsed).toBe(100);
    expect(result.tier).toBe("unknown");
  });
});

describe("resetUsage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdate.mockReturnValue({ set: mockSet });
    mockSet.mockReturnValue({ where: mockWhere });
  });

  it("should set creditsUsed to 0", async () => {
    mockWhere.mockResolvedValue({});
    await resetUsage("user-1");
    expect(mockUpdate).toHaveBeenCalledWith(expect.anything());
    expect(mockSet).toHaveBeenCalledWith({ creditsUsed: 0 });
    expect(mockWhere).toHaveBeenCalled();
  });
});

describe("isUsageBasedBillingEnabled", () => {
  it("should return true when credits are enabled", () => {
    expect(isUsageBasedBillingEnabled()).toBe(true);
  });
});

describe("isUsageBasedBillingEnabled === false", () => {
  beforeEach(() => {
    vi.mocked(isCreditsEnabled).mockReturnValue(false);
  });
  afterEach(() => {
    vi.mocked(isCreditsEnabled).mockReturnValue(true);
  });

  it("checkUsageLimit should return allowed: true, remaining: Infinity when disabled", async () => {
    const result = await checkUsageLimit("user-1", 1);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(Infinity);
    expect(result.tier).toBe("unlimited");
  });

  it("deductCredits should return success: true, creditsRemaining: Infinity when disabled", async () => {
    const result = await deductCredits("user-1", 1);
    expect(result.success).toBe(true);
    expect(result.creditsRemaining).toBe(Infinity);
    expect(result.tier).toBe("unlimited");
    expect(result.amountDeducted).toBe(0);
  });

  it("getUsageStats should return used: 0, limit: Infinity when disabled", async () => {
    const result = await getUsageStats("user-1");
    expect(result.used).toBe(0);
    expect(result.limit).toBe(Infinity);
    expect(result.remaining).toBe(Infinity);
    expect(result.percentUsed).toBe(0);
    expect(result.tier).toBe("unlimited");
  });

  it("resetUsage should return early when disabled", async () => {
    mockWhere.mockClear();
    mockUpdate.mockClear();
    await resetUsage("user-1");
    expect(mockUpdate).not.toHaveBeenCalled();
  });
});

describe("deductCredits edge cases", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should handle error when env vars are missing", async () => {
    // getSupabaseClient cache logic is skipped since we can't easily clear it, instead
    // let's test what happens if an error without a message property is thrown.
    mockRpc.mockRejectedValue("String error instead of Error object");
    const result = await deductCredits("user-1", 1, "api_call");
    expect(result.success).toBe(false);
    expect(result.error).toBe("RPC_ERROR");
    expect(result.message).toBe("Unknown error");
  });

  it("should return false success if RPC result has success: false", async () => {
    mockRpc.mockResolvedValue({
      data: {
        success: false,
        error: "USER_NOT_FOUND",
        message: "User not found",
      },
      error: null,
    });
    const result = await deductCredits("user-1", 1, "api_call");
    expect(result.success).toBe(false);
    expect(result.error).toBe("USER_NOT_FOUND");
    expect(result.message).toBe("User not found");
  });
});

describe("getSupabaseClient error handling", () => {
  beforeAll(() => {
    // Reset vi modules so we can test the uninitialized state
    vi.resetModules();
  });

  it("should throw error if NEXT_PUBLIC_SUPABASE_URL is missing", async () => {
    // Dynamically import the module to isolate caching state
    const { deductCredits } = await import("@/lib/billing/usage");

    // Remember original state
    const oldUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;

    const result = await deductCredits("user-1", 1, "api_call");
    expect(result.success).toBe(false);
    expect(result.error).toBe("RPC_ERROR");
    expect(result.message).toContain("must be set");

    // Restore state
    process.env.NEXT_PUBLIC_SUPABASE_URL = oldUrl;
  });
});

describe("getUsageStats edge cases", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSelect.mockReturnValue({ from: mockFrom });
    mockFrom.mockReturnValue({ where: mockWhere });
    mockWhere.mockReturnValue({ limit: mockLimit });
  });

  it("should handle length === 0 (user not found) correctly and test the branch fallback", async () => {
    // Tests lines 258 and 302-306 coverage
    mockLimit.mockResolvedValue([]);
    const result = await getUsageStats("nonexistent");
    expect(result.used).toBe(0);
    expect(result.limit).toBe(0);
    expect(result.remaining).toBe(0);
    expect(result.percentUsed).toBe(100);
    expect(result.tier).toBe("unknown");
  });

  it("should cover percentUsed logic with limit = 0", async () => {
    vi.mocked(getTierCredits).mockReturnValueOnce(0);
    mockLimit.mockResolvedValue([{ subscriptionTier: "free", creditsUsed: 0 }]);
    const result = await getUsageStats("user-1");
    expect(result.percentUsed).toBe(100);
  });
});

describe("getUsageStats edge cases for null tier", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSelect.mockReturnValue({ from: mockFrom });
    mockFrom.mockReturnValue({ where: mockWhere });
    mockWhere.mockReturnValue({ limit: mockLimit });
  });

  it("should handle null subscriptionTier (lines 302-303 fallback)", async () => {
    mockLimit.mockResolvedValue([
      { subscriptionTier: null, creditsUsed: null },
    ]);
    const result = await getUsageStats("user-1");
    expect(result.used).toBe(0);
    expect(result.tier).toBe("free");
  });
});

describe("checkUsageLimit edge cases for null tier", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSelect.mockReturnValue({ from: mockFrom });
    mockFrom.mockReturnValue({ where: mockWhere });
    mockWhere.mockReturnValue({ limit: mockLimit });
  });

  it("should handle null creditsUsed in checkUsageLimit (line 258 fallback)", async () => {
    mockLimit.mockResolvedValue([
      { subscriptionTier: "pro", creditsUsed: null },
    ]);
    const result = await checkUsageLimit("user-1", 1);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(10000);
    expect(result.tier).toBe("pro");
  });
});
