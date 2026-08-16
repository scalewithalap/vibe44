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

import type {
  AIProvider,
  AIProviderType,
  EmbeddingProviderType,
} from "./types";
import { DEFAULT_AI_PROVIDER } from "./types";

// Provider class imports — tree-shaken at build time, mockable in tests
import { GeminiProvider } from "./providers/gemini";
import { OpenAIProvider } from "./providers/openai";
import { AnthropicProvider } from "./providers/anthropic";
import { DeepSeekProvider } from "./providers/deepseek";

const AI_PROVIDER_TYPES = ["gemini", "openai", "anthropic", "deepseek"] as const;
const EMBEDDING_PROVIDER_TYPES = ["gemini", "openai"] as const;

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

function isAIProviderType(value: string): value is AIProviderType {
  return AI_PROVIDER_TYPES.includes(value as AIProviderType);
}

function isEmbeddingProviderType(
  value: string,
): value is EmbeddingProviderType {
  return EMBEDDING_PROVIDER_TYPES.includes(value as EmbeddingProviderType);
}

function normalizeEnvValue(value: string | undefined): string | undefined {
  const normalized = value?.trim().toLowerCase();
  return normalized ? normalized : undefined;
}

function getConfiguredAIProviderType(): AIProviderType {
  const normalized = normalizeEnvValue(process.env.AI_PROVIDER);
  if (!normalized) {
    return DEFAULT_AI_PROVIDER;
  }
  if (isAIProviderType(normalized)) {
    return normalized;
  }
  throw new Error(
    `[AI] Unknown AI_PROVIDER: "${process.env.AI_PROVIDER}". Supported values: ${AI_PROVIDER_TYPES.join(", ")}.`,
  );
}

function getConfiguredEmbeddingProviderType():
  | EmbeddingProviderType
  | undefined {
  const normalized = normalizeEnvValue(process.env.EMBEDDING_PROVIDER);
  if (!normalized) {
    return undefined;
  }
  if (isEmbeddingProviderType(normalized)) {
    return normalized;
  }
  throw new Error(
    `[AI] Unknown EMBEDDING_PROVIDER: "${process.env.EMBEDDING_PROVIDER}". Supported values: ${EMBEDDING_PROVIDER_TYPES.join(", ")}.`,
  );
}

function hasApiKeyForProvider(type: AIProviderType): boolean {
  switch (type) {
    case "gemini":
      return !!process.env.GEMINI_API_KEY;
    case "openai":
      return !!process.env.OPENAI_API_KEY;
    case "anthropic":
      return !!process.env.ANTHROPIC_API_KEY;
    case "deepseek":
      return !!process.env.DEEPSEEK_API_KEY;
    default:
      return false;
  }
}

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
 * Reads `AI_PROVIDER` env var: "gemini" | "openai" | "anthropic" | "deepseek"
 * Defaults to `DEFAULT_AI_PROVIDER` ("gemini") if unset.
 *
 * @returns The configured AIProvider instance
 * @throws Error if the required API key for the chosen provider is missing
 */
export function getAIProvider(): AIProvider {
  const providerType = getConfiguredAIProviderType();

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
  const aiProvider = getConfiguredAIProviderType();
  const embeddingProvider = getConfiguredEmbeddingProviderType();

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
 * Check if the selected AI provider is configured.
 *
 * @returns True if the selected provider has the required API key
 */
export function isAIEnabled(): boolean {
  try {
    return hasApiKeyForProvider(getConfiguredAIProviderType());
  } catch {
    return false;
  }
}

// =============================================================================
// RE-EXPORTS — Barrel exports for convenient `from '@/lib/ai'` imports
// =============================================================================

// Voice — moved to lib/voice/ (Universal Voice Provider Adapter)
// Import from '@/lib/voice' for provider-agnostic TTS/STT.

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
