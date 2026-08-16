/**
 * =============================================================================
 * AFFILIATE TRACK ROUTE UNIT TESTS
 * =============================================================================
 *
 * Tests for referral click attribution and cookie persistence.
 *
 * =============================================================================
 */

import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mockTrackReferralClick = vi.fn();
const mockCookieSet = vi.fn();

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    set: (...args: unknown[]) => mockCookieSet(...args),
  }),
}));

vi.mock("@/lib/affiliate/internal", () => ({
  trackReferralClick: (...args: unknown[]) => mockTrackReferralClick(...args),
}));

vi.mock("@/lib/config", () => ({
  isDevMode: () => false,
}));

vi.mock("@/lib/utils", () => ({
  getClientIp: () => "203.0.113.10",
}));

vi.mock("@/lib/ratelimit", () => ({
  edgeRateLimit: vi.fn(),
  isRateLimitingEnabled: () => false,
}));

vi.mock("@/lib/config/app", () => ({
  isAffiliatesEnabled: () => true,
}));

function createRequest(url: string) {
  // NextRequest gives the route real response-cookie serialization behavior.
  return new NextRequest(url, {
    headers: {
      "user-agent": "Vitest",
    },
  });
}

describe("affiliate tracking route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTrackReferralClick.mockResolvedValue({
      success: true,
      data: { referralId: "ref_123" },
    });
  });

  it("stores the sanitized redirect path as the landing page", async () => {
    const { GET } = await import("@/app/api/affiliate/track/route");

    await GET(
      createRequest("https://app.test/api/affiliate/track?ref=partner&redirect=/pricing"),
    );

    expect(mockTrackReferralClick).toHaveBeenCalledWith(
      "partner",
      "203.0.113.10",
      "Vitest",
      "/pricing",
    );
  });

  it("sets referral cookies on the redirect response", async () => {
    const { GET } = await import("@/app/api/affiliate/track/route");

    const response = await GET(
      createRequest("https://app.test/api/affiliate/track?ref=partner"),
    );

    expect(response.headers.get("set-cookie")).toContain("referral_id=ref_123");
    expect(response.headers.get("set-cookie")).toContain("affiliate_ref=partner");
    expect(mockCookieSet).not.toHaveBeenCalled();
  });
});
