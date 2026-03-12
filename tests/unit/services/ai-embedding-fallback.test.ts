/**
 * =============================================================================
 * AI EMBEDDING PROVIDER FALLBACK TESTS
 * =============================================================================
 *
 * Tests for lib/ai/index.ts — getEmbeddingProvider embedding fallback logic.
 * Ensures Anthropic users MUST set EMBEDDING_PROVIDER explicitly.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK PROVIDER CLASSES
// =============================================================================

class MockGeminiProvider {
  readonly name = "Gemini";
}

class MockOpenAIProvider {
  readonly name = "OpenAI";
}

class MockAnthropicProvider {
  readonly name = "Anthropic";
}

class MockDeepSeekProvider {
  readonly name = "DeepSeek";
}

vi.mock("@/lib/ai/providers/gemini", () => ({
  GeminiProvider: MockGeminiProvider,
}));

vi.mock("@/lib/ai/providers/openai", () => ({
  OpenAIProvider: MockOpenAIProvider,
}));

vi.mock("@/lib/ai/providers/anthropic", () => ({
  AnthropicProvider: MockAnthropicProvider,
}));

vi.mock("@/lib/ai/providers/deepseek", () => ({
  DeepSeekProvider: MockDeepSeekProvider,
}));

// Mock legacy barrel re-exports from lib/ai/index.ts to prevent real SDK
// initialization (GoogleGenAI, ElevenLabs) from hanging during vi.resetModules()
vi.mock("@/lib/ai/gemini", () => ({
  chat: vi.fn(),
  chatStream: vi.fn(),
  classifyIntent: vi.fn(),
}));

vi.mock("@/lib/ai/elevenlabs", () => ({
  generateVoice: vi.fn(),
  generateVoiceBase64: vi.fn(),
  generateVoiceStream: vi.fn(),
  transcribeAudio: vi.fn(),
  AVAILABLE_VOICES: [],
}));

vi.mock("@/lib/ai/context", () => ({
  getUserContext: vi.fn(),
  formatContextForAI: vi.fn(),
  getFormattedUserContext: vi.fn(),
}));

vi.mock("@/lib/ai/legal", () => ({
  generateLegalDocument: vi.fn(),
}));

// =============================================================================
// TESTS
// =============================================================================

describe("getEmbeddingProvider", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  async function importFactory() {
    const mod = await import("@/lib/ai/index");
    return mod;
  }

  // ---------------------------------------------------------------------------
  // Default behavior
  // ---------------------------------------------------------------------------

  it("should default to AI_PROVIDER for embeddings when EMBEDDING_PROVIDER is not set", async () => {
    vi.stubEnv("AI_PROVIDER", "gemini");
    vi.stubEnv("GEMINI_API_KEY", "test_key");
    vi.stubEnv("EMBEDDING_PROVIDER", "");
    const { getEmbeddingProvider } = await importFactory();
    const provider = getEmbeddingProvider();
    expect(provider.name).toBe("Gemini");
  });

  it("should use EMBEDDING_PROVIDER when explicitly set", async () => {
    vi.stubEnv("AI_PROVIDER", "anthropic");
    vi.stubEnv("ANTHROPIC_API_KEY", "test_key");
    vi.stubEnv("EMBEDDING_PROVIDER", "openai");
    vi.stubEnv("OPENAI_API_KEY", "test_key");
    const { getEmbeddingProvider } = await importFactory();
    const provider = getEmbeddingProvider();
    expect(provider.name).toBe("OpenAI");
  });

  // ---------------------------------------------------------------------------
  // Anthropic fallback
  // ---------------------------------------------------------------------------

  it("should throw when AI_PROVIDER=anthropic and EMBEDDING_PROVIDER is not set", async () => {
    vi.stubEnv("AI_PROVIDER", "anthropic");
    vi.stubEnv("ANTHROPIC_API_KEY", "test_key");
    vi.stubEnv("EMBEDDING_PROVIDER", "");
    const { getEmbeddingProvider } = await importFactory();
    expect(() => getEmbeddingProvider()).toThrow(
      "Anthropic does not support embeddings",
    );
  });

  it("should throw when AI_PROVIDER=deepseek and EMBEDDING_PROVIDER is not set", async () => {
    vi.stubEnv("AI_PROVIDER", "deepseek");
    vi.stubEnv("DEEPSEEK_API_KEY", "test_key");
    vi.stubEnv("EMBEDDING_PROVIDER", "");
    const { getEmbeddingProvider } = await importFactory();
    expect(() => getEmbeddingProvider()).toThrow(
      "DeepSeek does not support embeddings",
    );
  });

  it("should return Gemini embeddings when AI_PROVIDER=anthropic and EMBEDDING_PROVIDER=gemini", async () => {
    vi.stubEnv("AI_PROVIDER", "anthropic");
    vi.stubEnv("ANTHROPIC_API_KEY", "test_key");
    vi.stubEnv("EMBEDDING_PROVIDER", "gemini");
    vi.stubEnv("GEMINI_API_KEY", "test_key");
    const { getEmbeddingProvider } = await importFactory();
    const provider = getEmbeddingProvider();
    expect(provider.name).toBe("Gemini");
  });

  // ---------------------------------------------------------------------------
  // Caching
  // ---------------------------------------------------------------------------

  it("should cache embedding provider instances", async () => {
    vi.stubEnv("AI_PROVIDER", "gemini");
    vi.stubEnv("GEMINI_API_KEY", "test_key");
    vi.stubEnv("EMBEDDING_PROVIDER", "");
    const { getEmbeddingProvider } = await importFactory();
    const first = getEmbeddingProvider();
    const second = getEmbeddingProvider();
    expect(first).toBe(second);
  });
});
