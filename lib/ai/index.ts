/**
 * =============================================================================
 * AI MODULE — UNIVERSAL PROVIDER FACTORY
 * =============================================================================
 *
 * Central entry point for all AI functionality.
 * Mirrors the Universal Payment Adapter architecture (lib/payments/index.ts).
 *
 * CONFIGURATION:
 * Set AI_PROVIDER environment variable to switch providers:
 * - 'gemini' (default)
 * - 'openai'
 * - 'anthropic'
 * - 'deepseek'
 *
 * USAGE:
 * ```ts
 * import { getAIProvider, getEmbeddingProvider } from '@/lib/ai';
 *
 * const ai = getAIProvider();
 * const response = await ai.chat(messages, { temperature: 0.7 });
 *
 * const embedder = getEmbeddingProvider();
 * const { embedding } = await embedder.generateEmbedding("Hello world");
 * ```
 *
 * NEVER import Gemini, OpenAI, or Anthropic SDKs directly in application
 * code. Always use getAIProvider() or getEmbeddingProvider().
 *
 * @module lib/ai
 * =============================================================================
 */

import type { AIProvider, AIProviderType, EmbeddingProviderType } from "./types";
import { DEFAULT_AI_PROVIDER } from "./types";

// Provider class imports — tree-shaken at build time, mockable in tests
import { GeminiProvider } from "./providers/gemini";
import { OpenAIProvider } from "./providers/openai";
import { AnthropicProvider } from "./providers/anthropic";
import { DeepSeekProvider } from "./providers/deepseek";

// Re-export types for convenience
export type {
  AIProvider,
  AIProviderType,
  AIMessage,
  ChatOptions,
  ChatResponse,
  IntentResult,
  EmbeddingResult,
  LegalDocInput,
  EmbeddingProviderType,
} from "./types";

// =============================================================================
// PROVIDER CACHE (Singleton)
// =============================================================================

/**
 * Cached provider instances — instantiated once, reused across requests.
 *
 * NOTE: In serverless environments (e.g., Vercel), this cache persists
 * across requests in warm containers. Provider instances hold SDK client
 * state (API keys). The cache is safe for concurrent reads.
 */
const providerCache: Partial<Record<AIProviderType, AIProvider>> = {};
const embeddingProviderCache: Partial<
  Record<EmbeddingProviderType, AIProvider>
> = {};

// =============================================================================
// PROVIDER FACTORY
// =============================================================================

/**
 * Instantiate a provider by type. Validates API key availability.
 */
function createProvider(type: AIProviderType): AIProvider {
  switch (type) {
    case "gemini": {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error(
          `[AI] GEMINI_API_KEY is required when AI_PROVIDER=gemini. Set it in your .env file.`,
        );
      }
      return new GeminiProvider();
    }
    case "openai": {
      if (!process.env.OPENAI_API_KEY) {
        throw new Error(
          `[AI] OPENAI_API_KEY is required when AI_PROVIDER=openai. Set it in your .env file.`,
        );
      }
      return new OpenAIProvider();
    }
    case "anthropic": {
      if (!process.env.ANTHROPIC_API_KEY) {
        throw new Error(
          `[AI] ANTHROPIC_API_KEY is required when AI_PROVIDER=anthropic. Set it in your .env file.`,
        );
      }
      return new AnthropicProvider();
    }
    case "deepseek": {
      if (!process.env.DEEPSEEK_API_KEY) {
        throw new Error(
          `[AI] DEEPSEEK_API_KEY is required when AI_PROVIDER=deepseek. Set it in your .env file.`,
        );
      }
      return new DeepSeekProvider();
    }
    default:
      throw new Error(
        `[AI] Unknown AI_PROVIDER: "${type}". Supported values: gemini, openai, anthropic, deepseek.`,
      );
  }
}

// =============================================================================
// PUBLIC API
// =============================================================================

