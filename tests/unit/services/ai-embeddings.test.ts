/**
 * =============================================================================
 * AI EMBEDDINGS SERVICE TESTS
 * =============================================================================
 *
 * Tests for lib/ai/embeddings.ts knowledge-base embedding and search behavior.
 *
 * =============================================================================
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockProviderGenerateEmbedding, mockRpc } = vi.hoisted(() => ({
  mockProviderGenerateEmbedding: vi.fn(),
  mockRpc: vi.fn(),
}));

vi.mock("@/lib/ai/index", () => ({
  getEmbeddingProvider: vi.fn(() => ({
    generateEmbedding: mockProviderGenerateEmbedding,
  })),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServiceRoleClient: vi.fn().mockResolvedValue({
    rpc: mockRpc,
  }),
}));

vi.mock("@/lib/system/logger", () => ({
  log: {
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn(),
  },
}));

import { searchKnowledgeBase } from "@/lib/ai/embeddings";

describe("searchKnowledgeBase", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("passes only 3072-dimension embeddings to the Supabase RPC", async () => {
    const queryEmbedding = Array.from({ length: 3072 }, (_, i) => i / 1000);
    const docs = [
      {
        id: "doc-1",
        title: "Billing",
        content: "Billing content",
        category: "billing",
        similarity: 0.91,
      },
    ];
    mockProviderGenerateEmbedding.mockResolvedValue({
      embedding: queryEmbedding,
      dimensions: 3072,
    });
    mockRpc.mockResolvedValue({ data: docs, error: null });

    const result = await searchKnowledgeBase("billing question", 3, 0.75);

    expect(result).toEqual(docs);
    expect(mockRpc).toHaveBeenCalledWith("search_knowledge_base", {
      query_embedding: queryEmbedding,
      match_threshold: 0.75,
      match_count: 3,
    });
  });

  it("does not pad or truncate unexpected embedding dimensions before search", async () => {
    mockProviderGenerateEmbedding.mockResolvedValue({
      embedding: [0.1, 0.2, 0.3],
      dimensions: 3,
    });

    const result = await searchKnowledgeBase("billing question");

    expect(result).toEqual([]);
    expect(mockRpc).not.toHaveBeenCalled();
  });
});
