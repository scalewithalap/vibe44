import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST, PATCH, DELETE } from "@/app/api/user/avatar/route";

// =============================================================================
// MOCKS
// =============================================================================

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

// Mock database
const { mockUpdate, mockSet, mockWhere } = vi.hoisted(() => {
  const mockWhere = vi.fn();
  const mockSet = vi.fn().mockReturnValue({ where: mockWhere });
  const mockUpdate = vi.fn().mockReturnValue({ set: mockSet });
  return { mockUpdate, mockSet, mockWhere };
});

vi.mock("@/lib/db", () => ({
  db: {
    update: mockUpdate,
  },
  mockUpdate,
  mockSet,
  mockWhere,
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn(),
}));

vi.mock("@/lib/db/schema", () => ({
  profiles: {
    id: "profile_id_col",
  },
}));

// Mock app config / features
vi.mock("@/lib/config/app", () => ({
  isStorageEnabled: vi.fn(),
}));
import { isStorageEnabled } from "@/lib/config/app";

// Mock system config
vi.mock("@/lib/config", () => ({
  config: {
    storage: {
      allowedImageTypes: ["image/jpeg", "image/png", "image/webp"],
      maxAvatarSizeBytes: 2 * 1024 * 1024, // 2MB
    },
  },
}));

// Mock translation
vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockResolvedValue(
    vi.fn().mockImplementation((key, params) => {
      if (params) return `${key} ${JSON.stringify(params)}`;
      return key;
    }),
  ),
}));

// Mock activity logger
vi.mock("@/lib/activity", () => ({
  logActivity: vi.fn(),
}));

// Mock auth / supabase

const { mockGetUser, mockCreateSignedUploadUrl, mockGetPublicUrl, mockRemove } =
  vi.hoisted(() => {
    return {
      mockGetUser: vi.fn(),
      mockCreateSignedUploadUrl: vi.fn(),
      mockGetPublicUrl: vi.fn(),
      mockRemove: vi.fn(),
    };
  });

vi.mock("@/lib/auth/server", () => {
  return {
    createClient: vi.fn().mockImplementation(async () => ({
      auth: {
        getUser: mockGetUser,
      },
      storage: {
        from: vi.fn().mockReturnValue({
          createSignedUploadUrl: mockCreateSignedUploadUrl,
          getPublicUrl: mockGetPublicUrl,
          remove: mockRemove,
        }),
      },
    })),
  };
});

vi.mock("@/lib/supabase/server", () => {
  return {
    createServiceRoleClient: vi.fn().mockImplementation(() => ({
      storage: {
        from: vi.fn().mockReturnValue({
          createSignedUploadUrl: mockCreateSignedUploadUrl,
          getPublicUrl: mockGetPublicUrl,
          remove: mockRemove,
        }),
      },
    })),
  };
});

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

// Utility for creating mock requests
function createMockRequest(body?: any): any {
  return {
    json: vi.fn().mockResolvedValue(body),
  } as unknown as Request;
}

// Helper to check NextResponse
async function expectResponse(
  response: any,
  expectedStatus: number,
  expectedBodyContains?: any,
) {
  expect(response.status).toBe(expectedStatus);
  if (expectedBodyContains) {
    const data = await response.json();
    expect(data).toMatchObject(expectedBodyContains);
  }
}

// Mock rate limiting
vi.mock("@/lib/ratelimit/with-rate-limit", () => ({
  checkRateLimit: vi.fn().mockResolvedValue({ success: true, limit: 100, remaining: 99, reset: 0 }),
}));

vi.mock("@/lib/ratelimit", () => ({
  createRateLimitResponse: vi.fn(),
  rateLimit: vi.fn().mockResolvedValue({ success: true, limit: 100, remaining: 99, reset: 0 }),
  getRateLimitHeaders: vi.fn().mockReturnValue({}),
  isRateLimitingEnabled: vi.fn().mockReturnValue(false),
}));

// Helper: create mock NextRequest for handler calls
const mockNextRequest = (method = "GET", body?: any) => {
  const url = "http://localhost:3000/api/test";
  const init: RequestInit = {
    method,
    headers: { "Content-Type": "application/json", "x-real-ip": "127.0.0.1" },
  };
  if (body) init.body = JSON.stringify(body);
  return new Request(url, init) as any;
};

