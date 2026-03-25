/**
 * =============================================================================
 * DOWNLOAD TOKEN SYSTEM UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/downloads/index.ts — generateDownloadToken and
 * validateAndResolveDownloadToken with mocked DB + Supabase.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// ---------------------------------------------------------------------------
// Hoisted mock fns — available inside vi.mock factories
// ---------------------------------------------------------------------------

const {
  mockDbUpdate,
  mockFindFirst,
  mockGetDigitalProduct,
} = vi.hoisted(() => ({
  mockDbUpdate: vi.fn(),
  mockFindFirst: vi.fn(),
  mockGetDigitalProduct: vi.fn(),
}));

// ---------------------------------------------------------------------------
// Module mocks
// ---------------------------------------------------------------------------

vi.mock("@/lib/db", () => ({
  db: {
    update: mockDbUpdate.mockReturnValue({
      set: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue(undefined),
      }),
    }),
    query: {
      purchases: { findFirst: mockFindFirst },
    },
  },
}));

vi.mock("@/lib/db/schema", () => ({
  purchases: { id: "id", downloadToken: "downloadToken" },
}));

vi.mock("drizzle-orm", () => ({
  eq: vi.fn((_col: unknown, val: unknown) => ({ _col, _val: val })),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServiceRoleClient: vi.fn().mockResolvedValue({
    storage: {
      from: vi.fn().mockReturnValue({
        createSignedUrl: vi
          .fn()
          .mockResolvedValue({
            data: { signedUrl: "https://signed.url/file.zip" },
            error: null,
          }),
      }),
    },
  }),
}));

vi.mock("@/lib/config", () => ({
  getDigitalProduct: mockGetDigitalProduct,
  DEFAULT_DOWNLOAD_EXPIRY_HOURS: 72,
}));

vi.mock("@/lib/system/logger", () => ({
  log: { debug: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

vi.mock("@/lib/config/products", () => ({}));

// ---------------------------------------------------------------------------
// Import after mocks
// ---------------------------------------------------------------------------

import {
  generateDownloadToken,
  validateAndResolveDownloadToken,
} from "@/lib/downloads/index";
import type { DigitalProduct } from "@/lib/config/products";

// ---------------------------------------------------------------------------
// Test fixtures
// ---------------------------------------------------------------------------

const MOCK_PRODUCT: DigitalProduct = {
  id: "test-product",
  name: "Test Product",
  description: "A test product",
  priceInCents: 2900,
  currency: "USD",
  downloadStorageType: "external",
  downloadStoragePath: "https://cdn.example.com/file.zip",
  downloadFileName: "file.zip",
  downloadExpiryHours: 24,
  isActive: true,
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("generateDownloadToken", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDbUpdate.mockReturnValue({
      set: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue(undefined),
      }),
    });
  });

  it("should return a UUID token", async () => {
    const token = await generateDownloadToken("purchase-123", MOCK_PRODUCT);
    expect(token).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    );
  });

  it("should call db.update with the purchase ID", async () => {
    await generateDownloadToken("purchase-456", MOCK_PRODUCT);
    expect(mockDbUpdate).toHaveBeenCalled();
  });

  it("should produce unique tokens on successive calls", async () => {
    const t1 = await generateDownloadToken("p-1", MOCK_PRODUCT);
    const t2 = await generateDownloadToken("p-2", MOCK_PRODUCT);
    expect(t1).not.toBe(t2);
  });
});

describe("validateAndResolveDownloadToken", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return 404 for invalid token", async () => {
    mockFindFirst.mockResolvedValue(undefined);

    const result = await validateAndResolveDownloadToken("bad-token");
    expect(result.success).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.error).toBe("Invalid download token");
  });

  it("should return 410 for expired token", async () => {
    mockFindFirst.mockResolvedValue({
      id: "p-1",
      productId: "test-product",
      status: "completed",
      downloadExpiresAt: new Date(Date.now() - 1000),
    });

    const result = await validateAndResolveDownloadToken("expired-token");
    expect(result.success).toBe(false);
    expect(result.statusCode).toBe(410);
  });

  it("should return 403 for non-completed purchase", async () => {
    mockFindFirst.mockResolvedValue({
      id: "p-1",
      productId: "test-product",
      status: "pending",
      downloadExpiresAt: new Date(Date.now() + 86_400_000),
    });

    const result = await validateAndResolveDownloadToken("pending-token");
    expect(result.success).toBe(false);
    expect(result.statusCode).toBe(403);
  });

  it("should return 404 when productId is null", async () => {
    mockFindFirst.mockResolvedValue({
      id: "p-1",
      productId: null,
      status: "completed",
      downloadExpiresAt: new Date(Date.now() + 86_400_000),
    });

    const result = await validateAndResolveDownloadToken("no-product-token");
    expect(result.success).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.error).toBe("No product associated with this purchase");
  });

  it("should return 404 when product config is missing", async () => {
    mockFindFirst.mockResolvedValue({
      id: "p-1",
      productId: "deleted-product",
      status: "completed",
      downloadExpiresAt: new Date(Date.now() + 86_400_000),
    });
    mockGetDigitalProduct.mockReturnValue(undefined);

    const result = await validateAndResolveDownloadToken("missing-conf-token");
    expect(result.success).toBe(false);
    expect(result.statusCode).toBe(404);
    expect(result.error).toBe("Product configuration not found");
  });

  it("should return success with download URL for valid token", async () => {
    mockFindFirst.mockResolvedValue({
      id: "p-1",
      productId: "test-product",
      status: "completed",
      downloadExpiresAt: new Date(Date.now() + 86_400_000),
    });
    mockGetDigitalProduct.mockReturnValue(MOCK_PRODUCT);

    const result = await validateAndResolveDownloadToken("valid-token");
    expect(result.success).toBe(true);
    expect(result.downloadUrl).toBe(MOCK_PRODUCT.downloadStoragePath);
    expect(result.fileName).toBe("file.zip");
  });
});
