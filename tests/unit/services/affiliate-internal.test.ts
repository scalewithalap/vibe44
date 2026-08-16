/**
 * =============================================================================
 * AFFILIATE INTERNAL UNIT TESTS
 * =============================================================================
 *
 * Tests for server-only affiliate attribution and conversion guards.
 *
 * =============================================================================
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

const mockTransaction = vi.fn();
// FIFO queues keep chained Drizzle mocks deterministic across multi-read flows.
const mockSelectResults: unknown[][] = [];
const mockInsertResults: unknown[][] = [];
const mockInsertCalls: Array<{ table: unknown; values: unknown }> = [];
const mockUpdateCalls: Array<{ table: unknown; values: unknown }> = [];

function createSelectChain() {
  return {
    from: vi.fn(() => ({
      where: vi.fn(() => mockSelectResults.shift() ?? []),
    })),
  };
}

function createUpdateChain(table: unknown) {
  return {
    set: vi.fn((values: unknown) => {
      mockUpdateCalls.push({ table, values });
      return {
        where: vi.fn(() => undefined),
      };
    }),
  };
}

function createInsertChain(table: unknown) {
  return {
    values: vi.fn((values: unknown) => {
      mockInsertCalls.push({ table, values });
      return {
        returning: vi.fn(() => mockInsertResults.shift() ?? []),
      };
    }),
  };
}

vi.mock("@/lib/db", () => ({
  db: {
    select: vi.fn(createSelectChain),
    insert: vi.fn(createInsertChain),
    update: vi.fn(createUpdateChain),
    transaction: (...args: unknown[]) => mockTransaction(...args),
  },
}));

vi.mock("@/lib/db/schema", () => ({
  affiliates: {
    id: "affiliates.id",
    userId: "affiliates.userId",
    code: "affiliates.code",
    status: "affiliates.status",
    commissionRate: "affiliates.commissionRate",
    totalClicks: "affiliates.totalClicks",
    totalConversions: "affiliates.totalConversions",
    totalEarnings: "affiliates.totalEarnings",
    pendingEarnings: "affiliates.pendingEarnings",
    updatedAt: "affiliates.updatedAt",
  },
  referrals: {
    id: "referrals.id",
    affiliateId: "referrals.affiliateId",
    referredUserId: "referrals.referredUserId",
    ipAddress: "referrals.ipAddress",
    userAgent: "referrals.userAgent",
    landingPage: "referrals.landingPage",
    status: "referrals.status",
    commissionAmount: "referrals.commissionAmount",
    convertedAt: "referrals.convertedAt",
    expiresAt: "referrals.expiresAt",
  },
}));

vi.mock("@/lib/system/logger", () => ({
  log: {
    error: vi.fn(),
    warn: vi.fn(),
  },
}));

vi.mock("@/lib/system/sentry", () => ({
  captureError: vi.fn(),
}));

vi.mock("drizzle-orm", () => ({
  and: vi.fn((...args: unknown[]) => ({ op: "and", args })),
  eq: vi.fn((left: unknown, right: unknown) => ({ op: "eq", left, right })),
  sql: vi.fn((strings: TemplateStringsArray, ...values: unknown[]) => ({
    strings,
    values,
  })),
}));

describe("affiliate internal conversion guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSelectResults.length = 0;
    mockInsertResults.length = 0;
    mockInsertCalls.length = 0;
    mockUpdateCalls.length = 0;
    mockTransaction.mockImplementation(async (callback) =>
      callback({
        select: vi.fn(createSelectChain),
        update: vi.fn(createUpdateChain),
      }),
    );
  });

  it("hashes raw tracking identifiers before referral persistence", async () => {
    mockSelectResults.push([
      { id: "aff_3", userId: "seller_1", commissionRate: 20 },
    ]);
    mockInsertResults.push([{ id: "ref_3" }]);

    const { trackReferralClick } = await import("@/lib/affiliate/internal");
    const result = await trackReferralClick(
      "partner",
      "203.0.113.10",
      "Mozilla/5.0 test-browser",
      "/pricing",
    );

    expect(result).toEqual({ success: true, data: { referralId: "ref_3" } });
    expect(mockInsertCalls).toHaveLength(1);
    expect(mockInsertCalls[0]?.values).toMatchObject({
      ipAddress: expect.stringMatching(/^[a-f0-9]{16}$/),
      userAgent: expect.stringMatching(/^[a-f0-9]{16}$/),
      landingPage: "/pricing",
      status: "clicked",
    });
    expect(mockInsertCalls[0]?.values).not.toMatchObject({
      ipAddress: "203.0.113.10",
      userAgent: "Mozilla/5.0 test-browser",
    });
  });

  it("blocks self-referral conversion before commission credit", async () => {
    mockSelectResults.push(
      [
        {
          id: "ref_1",
          affiliateId: "aff_1",
          status: "clicked",
          expiresAt: new Date(Date.now() + 60_000),
        },
      ],
      [{ id: "aff_1", userId: "user_1", commissionRate: 20 }],
    );

    const { convertReferral } = await import("@/lib/affiliate/internal");
    const result = await convertReferral("ref_1", 10_000, "user_1");

    expect(result).toEqual({
      success: false,
      error: "Self-referrals are not commissionable",
    });
    expect(mockUpdateCalls).toHaveLength(0);
  });

  it("expires stale referrals instead of crediting commission", async () => {
    mockSelectResults.push([
      {
        id: "ref_2",
        affiliateId: "aff_2",
        status: "clicked",
        expiresAt: new Date(Date.now() - 60_000),
      },
    ]);

    const { convertReferral } = await import("@/lib/affiliate/internal");
    const result = await convertReferral("ref_2", 10_000, "buyer_1");

    expect(result).toEqual({
      success: false,
      error: "Referral expired",
    });
    expect(mockUpdateCalls).toEqual([
      expect.objectContaining({
        values: expect.objectContaining({ status: "expired" }),
      }),
    ]);
  });
});
