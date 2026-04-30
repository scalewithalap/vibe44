/**
 * =============================================================================
 * AI PROVIDER FACTORY UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/ai/index.ts — getAIProvider, getEmbeddingProvider, isAIEnabled.
 * Mirrors the payment provider factory test pattern.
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

// Mock all provider dynamic imports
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

describe("getAIProvider", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  async function importFactory() {
    const mod = await import("@/lib/ai/index");
    return mod;
  }

  // ---------------------------------------------------------------------------
  // Provider selection
  // ---------------------------------------------------------------------------

  it("should default to Gemini when AI_PROVIDER is not set", async () => {
    vi.stubEnv("AI_PROVIDER", "");
    vi.stubEnv("GEMINI_API_KEY", "test_key");
    const { getAIProvider } = await importFactory();
    const provider = getAIProvider();
    expect(provider.name).toBe("Gemini");
  });

  it("should return Gemini when AI_PROVIDER is 'gemini'", async () => {
    vi.stubEnv("AI_PROVIDER", "gemini");
    vi.stubEnv("GEMINI_API_KEY", "test_key");
    const { getAIProvider } = await importFactory();
    const provider = getAIProvider();
    expect(provider.name).toBe("Gemini");
  });

  it("should return OpenAI when AI_PROVIDER is 'openai'", async () => {
    vi.stubEnv("AI_PROVIDER", "openai");
    vi.stubEnv("OPENAI_API_KEY", "test_key");
    const { getAIProvider } = await importFactory();
    const provider = getAIProvider();
    expect(provider.name).toBe("OpenAI");
  });

  it("should return Anthropic when AI_PROVIDER is 'anthropic'", async () => {
    vi.stubEnv("AI_PROVIDER", "anthropic");
    vi.stubEnv("ANTHROPIC_API_KEY", "test_key");
    const { getAIProvider } = await importFactory();
    const provider = getAIProvider();
    expect(provider.name).toBe("Anthropic");
  });

  it("should return DeepSeek when AI_PROVIDER is 'deepseek'", async () => {
    vi.stubEnv("AI_PROVIDER", "deepseek");
    vi.stubEnv("DEEPSEEK_API_KEY", "test_key");
    const { getAIProvider } = await importFactory();
    const provider = getAIProvider();
    expect(provider.name).toBe("DeepSeek");
  });

  it("should throw when AI_PROVIDER is unknown", async () => {
    vi.stubEnv("AI_PROVIDER", "typo-provider");
    vi.stubEnv("GEMINI_API_KEY", "test_key");
    const { getAIProvider } = await importFactory();
    expect(() => getAIProvider()).toThrow("Unknown AI_PROVIDER");
  });

  // ---------------------------------------------------------------------------
  // Missing API key errors
  // ---------------------------------------------------------------------------

  it("should throw when GEMINI_API_KEY is missing for gemini provider", async () => {
    vi.stubEnv("AI_PROVIDER", "gemini");
    vi.stubEnv("GEMINI_API_KEY", "");
    const { getAIProvider } = await importFactory();
    expect(() => getAIProvider()).toThrow("GEMINI_API_KEY");
  });

  it("should throw when OPENAI_API_KEY is missing for openai provider", async () => {
    vi.stubEnv("AI_PROVIDER", "openai");
    vi.stubEnv("OPENAI_API_KEY", "");
    const { getAIProvider } = await importFactory();
    expect(() => getAIProvider()).toThrow("OPENAI_API_KEY");
  });

  it("should throw when ANTHROPIC_API_KEY is missing for anthropic provider", async () => {
    vi.stubEnv("AI_PROVIDER", "anthropic");
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    const { getAIProvider } = await importFactory();
    expect(() => getAIProvider()).toThrow("ANTHROPIC_API_KEY");
  });

  it("should throw when DEEPSEEK_API_KEY is missing for deepseek provider", async () => {
    vi.stubEnv("AI_PROVIDER", "deepseek");
    vi.stubEnv("DEEPSEEK_API_KEY", "");
    const { getAIProvider } = await importFactory();
    expect(() => getAIProvider()).toThrow("DEEPSEEK_API_KEY");
  });

  // ---------------------------------------------------------------------------
  // Caching
  // ---------------------------------------------------------------------------

  it("should cache provider instances on repeated calls", async () => {
    vi.stubEnv("AI_PROVIDER", "gemini");
    vi.stubEnv("GEMINI_API_KEY", "test_key");
    const { getAIProvider } = await importFactory();
    const first = getAIProvider();
    const second = getAIProvider();
    expect(first).toBe(second);
  });
});

// =============================================================================
// isAIEnabled
// =============================================================================

describe("isAIEnabled", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("should return true when GEMINI_API_KEY is set", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test_key");
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("DEEPSEEK_API_KEY", "");
    const { isAIEnabled } = await import("@/lib/ai/index");
    expect(isAIEnabled()).toBe(true);
  });

  it("should return true when selected OPENAI_API_KEY is set", async () => {
    vi.stubEnv("AI_PROVIDER", "openai");
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("OPENAI_API_KEY", "test_key");
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("DEEPSEEK_API_KEY", "");
    const { isAIEnabled } = await import("@/lib/ai/index");
    expect(isAIEnabled()).toBe(true);
  });

  it("should return true when selected ANTHROPIC_API_KEY is set", async () => {
    vi.stubEnv("AI_PROVIDER", "anthropic");
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubEnv("ANTHROPIC_API_KEY", "test_key");
    vi.stubEnv("DEEPSEEK_API_KEY", "");
    const { isAIEnabled } = await import("@/lib/ai/index");
    expect(isAIEnabled()).toBe(true);
  });

  it("should return true when selected DEEPSEEK_API_KEY is set", async () => {
    vi.stubEnv("AI_PROVIDER", "deepseek");
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("DEEPSEEK_API_KEY", "test_key");
    const { isAIEnabled } = await import("@/lib/ai/index");
    expect(isAIEnabled()).toBe(true);
  });

  it("should return false when no AI API keys are set", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("DEEPSEEK_API_KEY", "");
    const { isAIEnabled } = await import("@/lib/ai/index");
    expect(isAIEnabled()).toBe(false);
  });

  it("should return false when a non-selected provider key is set", async () => {
    vi.stubEnv("AI_PROVIDER", "openai");
    vi.stubEnv("GEMINI_API_KEY", "test_key");
    vi.stubEnv("OPENAI_API_KEY", "");
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("DEEPSEEK_API_KEY", "");
    const { isAIEnabled } = await import("@/lib/ai/index");
    expect(isAIEnabled()).toBe(false);
  });

  it("should return false when AI_PROVIDER is unknown", async () => {
    vi.stubEnv("AI_PROVIDER", "typo-provider");
    vi.stubEnv("GEMINI_API_KEY", "test_key");
    const { isAIEnabled } = await import("@/lib/ai/index");
    expect(isAIEnabled()).toBe(false);
  });
});
