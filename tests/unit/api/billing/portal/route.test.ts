import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/billing/portal/route";

// =============================================================================
// MOCK SETUP
// =============================================================================

vi.mock("next/server", () => ({
  NextRequest: class {
    url: string;
    jsonFn: () => Promise<any>;
    constructor(url: string, init?: { json?: () => Promise<any> }) {
      this.url = url;
      this.jsonFn = init?.json || (async () => ({}));
    }
    json() {
      return this.jsonFn();
    }
  },
  NextResponse: {
    json: vi.fn((body, init) => ({ body, status: init?.status ?? 200 })),
  },
}));

vi.mock("@/lib/auth/server", () => ({
  createClient: vi.fn(),
}));

vi.mock("@/lib/payments", () => ({
  getPaymentProvider: vi.fn(),
}));

vi.mock("@/lib/super-admin/impersonation", () => ({
  getEffectiveUserId: vi.fn(async (userId: string) => userId),
}));

// Mock db with vi.hoisted to correctly avoid initialization issues
const mocks = vi.hoisted(() => {
  return {
    mockWhere: vi.fn(),
    mockGetUser: vi.fn(),
    mockCreateBillingPortalSession: vi.fn(),
    mockCheckRateLimit: vi.fn(),
  };
});

vi.mock("@/lib/db", () => ({
  db: {
    select: () => ({
      from: () => ({
        where: mocks.mockWhere,
      }),
    }),
  },
}));

vi.mock("@/lib/db/schema", () => ({
  profiles: {
    id: "profile_id",
  },
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn((col, val) => ({ col, val })),
}));

// getTranslations is expected to return a function, not an async function that returns a function
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn(() =>
    Promise.resolve((key: string) => `translated_${key}`),
  ),
}));

vi.mock("@/lib/config", () => ({
  config: {
    app: {
      url: "https://example.com",
    },
  },
}));

vi.mock("@/lib/ratelimit/with-rate-limit", () => ({
  checkRateLimit: mocks.mockCheckRateLimit,
}));

vi.mock("@/lib/ratelimit", () => ({
  createRateLimitResponse: vi.fn(() => ({
    body: { error: "Rate limit exceeded" },
    status: 429,
  })),
}));

import { createClient } from "@/lib/auth/server";
import { getPaymentProvider } from "@/lib/payments";

// =============================================================================
// TESTS
// =============================================================================

describe("POST /api/billing/portal", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(createClient).mockResolvedValue({
      auth: { getUser: mocks.mockGetUser },
    } as any);

    vi.mocked(getPaymentProvider).mockResolvedValue({
      createBillingPortalSession: mocks.mockCreateBillingPortalSession,
    } as any);

    // Default rate limit success
    mocks.mockCheckRateLimit.mockResolvedValue({ success: true } as any);

    // Default user authenticated
    mocks.mockGetUser.mockResolvedValue({ data: { user: { id: "usr_123" } } });

    // Default profile with customerId
    mocks.mockWhere.mockResolvedValue([{ customerId: "cus_123" }]);

    // Default provider success
    mocks.mockCreateBillingPortalSession.mockResolvedValue({
      success: true,
      portalUrl: "https://billing.stripe.com/p/session/123",
    });
  });

  const createRequest = (body?: any) => {
    return new NextRequest("http://localhost/api/billing/portal", {
      json: async () => body || {},
    } as any);
  };

  it("returns 429 if rate limit is exceeded", async () => {
    mocks.mockCheckRateLimit.mockResolvedValue({ success: false } as any);

    const req = createRequest();
    const res: any = await POST(req);

    expect(mocks.mockCheckRateLimit).toHaveBeenCalledWith(req, "free");
    expect(res.status).toBe(429);
    expect(res.body).toEqual({ error: "Rate limit exceeded" });
  });

  it("returns 401 if user is not authenticated", async () => {
    // Make sure we return `{ data: { user: null } }` exactly
    mocks.mockGetUser.mockResolvedValue({ data: { user: null } });

    const req = createRequest();
    const res: any = await POST(req);

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "translated_unauthorized" });
  });

  it("returns 400 if user has no active subscription (no customerId)", async () => {
    // Profile found, but no customerId
    mocks.mockWhere.mockResolvedValue([{ customerId: null }]);

    const req = createRequest();
    const res: any = await POST(req);

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: "translated_noActiveSubscription",
      code: "NO_SUBSCRIPTION",
      message: "translated_noSubscriptionMessage",
    });
  });

  it("returns 500 with a generic message on provider error", async () => {
    mocks.mockCreateBillingPortalSession.mockResolvedValue({
      success: false,
      error: "Provider failed",
    });

    const req = createRequest();
    const res: any = await POST(req);

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "translated_portalError" });
  });

  it("returns 500 on generic provider error without message", async () => {
    mocks.mockCreateBillingPortalSession.mockResolvedValue({
      success: false,
    });

    const req = createRequest();
    const res: any = await POST(req);

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "translated_portalError" });
  });

  it("returns 500 on internal exception", async () => {
    // Force an exception by making json() throw
    const req = new NextRequest("http://localhost/api/billing/portal", {
      json: async () => {
        throw new Error("Parse error");
      },
    } as any);

    const res: any = await POST(req);

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: "Failed to create billing portal" });
  });

  it("returns 200 with portal URL using default returnUrl", async () => {
    const req = createRequest({}); // empty body, no returnUrl
    const res: any = await POST(req);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      url: "https://billing.stripe.com/p/session/123",
    });

    // Check that it used the default returnUrl
    expect(mocks.mockCreateBillingPortalSession).toHaveBeenCalledWith(
      "cus_123",
      "https://example.com/dashboard/settings",
    );
  });

  it("returns 200 with portal URL using allowlisted same-origin custom returnUrl", async () => {
    const req = createRequest({
      returnUrl: "https://example.com/dashboard/organization/settings",
    });
    const res: any = await POST(req);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      url: "https://billing.stripe.com/p/session/123",
    });

    // Check that it used the custom returnUrl
    expect(mocks.mockCreateBillingPortalSession).toHaveBeenCalledWith(
      "cus_123",
      "https://example.com/dashboard/organization/settings",
    );
  });

  it("rejects invalid returnUrl", async () => {
    // not a valid URL
    const req = createRequest({ returnUrl: "not-a-url" });
    const res: any = await POST(req);

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "translated_invalidInput" });
    expect(mocks.mockCreateBillingPortalSession).not.toHaveBeenCalled();
  });

  it("rejects external returnUrl", async () => {
    const req = createRequest({ returnUrl: "https://evil.example/custom/path" });
    const res: any = await POST(req);

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "translated_invalidInput" });
    expect(mocks.mockCreateBillingPortalSession).not.toHaveBeenCalled();
  });
});
