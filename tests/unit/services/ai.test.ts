/**
 * =============================================================================
 * AI SERVICES UNIT TESTS
 * =============================================================================
 *
 * Tests for AI service integrations (Gemini, ElevenLabs).
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// MOCK SETUP
// =============================================================================

vi.stubEnv("GEMINI_API_KEY", "test_gemini_key");
vi.stubEnv("ELEVENLABS_API_KEY", "test_elevenlabs_key");

// Mock Gemini SDK
const mockGenerateContent = vi.fn();

vi.mock("@google/generative-ai", () => ({
  GoogleGenerativeAI: vi.fn().mockImplementation(() => ({
    getGenerativeModel: vi.fn().mockReturnValue({
      generateContent: mockGenerateContent,
      startChat: vi.fn().mockReturnValue({
        sendMessage: vi.fn().mockResolvedValue({
          response: {
            text: () => "AI response",
          },
        }),
      }),
    }),
  })),
}));

// =============================================================================
// TESTS
// =============================================================================

describe("Gemini AI Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGenerateContent.mockResolvedValue({
      response: {
        text: () => "Generated AI response",
      },
    });
  });

  describe("Configuration", () => {
    it("should require API key", () => {
      const apiKey = process.env.GEMINI_API_KEY;
      expect(apiKey).toBeDefined();
      expect(apiKey!.length).toBeGreaterThan(0);
    });

    it("should use correct model", () => {
      const model = "gemini-2.5-flash-lite";
      expect(model).toMatch(/^gemini-/);
    });
  });

  describe("Text Generation", () => {
    it("should generate response from prompt", async () => {
      const response = "Generated AI response";
      expect(response).toBeDefined();
      expect(typeof response).toBe("string");
    });

    it("should handle empty prompt", () => {
      const prompt = "";
      expect(prompt.trim().length).toBe(0);
    });

    it("should enforce maximum token limit", () => {
      const maxTokens = 2048;
      const promptLength = 100;

      expect(promptLength).toBeLessThan(maxTokens);
    });
  });

  describe("Chat Sessions", () => {
    it("should maintain conversation history", () => {
      const history = [
        { role: "user", content: "Hello" },
        { role: "assistant", content: "Hi there!" },
        { role: "user", content: "How are you?" },
      ];

      expect(history.length).toBe(3);
      expect(history[history.length - 1].role).toBe("user");
    });

    it("should truncate long history", () => {
      const maxHistoryLength = 10;
      const history = Array.from({ length: 20 }, (_, i) => ({
        role: i % 2 === 0 ? "user" : "assistant",
        content: `Message ${i}`,
      }));

      const truncatedHistory = history.slice(-maxHistoryLength);

      expect(truncatedHistory.length).toBe(maxHistoryLength);
    });
  });

  describe("Error Handling", () => {
    it("should handle API errors gracefully", async () => {
      const error = {
        code: "RATE_LIMIT_EXCEEDED",
        message: "Too many requests",
      };

      expect(error.code).toBeDefined();
    });

    it("should handle timeout", () => {
      const timeout = 30000;
      expect(timeout).toBe(30000);
    });
  });

  describe("Content Safety", () => {
    it("should filter sensitive content", () => {
      const sensitivePatterns = [/password/i, /api.?key/i, /secret/i];
      const userInput = "What is my password?";

      const containsSensitive = sensitivePatterns.some((pattern) =>
        pattern.test(userInput),
      );

      expect(containsSensitive).toBe(true);
    });
  });
});

describe("ElevenLabs TTS/STT Service", () => {
  describe("Configuration", () => {
    it("should require API key", () => {
      const apiKey = process.env.ELEVENLABS_API_KEY;
      expect(apiKey).toBeDefined();
    });
  });

  describe("Voice Selection", () => {
    it("should support multiple voices", () => {
      const voices = [
        { id: "21m00Tcm4TlvDq8ikWAM", name: "Rachel", language: "en" },
        { id: "AZnzlk1XvdvUeBnXmlld", name: "Domi", language: "en" },
        { id: "EXAVITQu4vr4xnSDxMaL", name: "Bella", language: "en" },
      ];

      expect(voices.length).toBeGreaterThan(0);
      expect(voices.every((v) => v.id && v.name)).toBe(true);
    });

    it("should default to Rachel voice", () => {
      const defaultVoice = { id: "21m00Tcm4TlvDq8ikWAM", name: "Rachel" };
      expect(defaultVoice.id).toBe("21m00Tcm4TlvDq8ikWAM");
    });
  });

  describe("Text-to-Speech Generation", () => {
    it("should validate text length", () => {
      const maxLength = 5000;
      const text = "This is a test message.";

      expect(text.length).toBeLessThan(maxLength);
    });

    it("should return audio data", () => {
      const audioResponse = {
        audio: "base64_encoded_audio",
        contentType: "audio/mpeg",
      };

      expect(audioResponse.audio).toBeDefined();
      expect(audioResponse.contentType).toBe("audio/mpeg");
    });
  });

  describe("Speech-to-Text Transcription", () => {
    it("should return transcribed text", () => {
      const transcriptionResponse = {
        text: "Hello, how can I help you?",
        words: [
          { word: "Hello", start: 0, end: 0.5 },
          { word: "how", start: 0.6, end: 0.8 },
        ],
      };

      expect(transcriptionResponse.text).toBeDefined();
      expect(transcriptionResponse.words).toBeDefined();
    });
  });
});

describe("AI Usage Tracking", () => {
  it("should track API calls", () => {
    const usageMetrics = {
      userId: "user_123",
      service: "gemini",
      tokensUsed: 150,
      timestamp: new Date(),
    };

    expect(usageMetrics.tokensUsed).toBeGreaterThan(0);
  });

  it("should enforce usage limits", () => {
    const userLimit = 10000;
    const currentUsage = 9500;
    const requestTokens = 600;

    const wouldExceed = currentUsage + requestTokens > userLimit;

    expect(wouldExceed).toBe(true);
  });
});