describe("Avatar API Handler", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    (isStorageEnabled as any).mockReturnValue(true);
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-123" } },
      error: null,
    });
  });

  describe("POST /api/user/avatar", () => {
    it("should return 403 if storage is not enabled", async () => {
      (isStorageEnabled as any).mockReturnValue(false);
      const req = createMockRequest({});
      const res = await POST(req as any);
      await expectResponse(res, 403, { error: "File uploads are not enabled" });
    });

    it("should return 401 if user is not authenticated", async () => {
      mockGetUser.mockResolvedValueOnce({ data: { user: null }, error: null });
      const req = createMockRequest({ contentType: "image/jpeg" });
      const res = await POST(req as any);
      await expectResponse(res, 401, { error: "unauthorized" });
    });

    it("should return 400 if body is invalid or missing contentType", async () => {
      const req = createMockRequest({ invalidKey: "value" });
      const res = await POST(req as any);
      await expectResponse(res, 400, {
        error: "invalidRequest. Required: { contentType }",
      });
    });

    it("should return 400 if body json parsing fails", async () => {
      const req = {
        json: vi.fn().mockRejectedValue(new Error("Parse error")),
      } as unknown as Request;
      const res = await POST(req as any);
      await expectResponse(res, 400, {
        error: "invalidRequest. Required: { contentType }",
      });
    });

    it("should return 400 if contentType is not allowed", async () => {
      const req = createMockRequest({ contentType: "application/pdf" });
      const res = await POST(req as any);
      await expectResponse(res, 400, {
        error: expect.stringContaining("invalidFile"),
      });
    });

    it("should return 400 if fileSize exceeds maximum allowed", async () => {
      const req = createMockRequest({
        contentType: "image/jpeg",
        fileSize: 3 * 1024 * 1024, // 3MB
      });
      const res = await POST(req as any);
      await expectResponse(res, 400, {
        error: expect.stringContaining("fileTooLarge"),
      });
    });

    it("should return 500 if createSignedUploadUrl fails", async () => {
      (mockCreateSignedUploadUrl as any).mockResolvedValue({
        data: null,
        error: new Error("Storage error"),
      });
      const req = createMockRequest({ contentType: "image/jpeg" });
      const res = await POST(req as any);
      await expectResponse(res, 500, { error: "generateUrlFailed" });
    });

    it("should return 500 if an unexpected error is thrown", async () => {
      (mockCreateSignedUploadUrl as any).mockRejectedValue(
        new Error("Unexpected error"),
      );
      const req = createMockRequest({ contentType: "image/jpeg" });
      const res = await POST(req as any);
      await expectResponse(res, 500, { error: "uploadFailed" });
    });

    it("should return 200 with URLs on successful generation", async () => {
      (mockCreateSignedUploadUrl as any).mockResolvedValue({
        data: { signedUrl: "https://signed.url", token: "tok_123" },
        error: null,
      });
      (mockGetPublicUrl as any).mockReturnValue({
        data: { publicUrl: "https://public.url" },
      });

      const req = createMockRequest({ contentType: "image/png" });
      const res = await POST(req as any);

      await expectResponse(res, 200, {
        signedUrl: "https://signed.url",
        token: "tok_123",
        path: "user-123/avatar.png",
        publicUrl: "https://public.url",
      });
    });
  });

  describe("PATCH /api/user/avatar", () => {
    it("should return 401 if user is not authenticated", async () => {
      mockGetUser.mockResolvedValueOnce({ data: { user: null }, error: null });
      const req = createMockRequest({
        publicUrl: "https://example.com/avatar.jpg",
      });
      const res = await PATCH(req as any);
      await expectResponse(res, 401, { error: "unauthorized" });
    });

    it("should return 400 if body is invalid or missing publicUrl", async () => {
      const req = createMockRequest({ invalidKey: "value" });
      const res = await PATCH(req as any);
      await expectResponse(res, 400, {
        error: "invalidRequest. Required: { publicUrl }",
      });
    });

    it("should return 400 if body json parsing fails", async () => {
      const req = {
        json: vi.fn().mockRejectedValue(new Error("Parse error")),
      } as unknown as Request;
      const res = await PATCH(req as any);
      await expectResponse(res, 400, {
        error: "invalidRequest. Required: { publicUrl }",
      });
    });

    it("should return 500 if an unexpected error is thrown", async () => {
      mockUpdate.mockImplementationOnce(() => {
        throw new Error("DB error");
      });
      const req = createMockRequest({
        publicUrl: "https://example.com/avatar.jpg",
      });
      const res = await PATCH(req as any);
      await expectResponse(res, 500, { error: "updateFailed" });
    });

    it("should return 200 and update avatar url if valid", async () => {
      const { logActivity } = await import("@/lib/activity");

      const req = createMockRequest({
        publicUrl: "https://example.com/avatar.jpg",
      });
      const res = await PATCH(req as any);

      expect(mockUpdate).toHaveBeenCalled();
      expect(mockSet).toHaveBeenCalledWith(
        expect.objectContaining({
          avatarUrl: expect.stringMatching(
            /^https:\/\/example\.com\/avatar\.jpg\?t=\d+$/,
          ),
        }),
      );
      expect(mockWhere).toHaveBeenCalled();
      expect(logActivity).toHaveBeenCalledWith({
        userId: "user-123",
        action: "avatar_upload",
        description: "Profile avatar updated",
      });

      await expectResponse(res, 200, {
        avatarUrl: expect.stringMatching(
          /^https:\/\/example\.com\/avatar\.jpg\?t=\d+$/,
        ),
      });
    });
  });

  describe("DELETE /api/user/avatar", () => {
    it("should return 401 if user is not authenticated", async () => {
      mockGetUser.mockResolvedValueOnce({ data: { user: null }, error: null });
      const res = await DELETE(mockNextRequest("DELETE"));
      await expectResponse(res, 401, { error: "unauthorized" });
    });

    it("should return 500 if an unexpected error is thrown", async () => {
      mockUpdate.mockImplementationOnce(() => {
        throw new Error("DB error");
      });
      const res = await DELETE(mockNextRequest("DELETE"));
      await expectResponse(res, 500, { error: "deleteFailed" });
    });

    it("should return 200 after successfully removing avatars", async () => {
      const res = await DELETE(mockNextRequest("DELETE"));

      expect(mockRemove).toHaveBeenCalledWith([
        "user-123/avatar.jpg",
        "user-123/avatar.png",
        "user-123/avatar.webp",
      ]);
      expect(mockUpdate).toHaveBeenCalled();
      expect(mockSet).toHaveBeenCalledWith(
        expect.objectContaining({
          avatarUrl: null,
        }),
      );
      expect(mockWhere).toHaveBeenCalled();

      await expectResponse(res, 200, { success: true });
    });
  });
});
