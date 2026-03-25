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

const { mockSelect, mockFrom, mockWhere, mockLimit, mockRpc } = vi.hoisted(
  () => ({
    mockSelect: vi.fn(),
    mockFrom: vi.fn(),
    mockWhere: vi.fn(),
    mockLimit: vi.fn(),
    mockRpc: vi.fn(),
  }),
);

// ---------------------------------------------------------------------------
// Module mocks
// ---------------------------------------------------------------------------

vi.mock("@/lib/db", () => ({
  db: { select: mockSelect },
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

import { checkUsageLimit, deductCredits } from "@/lib/billing/usage";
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
    mockLimit.mockResolvedValue([
      { subscriptionTier: null, creditsUsed: 50 },
    ]);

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
