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
  mockChat,
} = vi.hoisted(() => ({
  mockSelect: vi.fn(),
  mockFrom: vi.fn(),
  mockWhere: vi.fn(),
  mockLimit: vi.fn(),
  mockOrderBy: vi.fn(),
  mockInsert: vi.fn(),
  mockValues: vi.fn(),
  mockReturning: vi.fn(),
  mockChat: vi.fn(),
}));

// ---------------------------------------------------------------------------
// Module mocks
// ---------------------------------------------------------------------------

vi.mock("@/lib/db", () => ({
  db: {
    select: mockSelect,
    insert: mockInsert,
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
  eq: vi.fn(),
  and: vi.fn(),
  desc: vi.fn(),
}));

vi.mock("@/lib/ai", () => ({
  getAIProvider: vi.fn(() => ({
    chat: mockChat,
  })),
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
    mockChat.mockResolvedValue({
      text: "# Generated Privacy Policy\n\nContent here...",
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
    expect(mockChat).toHaveBeenCalledOnce();
  });

  it("should throw when AI returns empty content", async () => {
    mockChat.mockResolvedValue({ text: "" });

    await expect(
      generateLegalDocument("terms_of_service"),
    ).rejects.toThrow("Failed to generate document content");
  });

  it("should increment version when existing documents exist", async () => {
    mockChat.mockResolvedValue({ text: "# Updated Policy" });
    // Existing version 2 exists
    mockLimit.mockResolvedValue([{ version: 2 }]);

    const mockSavedDoc = { id: "doc-3", version: 3 };
    mockReturning.mockResolvedValue([mockSavedDoc]);

    const result = await generateLegalDocument("privacy_policy");
    expect(result.version).toBe(3);
  });
});