/**
 * Get the currently configured AI provider (singleton).
 *
 * Reads `AI_PROVIDER` env var: "gemini" | "openai" | "anthropic"
 * Defaults to "gemini" if unset (backward compatibility).
 *
 * @returns The configured AIProvider instance
 * @throws Error if the required API key for the chosen provider is missing
 */
export function getAIProvider(): AIProvider {
  const providerType =
    (process.env.AI_PROVIDER as AIProviderType) || DEFAULT_AI_PROVIDER;

  if (providerCache[providerType]) {
    return providerCache[providerType];
  }

  const provider = createProvider(providerType);
  providerCache[providerType] = provider;

  return provider;
}

/**
 * Get the embedding provider (singleton).
 *
 * Reads `EMBEDDING_PROVIDER` env var: "gemini" | "openai"
 * Defaults to the value of `AI_PROVIDER` if unset.
 * Throws if `AI_PROVIDER=anthropic` and `EMBEDDING_PROVIDER` is unset.
 *
 * @returns An AIProvider instance that supports embeddings
 * @throws Error if the provider cannot generate embeddings
 */
export function getEmbeddingProvider(): AIProvider {
  const aiProvider =
    (process.env.AI_PROVIDER as AIProviderType) || DEFAULT_AI_PROVIDER;
  const embeddingProvider = process.env.EMBEDDING_PROVIDER as
    | EmbeddingProviderType
    | undefined;

  // If EMBEDDING_PROVIDER is explicitly set, use that
  if (embeddingProvider) {
    if (embeddingProviderCache[embeddingProvider]) {
      return embeddingProviderCache[embeddingProvider];
    }

    const provider = createProvider(embeddingProvider);
    embeddingProviderCache[embeddingProvider] = provider;
    return provider;
  }

  // If AI_PROVIDER is anthropic or deepseek and no EMBEDDING_PROVIDER is set, throw
  if (aiProvider === "anthropic" || aiProvider === "deepseek") {
    throw new Error(
      `${aiProvider === "anthropic" ? "Anthropic" : "DeepSeek"} does not support embeddings. Set EMBEDDING_PROVIDER=gemini or EMBEDDING_PROVIDER=openai in your .env file.`,
    );
  }

  // Default: use the main AI_PROVIDER for embeddings
  const effectiveProvider = aiProvider as EmbeddingProviderType;
  if (embeddingProviderCache[effectiveProvider]) {
    return embeddingProviderCache[effectiveProvider];
  }

  const provider = createProvider(effectiveProvider);
  embeddingProviderCache[effectiveProvider] = provider;
  return provider;
}

/**
 * Check if any supported AI provider is configured.
 *
 * @returns True if at least one AI API key is available
 */
export function isAIEnabled(): boolean {
  return !!(
    process.env.GEMINI_API_KEY ||
    process.env.OPENAI_API_KEY ||
    process.env.ANTHROPIC_API_KEY ||
    process.env.DEEPSEEK_API_KEY
  );
}


// =============================================================================
// RE-EXPORTS — Preserve existing barrel exports for backward compatibility
// =============================================================================

// Gemini AI Chat (direct Gemini SDK usage — preserved for existing call sites)
export { chat, chatStream, classifyIntent } from "./gemini";
export type { ChatMessage, ChatResponse as GeminiChatResponse } from "./gemini";


// ElevenLabs AI TTS & STT
export {
  generateVoice,
  generateVoiceBase64,
  generateVoiceStream,
  transcribeAudio,
  AVAILABLE_VOICES,
} from "./elevenlabs";
export type { VoiceOptions, VoiceId } from "./elevenlabs";

// User Context
export {
  getUserContext,
  formatContextForAI,
  getFormattedUserContext,
} from "./context";
export type { UserContext } from "./context";

// AI Legal Document Generation
export { generateLegalDocument } from "./legal";
export type { LegalDocContext, LegalDocResult } from "./legal";
