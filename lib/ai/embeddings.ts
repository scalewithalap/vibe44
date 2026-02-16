/**
 * =============================================================================
 * EMBEDDINGS SERVICE
 * =============================================================================
 *
 * Generates embeddings via Google Gemini and performs semantic search
 * on the knowledge base for RAG (Retrieval-Augmented Generation).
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
 * @see https://ai.google.dev/gemini-api/docs/embeddings
 * =============================================================================
 */

import { GoogleGenAI } from "@google/genai";
import { createServiceRoleClient } from "@/lib/supabase/server";

// -----------------------------------------------------------------------------
// CONFIGURATION
// -----------------------------------------------------------------------------

const EMBEDDING_MODEL = "gemini-embedding-001";
const EMBEDDING_DIMENSIONS = 768; // Gemini embedding dimension

// Initialize Gemini client for embeddings (default API version)
const genai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
});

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
 * Generate a vector embedding for the given text using Gemini.
 *
 * @param text - The text to embed
 * @returns Array of floats (768 dimensions)
 * @throws Error if embedding generation fails
 *
 * @example
 * ```typescript
 * const embedding = await generateEmbedding("How do I cancel my subscription?");
 * // Returns: [0.123, -0.456, 0.789, ...]
 * ```
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("[Embeddings] GEMINI_API_KEY is not configured");
  }

  try {
    const response = await genai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: text,
      config: {
        outputDimensionality: EMBEDDING_DIMENSIONS,
      },
    });

    const embedding = response.embeddings?.[0]?.values;
    if (!embedding || embedding.length === 0) {
      throw new Error("No embedding returned from Gemini");
    }

    return embedding;
  } catch (error) {
    console.error("[Embeddings] Generation failed:", error);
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

    // Call the Supabase RPC function for vector search
    const supabase = await createServiceRoleClient();
    const { data, error } = await supabase.rpc("search_knowledge_base", {
      query_embedding: queryEmbedding,
      match_threshold: threshold,
      match_count: limit,
    });

    if (error) {
      console.error("[Embeddings] Search error:", error);
      return [];
    }

    return (data as KnowledgeDoc[]) || [];
  } catch (error) {
    console.error("[Embeddings] Search failed:", error);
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
