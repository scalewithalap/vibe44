/**
 * =============================================================================
 * UNIVERSAL AI PROVIDER — INTERFACE CONTRACT
 * =============================================================================
 *
 * Defines the AIProvider interface that all AI providers must implement.
 * Mirrors the Universal Payment Adapter architecture (lib/payments/types.ts).
 *
 * USAGE:
 * ```ts
 * import { getAIProvider } from "@/lib/ai";
 * const provider = getAIProvider();
 * const response = await provider.chat(messages, { temperature: 0.7 });
 * ```
 *
 * @module lib/ai/types
 * =============================================================================
 */

import type { LegalDocContext } from "./legal";

// =============================================================================
// PROVIDER TYPE
// =============================================================================

/** Supported AI provider identifiers. */
export type AIProviderType = "gemini" | "openai" | "anthropic" | "deepseek";

/** Default provider when AI_PROVIDER is not set. */
export const DEFAULT_AI_PROVIDER: AIProviderType = "gemini";

/** Providers that support native embeddings. */
export type EmbeddingProviderType = "gemini" | "openai";

// =============================================================================
// MESSAGE TYPES
// =============================================================================

/** A single message in a chat conversation. */
export interface AIMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

/** Options for chat completions. */
export interface ChatOptions {
  /** System instruction prepended to the conversation. */
  systemInstruction?: string;
  /** Sampling temperature (0 = deterministic, 1 = creative). */
  temperature?: number;
  /** Maximum tokens in the response. */
  maxOutputTokens?: number;
  /** Whether to stream the response. */
  stream?: boolean;
}

// =============================================================================
// RESPONSE TYPES
// =============================================================================

/** Result from a non-streaming chat completion. */
export interface ChatResponse {
  /** The generated text. */
  text: string;
  /** Reason the model stopped generating (e.g., "stop", "length"). */
  finishReason?: string;
}

/**
 * Result from intent classification.
 * Used in the customer support pipeline to route queries.
 */
export interface IntentResult {
  intent:
    | "knowledge_query"
    | "general_question"
    | "support_request"
    | "off_topic";
  confidence: number;
  language: string;
}

/** Result from embedding generation, compatible with pgvector storage. */
export interface EmbeddingResult {
  /** The embedding vector. */
  embedding: number[];
  /** Number of dimensions in the vector. */
  dimensions: number;
}

/**
 * Input for AI legal document generation.
 * Used with `generateStructuredOutput()` for legal docs.
 */
export interface LegalDocInput {
  type:
    | "privacy_policy"
    | "terms_of_service"
    | "refund_policy"
    | "cookie_policy";
  locale: string;
  context: LegalDocContext;
}

// =============================================================================
// PROVIDER INTERFACE
// =============================================================================

/**
 * Universal AI Provider interface.
 *
 * All AI providers (Gemini, OpenAI, Anthropic) implement this contract.
 * Application code should NEVER import provider SDKs directly — always
 * use `getAIProvider()` from `lib/ai/index.ts`.
 */
export interface AIProvider {
  /** Human-readable provider name (e.g., "Gemini", "OpenAI"). */
  readonly name: string;

  /**
   * Non-streaming chat completion.
   *
   * @param messages - Conversation history
   * @param options - Generation parameters
   * @returns Generated text response
   */
  chat(messages: AIMessage[], options?: ChatOptions): Promise<ChatResponse>;

  /**
   * Streaming chat completion via SSE.
   * Yields text chunks as they are generated.
   *
   * @param messages - Conversation history
   * @param options - Generation parameters
   * @returns Async iterable of text chunks
   */
  streamChat(
    messages: AIMessage[],
    options?: ChatOptions,
  ): AsyncIterable<string>;

  /**
   * Classify user intent for support routing.
   *
   * @param input - The user message to classify
   * @returns Structured intent classification result
   */
  classifyIntent(input: string): Promise<IntentResult>;

  /**
   * Generate a vector embedding for text.
   * Must return 3072 dimensions for pgvector compatibility.
   *
   * @param text - The text to embed
   * @returns Embedding vector with dimensions metadata
   * @throws Error if the provider does not support embeddings
   */
  generateEmbedding(text: string): Promise<EmbeddingResult>;

  /**
   * Generate structured JSON output from a prompt.
   * Used for legal doc generation and other structured extraction.
   *
   * @param prompt - The generation prompt
   * @param schema - JSON schema describing the expected output shape
   * @returns Parsed structured output matching the schema
   */
  generateStructuredOutput<T>(prompt: string, schema: unknown): Promise<T>;

  /**
   * Health check — verifies the provider's API key is configured.
   *
   * @returns True if the provider is ready to accept requests
   */
  isAvailable(): Promise<boolean>;
}
