/**
 * =============================================================================
 * LEGAL GENERATOR UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/legal-generator/index.ts — getLegalDocumentById
 * and generateLegalDocument with mocked DB + AI provider.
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
  mockOrderBy,
  mockInsert,
  mockValues,
  mockReturning,
  mockDbUpdate,
  mockUpdateSet,
  mockUpdateWhere,
  mockTransaction,
  mockTxUpdate,
  mockTxReturning,
  mockGenerateLegalAI,
  mockEq,
  mockAnd,
  mockDesc,
} = vi.hoisted(() => ({
  mockSelect: vi.fn(),
  mockFrom: vi.fn(),
  mockWhere: vi.fn(),
  mockLimit: vi.fn(),
  mockOrderBy: vi.fn(),
  mockInsert: vi.fn(),
  mockValues: vi.fn(),
  mockReturning: vi.fn(),
  mockDbUpdate: vi.fn(),
  mockUpdateSet: vi.fn(),
  mockUpdateWhere: vi.fn(),
  mockTransaction: vi.fn(),
  mockTxUpdate: vi.fn(),
  mockTxReturning: vi.fn(),
  mockGenerateLegalAI: vi.fn(),
  mockEq: vi.fn((column: unknown, value: unknown) => ({
    type: "eq",
    column,
    value,
  })),
  mockAnd: vi.fn((...conditions: unknown[]) => ({
    type: "and",
    conditions,
  })),
  mockDesc: vi.fn((column: unknown) => ({ type: "desc", column })),
}));

// ---------------------------------------------------------------------------
// Module mocks
// ---------------------------------------------------------------------------

vi.mock("@/lib/db", () => ({
  db: {
    select: mockSelect,
    insert: mockInsert,
    update: mockDbUpdate,
    transaction: mockTransaction,
  },
}));

vi.mock("@/lib/db/schema", () => ({
  generatedLegalDocs: {
    id: "id",
    type: "type",
    locale: "locale",
    title: "title",
    content: "content",
    version: "version",
    isPublished: "isPublished",
    metadata: "metadata",
    generatedAt: "generatedAt",
    publishedAt: "publishedAt",
    createdAt: "createdAt",
    updatedAt: "updatedAt",
  },
}));

vi.mock("drizzle-orm", () => ({
  eq: mockEq,
  and: mockAnd,
  desc: mockDesc,
}));

vi.mock("@/lib/ai/legal", () => ({
  generateLegalDocument: mockGenerateLegalAI,
}));

vi.mock("@/lib/config", () => ({
  config: {
    app: {
      name: "TestApp",
      url: "https://test.com",
      supportEmail: "test@test.com",
      shortName: "TA",
    },
    billing: { paymentProvider: "stripe" },
  },
}));

// ---------------------------------------------------------------------------
// Import after mocks
// ---------------------------------------------------------------------------

import {
  getLegalDocumentById,
  generateLegalDocument,
  publishLegalDocument,
  updateLegalDocument,
} from "@/lib/legal-generator/index";

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("getLegalDocumentById", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSelect.mockReturnValue({ from: mockFrom });
    mockFrom.mockReturnValue({ where: mockWhere });
    mockWhere.mockReturnValue({ limit: mockLimit });
  });

  it("should return the document when found", async () => {
    const mockDoc = {
      id: "doc-1",
      type: "privacy_policy",
      title: "Privacy Policy",
      content: "# Privacy Policy\n...",
      version: 1,
      isPublished: true,
    };
    mockLimit.mockResolvedValue([mockDoc]);

    const result = await getLegalDocumentById("doc-1");
    expect(result).toEqual(mockDoc);
    expect(mockSelect).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "id",
        type: "type",
        title: "title",
        content: "content",
      }),
    );
  });

  it("should return null when document is not found", async () => {
    mockLimit.mockResolvedValue([]);

    const result = await getLegalDocumentById("nonexistent-id");
    expect(result).toBeNull();
  });

  it("should return null for undefined result", async () => {
    mockLimit.mockResolvedValue([undefined]);

    const result = await getLegalDocumentById("bad-id");
    expect(result).toBeNull();
  });
});

describe("generateLegalDocument", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSelect.mockReturnValue({ from: mockFrom });
    mockFrom.mockReturnValue({ where: mockWhere });
    mockWhere.mockReturnValue({ orderBy: mockOrderBy });
    mockOrderBy.mockReturnValue({ limit: mockLimit });
    mockLimit.mockResolvedValue([]);
    mockInsert.mockReturnValue({ values: mockValues });
    mockValues.mockReturnValue({ returning: mockReturning });
  });

  it("should generate and store a legal document", async () => {
    mockGenerateLegalAI.mockResolvedValue({
      title: "Privacy Policy",
      content: "# Generated Privacy Policy\n\nContent here...",
    });

    const mockSavedDoc = {
      id: "doc-1",
      type: "privacy_policy",
      title: "Privacy Policy",
      content: "# Generated Privacy Policy\n\nContent here...",
      version: 1,
      isPublished: false,
    };
    mockReturning.mockResolvedValue([mockSavedDoc]);

    const result = await generateLegalDocument("privacy_policy");
    expect(result).toEqual(mockSavedDoc);
    expect(mockGenerateLegalAI).toHaveBeenCalledOnce();
  });

  it("should throw when AI returns empty content", async () => {
    mockGenerateLegalAI.mockResolvedValue({
      title: "Terms of Service",
      content: "",
    });

    await expect(
      generateLegalDocument("terms_of_service"),
    ).rejects.toThrow("Failed to generate document content");
  });

  it("should increment version when existing documents exist", async () => {
    mockGenerateLegalAI.mockResolvedValue({
      title: "Privacy Policy",
      content: "# Updated Policy",
    });
    // Existing version 2 exists
    mockLimit.mockResolvedValue([{ version: 2 }]);

    const mockSavedDoc = { id: "doc-3", version: 3 };
    mockReturning.mockResolvedValue([mockSavedDoc]);

    const result = await generateLegalDocument("privacy_policy");
    expect(result.version).toBe(3);
  });
});

describe("updateLegalDocument", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDbUpdate.mockReturnValue({ set: mockUpdateSet });
    mockUpdateSet.mockReturnValue({ where: mockUpdateWhere });
    mockUpdateWhere.mockReturnValue({ returning: mockReturning });
  });

  it("returns the explicit legal document projection after update", async () => {
    const mockDoc = {
      id: "doc-1",
      content: "# Updated",
      locale: "en",
    };
    mockReturning.mockResolvedValue([mockDoc]);

    const result = await updateLegalDocument("doc-1", "# Updated");

    expect(result).toEqual(mockDoc);
    expect(mockReturning).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "id",
        type: "type",
        locale: "locale",
        content: "content",
      }),
    );
  });
});

describe("publishLegalDocument", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSelect.mockReturnValue({ from: mockFrom });
    mockFrom.mockReturnValue({ where: mockWhere });
    mockWhere.mockReturnValue({ limit: mockLimit });
    mockLimit.mockResolvedValue([
      {
        id: "doc-es",
        type: "privacy_policy",
        locale: "es",
        title: "Politica de privacidad",
        content: "# Politica",
        version: 2,
        isPublished: false,
      },
    ]);

    mockTxUpdate.mockImplementation(() => ({
      set: vi.fn(() => ({
        where: vi.fn(() => {
          if (mockTxUpdate.mock.calls.length === 2) {
            return { returning: mockTxReturning };
          }
          return Promise.resolve();
        }),
      })),
    }));
    mockTxReturning.mockResolvedValue([{ id: "doc-es", isPublished: true }]);
    mockTransaction.mockImplementation(async (callback) =>
      callback({ update: mockTxUpdate }),
    );
  });

  it("unpublishes only the same type and locale before publishing", async () => {
    const result = await publishLegalDocument("doc-es");

    expect(result).toEqual({ id: "doc-es", isPublished: true });
    expect(mockEq).toHaveBeenCalledWith("type", "privacy_policy");
    expect(mockEq).toHaveBeenCalledWith("locale", "es");
    expect(mockEq).toHaveBeenCalledWith("isPublished", true);
    expect(mockEq).toHaveBeenCalledWith("id", "doc-es");
  });
});
