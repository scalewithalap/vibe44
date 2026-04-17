/**
 * =============================================================================
 * EMBEDDINGS SERVICE
 * =============================================================================
 *
 * Generates embeddings via the Universal AI Provider Adapter and performs
 * semantic search on the knowledge base for RAG (Retrieval-Augmented
 * Generation).
 *
 * Uses `getEmbeddingProvider()` — supports Gemini and OpenAI embedding
 * models. Both produce 3072-dimension vectors for pgvector compatibility.
 *
 * USAGE:
 * ```typescript
 * import { generateEmbedding, searchKnowledgeBase } from "@/lib/ai/embeddings";
 *
 * // Generate embedding for text
 * const embedding = await generateEmbedding("How do I reset my password?");
 *
 * // Search knowledge base for relevant docs
 * const docs = await searchKnowledgeBase("password reset", 3);
 * ```
 *
 * @module lib/ai/embeddings
 * =============================================================================
 */

import { getEmbeddingProvider } from "./index";
import { log } from "@/lib/system/logger";
import { createServiceRoleClient } from "@/lib/supabase/server";

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

/**
 * Knowledge Doc interface definition.
 */
export interface KnowledgeDoc {
  id: string;
  title: string;
  content: string;
  category: string;
  similarity: number;
}

// -----------------------------------------------------------------------------
// EMBEDDING GENERATION
// -----------------------------------------------------------------------------

/**
 * Generate a vector embedding for the given text.
 * Uses the configured embedding provider (Gemini or OpenAI).
 *
 * @param text - The text to embed
 * @returns Array of floats (3072 dimensions for pgvector compatibility)
 * @throws Error if embedding generation fails
 *
 * @example
 * ```typescript
 * const embedding = await generateEmbedding("How do I cancel my subscription?");
 * // Returns: [0.123, -0.456, 0.789, ...]
 * ```
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const provider = getEmbeddingProvider();
    const result = await provider.generateEmbedding(text);
    return result.embedding;
  } catch (error) {
    log.error("[Embeddings] Generation failed:", error);
    throw error;
  }
}

// -----------------------------------------------------------------------------
// SEMANTIC SEARCH
// -----------------------------------------------------------------------------

/**
 * Search the knowledge base for documents semantically similar to the query.
 * Uses pgvector cosine similarity search via Supabase.
 *
 * @param query - The search query (natural language)
 * @param limit - Maximum number of results (default: 5)
 * @param threshold - Minimum similarity score 0-1 (default: 0.7)
 * @returns Array of matching documents with similarity scores
 *
 * @example
 * ```typescript
 * const docs = await searchKnowledgeBase("How do I upgrade my plan?", 3);
 * // Returns top 3 most relevant documents
 * ```
 */
export async function searchKnowledgeBase(
  query: string,
  limit: number = 5,
  threshold: number = 0.7,
): Promise<KnowledgeDoc[]> {
  try {
    // Generate embedding for the query
    const queryEmbedding = await generateEmbedding(query);

    // Guard: pgvector RPC requires exactly 3072 dimensions.
    // The embedding model may return 768 (its default) if outputDimensionality is ignored.
    const REQUIRED_DIMS = 3072;
    let safeEmbedding = queryEmbedding;
    if (queryEmbedding.length !== REQUIRED_DIMS) {
      log.warn(
        `[Embeddings] Dimension mismatch at RPC boundary: got ${queryEmbedding.length}, need ${REQUIRED_DIMS}. Adjusting.`,
      );
      if (queryEmbedding.length > REQUIRED_DIMS) {
        safeEmbedding = queryEmbedding.slice(0, REQUIRED_DIMS);
      } else {
        safeEmbedding = [
          ...queryEmbedding,
          ...new Array<number>(REQUIRED_DIMS - queryEmbedding.length).fill(0),
        ];
      }
    }

    // Call the Supabase RPC function for vector search
    const supabase = await createServiceRoleClient();
    const { data, error } = await supabase.rpc("search_knowledge_base", {
      query_embedding: safeEmbedding,
      match_threshold: threshold,
      match_count: limit,
    });

    if (error) {
      log.error("[Embeddings] Search error:", error);
      return [];
    }

    return (data as KnowledgeDoc[]) || [];
  } catch (error) {
    log.error("[Embeddings] Search failed:", error);
    return [];
  }
}

// -----------------------------------------------------------------------------
// HELPERS
// -----------------------------------------------------------------------------

/**
 * Format retrieved documents as context for the AI prompt.
 *
 * @param docs - Array of knowledge base documents
 * @returns Formatted string for injection into AI prompt
 */
export function formatDocsAsContext(docs: KnowledgeDoc[]): string {
  if (!docs || docs.length === 0) {
    return "";
  }

  const formattedDocs = docs
    .map(
      (doc, i) =>
        `[${i + 1}] ${doc.title} (${doc.category})\n${doc.content.slice(0, 500)}${doc.content.length > 500 ? "..." : ""}`,
    )
    .join("\n\n");

  return `
---
RELEVANT KNOWLEDGE BASE DOCUMENTS:
${formattedDocs}
---
Use the above documents to inform your response when relevant. Cite document numbers if directly quoting.
`;
}
