import { beforeEach, describe, expect, it, vi } from "vitest";

// These route tests isolate storage quota failure modes. The production route
// must fail closed before issuing a signed upload URL when either profile quota
// data or current storage usage cannot be trusted.
const {
  mockGetUser,
  mockSelect,
  mockProfileWhere,
  mockStorageFrom,
  mockStorageList,
  mockCreateSignedUploadUrl,
  mockGetPublicUrl,
} = vi.hoisted(() => ({
  mockGetUser: vi.fn(),
  mockSelect: vi.fn(),
  mockProfileWhere: vi.fn(),
  mockStorageFrom: vi.fn(),
  mockStorageList: vi.fn(),
  mockCreateSignedUploadUrl: vi.fn(),
  mockGetPublicUrl: vi.fn(),
}));

vi.mock("@/lib/auth/server", () => ({
  createClient: vi.fn().mockImplementation(async () => ({
    auth: {
      getUser: mockGetUser,
    },
    storage: {
      from: mockStorageFrom,
    },
  })),
}));

vi.mock("@/lib/config", () => ({
  config: {
    storage: {
      allowedBuckets: ["post-images", "avatars", "support-attachments"],
      allowedImageTypes: ["image/png", "image/jpeg", "image/webp"],
      allowedFileTypes: ["image/png", "image/jpeg", "application/pdf"],
      maxAvatarSizeBytes: 5 * 1024 * 1024,
      maxFileSizeBytes: 50 * 1024 * 1024,
    },
  },
}));

vi.mock("@/lib/config/app", () => ({
  isStorageEnabled: vi.fn().mockReturnValue(true),
}));

vi.mock("@/lib/config/pricing", () => ({
  getDefaultTierId: vi.fn().mockReturnValue("free"),
  getPricingTier: vi.fn().mockReturnValue({ limits: { storageMB: 1 } }),
}));

vi.mock("@/lib/db", () => ({
  db: {
    select: mockSelect,
  },
}));

vi.mock("@/lib/db/schema", () => ({
  profiles: {
    id: "profile_id",
    subscriptionTier: "subscription_tier",
  },
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn((...args: unknown[]) => ({ type: "eq", args })),
}));

vi.mock("next-intl/server", () => ({
  getTranslations: vi.fn().mockResolvedValue((key: string, params?: object) =>
    params ? `${key} ${JSON.stringify(params)}` : key,
  ),
}));

vi.mock("@/lib/security/crypto", () => ({
  secureRandomString: vi.fn().mockReturnValue("abcdefg"),
}));

vi.mock("@/lib/system/logger", () => ({
  log: {
    error: vi.fn(),
  },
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

function request(body: object): Request {
  return new Request("http://localhost:3000/api/upload", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/upload", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-123" } },
    });
    mockSelect.mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: mockProfileWhere,
      }),
    });
    mockProfileWhere.mockResolvedValue([{ subscriptionTier: "free" }]);
    mockStorageFrom.mockReturnValue({
      list: mockStorageList,
      createSignedUploadUrl: mockCreateSignedUploadUrl,
      getPublicUrl: mockGetPublicUrl,
    });
    mockStorageList.mockResolvedValue({
      data: [{ name: "existing.png", metadata: { size: 128 } }],
      error: null,
    });
    mockCreateSignedUploadUrl.mockResolvedValue({
      data: { signedUrl: "https://signed.example/upload", token: "tok" },
      error: null,
    });
    mockGetPublicUrl.mockReturnValue({
      data: { publicUrl: "https://cdn.example/file.png" },
    });
  });

  it("fails closed when the quota profile lookup fails", async () => {
    mockProfileWhere.mockRejectedValue(new Error("database unavailable"));

    const { POST } = await import("@/app/api/upload/route");
    const response = await POST(
      request({
        bucket: "post-images",
        filename: "image.png",
        contentType: "image/png",
        fileSize: 1024,
      }) as any,
    );

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ error: "uploadFailed" });
    expect(mockCreateSignedUploadUrl).not.toHaveBeenCalled();
  });

  it("fails closed when storage usage cannot be listed", async () => {
    mockStorageList.mockResolvedValue({
      data: null,
      error: new Error("storage unavailable"),
    });

    const { POST } = await import("@/app/api/upload/route");
    const response = await POST(
      request({
        bucket: "post-images",
        filename: "image.png",
        contentType: "image/png",
        fileSize: 1024,
      }) as any,
    );

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ error: "uploadFailed" });
    expect(mockCreateSignedUploadUrl).not.toHaveBeenCalled();
  });

  it("derives the storage object extension from validated content type", async () => {
    const { POST } = await import("@/app/api/upload/route");
    const response = await POST(
      request({
        bucket: "support-attachments",
        filename: "invoice.html",
        contentType: "application/pdf",
        fileSize: 1024,
      }) as any,
    );

    expect(response.status).toBe(200);
    expect(mockCreateSignedUploadUrl).toHaveBeenCalledWith(
      expect.stringMatching(/^user-123\/\d+-abcdefg\.pdf$/),
    );
    expect(mockCreateSignedUploadUrl).not.toHaveBeenCalledWith(
      expect.stringContaining(".html"),
    );
  });
});
