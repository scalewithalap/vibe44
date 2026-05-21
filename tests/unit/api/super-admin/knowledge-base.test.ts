/**
 * =============================================================================
 * SUPER ADMIN KNOWLEDGE BASE API TESTS
 * =============================================================================
 *
 * Tests for app/api/super-admin/knowledge-base/route.ts update behavior.
 *
 * =============================================================================
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/server", async () => {
  const actual = await vi.importActual("next/server");
  return {
    ...actual,
    NextResponse: {
      json: vi.fn((data, options) => ({
        status: options?.status || 200,
        json: async () => data,
      })),
    },
  };
});

const {
  mockVerifyAdmin,
  mockGenerateEmbedding,
  mockFrom,
  mockSelectCurrent,
  mockCurrentEq,
  mockCurrentSingle,
  mockUpdate,
  mockUpdateEq,
  mockUpdateSelect,
  mockUpdateSingle,
} = vi.hoisted(() => ({
  mockVerifyAdmin: vi.fn(),
  mockGenerateEmbedding: vi.fn(),
  mockFrom: vi.fn(),
  mockSelectCurrent: vi.fn(),
  mockCurrentEq: vi.fn(),
  mockCurrentSingle: vi.fn(),
  mockUpdate: vi.fn(),
  mockUpdateEq: vi.fn(),
  mockUpdateSelect: vi.fn(),
  mockUpdateSingle: vi.fn(),
}));

vi.mock("@/lib/super-admin", () => ({
  verifyAdmin: mockVerifyAdmin,
}));

vi.mock("@/lib/ai/embeddings", () => ({
  generateEmbedding: mockGenerateEmbedding,
}));

vi.mock("@/lib/supabase/server", () => ({
  createServiceRoleClient: vi.fn().mockResolvedValue({
    from: mockFrom,
  }),
}));

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockResolvedValue((key: string) => key),
}));

vi.mock("@/lib/system/logger", () => ({
  log: { error: vi.fn(), warn: vi.fn(), debug: vi.fn() },
}));

vi.mock("@/lib/system/sentry", () => ({
  captureError: vi.fn(),
}));

vi.mock("@/lib/ratelimit/with-rate-limit", () => ({
  checkRateLimit: vi.fn().mockResolvedValue({
    success: true,
    limit: 100,
    remaining: 99,
    reset: 0,
  }),
}));

vi.mock("@/lib/ratelimit", () => ({
  createRateLimitResponse: vi.fn(),
}));

const VALID_ID = "00000000-0000-4000-8000-000000000001";

function patchRequest(body: Record<string, unknown>) {
  return new Request("http://localhost:3000/api/super-admin/knowledge-base", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("PATCH /api/super-admin/knowledge-base", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVerifyAdmin.mockResolvedValue({ userId: "admin-1" });
    mockGenerateEmbedding.mockResolvedValue([0.1, 0.2, 0.3]);

    mockCurrentSingle.mockResolvedValue({
      data: {
        title: "Old title",
        content: "Existing searchable document content",
      },
      error: null,
    });
    mockCurrentEq.mockReturnValue({ single: mockCurrentSingle });
    mockSelectCurrent.mockReturnValue({ eq: mockCurrentEq });

    mockUpdateSingle.mockResolvedValue({
      data: {
        id: VALID_ID,
        title: "New title",
        category: "general",
        updated_at: "2026-05-21T00:00:00.000Z",
      },
      error: null,
    });
    mockUpdateSelect.mockReturnValue({ single: mockUpdateSingle });
    mockUpdateEq.mockReturnValue({ select: mockUpdateSelect });
    mockUpdate.mockReturnValue({ eq: mockUpdateEq });

    mockFrom.mockReturnValue({
      select: mockSelectCurrent,
      update: mockUpdate,
    });
  });

  it("regenerates embeddings when only the title changes", async () => {
    const { PATCH } = await import(
      "@/app/api/super-admin/knowledge-base/route"
    );

    const request = patchRequest({
      id: VALID_ID,
      title: "New title",
    }) as unknown as Parameters<typeof PATCH>[0];
    const response = await PATCH(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(mockGenerateEmbedding).toHaveBeenCalledWith(
      "New title\n\nExisting searchable document content",
    );
    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "New title",
        embedding: [0.1, 0.2, 0.3],
        embedding_status: "ready",
      }),
    );
  });
});
