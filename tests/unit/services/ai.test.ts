/**
 * =============================================================================
 * AI SERVICE UNIT TESTS
 * =============================================================================
 *
 * Tests for lib/ai/gemini.ts (chat, chatStream) and
 * lib/ai/elevenlabs.ts (generateVoice, transcribeAudio).
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// GEMINI MOCKS
// =============================================================================

vi.stubEnv("GEMINI_API_KEY", "test_gemini_key");
vi.stubEnv("ELEVENLABS_API_KEY", "test_elevenlabs_key");

const mockGenerateContent = vi.fn();
const mockGenerateContentStream = vi.fn();

vi.mock("@google/genai", () => {
  // Must use `function` (not arrow) so it can be called with `new`
  const GoogleGenAI = function (this: unknown) {
    return {
      models: {
        generateContent: (...args: unknown[]) => mockGenerateContent(...args),
        generateContentStream: (...args: unknown[]) =>
          mockGenerateContentStream(...args),
      },
    };
  };
  return { GoogleGenAI, Content: {} };
});

// =============================================================================
// ELEVENLABS MOCKS
// =============================================================================

const mockTTSConvert = vi.fn();
const mockSTTConvert = vi.fn();

vi.mock("@elevenlabs/elevenlabs-js", () => {
  const ElevenLabsClient = function (this: unknown) {
    return {
      textToSpeech: {
        convert: (...args: unknown[]) => mockTTSConvert(...args),
      },
      speechToText: {
        convert: (...args: unknown[]) => mockSTTConvert(...args),
      },
    };
  };
  return { ElevenLabsClient };
});

// =============================================================================
// TESTS
// =============================================================================

describe("AI Services", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  // ---------------------------------------------------------------------------
  // Gemini chat
  // ---------------------------------------------------------------------------

  describe("Gemini chat", () => {
    it("should return response text from Gemini", async () => {
      mockGenerateContent.mockResolvedValue({
        text: "Hello! How can I help you?",
        usageMetadata: { totalTokenCount: 42 },
      });

      const { chat } = await import("@/lib/ai/gemini");
      const result = await chat("Hello");

      expect(result.message).toBe("Hello! How can I help you?");
      expect(result.tokensUsed).toBe(42);
      expect(mockGenerateContent).toHaveBeenCalledWith(
        expect.objectContaining({
          model: "gemini-2.5-flash-lite",
          contents: expect.arrayContaining([
            { role: "user", parts: [{ text: "Hello" }] },
          ]),
        }),
      );
    });

    it("should include user context in system instruction", async () => {
      mockGenerateContent.mockResolvedValue({
        text: "Personalized response",
        usageMetadata: { totalTokenCount: 10 },
      });

      const { chat } = await import("@/lib/ai/gemini");
      await chat("Help me", [], "Pro tier user, active since 2024");

      const callArgs = mockGenerateContent.mock.calls[0][0];
      expect(callArgs.config.systemInstruction).toContain(
        "Pro tier user, active since 2024",
      );
    });

    it("should convert history to Gemini format", async () => {
      mockGenerateContent.mockResolvedValue({
        text: "Follow-up response",
        usageMetadata: {},
      });

      const { chat } = await import("@/lib/ai/gemini");
      await chat("Follow up", [
        { role: "user", content: "First message" },
        { role: "assistant", content: "First reply" },
      ]);

      const callArgs = mockGenerateContent.mock.calls[0][0];
      expect(callArgs.contents[0]).toEqual({
        role: "user",
        parts: [{ text: "First message" }],
      });
      expect(callArgs.contents[1]).toEqual({
        role: "model",
        parts: [{ text: "First reply" }],
      });
    });

    it("should handle empty text response gracefully", async () => {
      mockGenerateContent.mockResolvedValue({
        text: "",
        usageMetadata: {},
      });

      const { chat } = await import("@/lib/ai/gemini");
      const result = await chat("Test");

      expect(result.message).toContain("couldn't generate");
    });
  });

  // ---------------------------------------------------------------------------
  // Gemini chatStream
  // ---------------------------------------------------------------------------

  describe("Gemini chatStream", () => {
    it("should yield streamed text chunks", async () => {
      const chunks = [{ text: "Hello" }, { text: " world" }, { text: "!" }];

      mockGenerateContentStream.mockResolvedValue({
        [Symbol.asyncIterator]: async function* () {
          for (const chunk of chunks) {
            yield chunk;
          }
        },
      });

      const { chatStream } = await import("@/lib/ai/gemini");
      const collected: string[] = [];
      for await (const chunk of chatStream("Hello")) {
        collected.push(chunk);
      }

      expect(collected).toEqual(["Hello", " world", "!"]);
    });
  });

  // ---------------------------------------------------------------------------
  // ElevenLabs generateVoice
  // ---------------------------------------------------------------------------

  describe("ElevenLabs generateVoice", () => {
    it("should call TTS and return audio buffer", async () => {
      // generateVoice expects an async iterable from textToSpeech.convert
      const audioData = new Uint8Array([1, 2, 3, 4]);
      const asyncIterable = {
        [Symbol.asyncIterator]: async function* () {
          yield audioData;
        },
      };

      mockTTSConvert.mockResolvedValue(asyncIterable);

      const { generateVoice } = await import("@/lib/ai/elevenlabs");
      const result = await generateVoice("Hello world");

      expect(result.audioBuffer).toBeDefined();
      expect(result.audioBuffer.byteLength).toBe(4);
      expect(result.contentType).toBe("audio/mpeg");
      expect(mockTTSConvert).toHaveBeenCalledWith(
        expect.any(String), // voiceId
        expect.objectContaining({
          text: "Hello world",
        }),
      );
    });
  });

  // ---------------------------------------------------------------------------
  // ElevenLabs transcribeAudio
  // ---------------------------------------------------------------------------

  describe("ElevenLabs transcribeAudio", () => {
    it("should call STT and return transcription text", async () => {
      mockSTTConvert.mockResolvedValue({
        text: "Transcribed text here",
        words: [{ text: "Transcribed", start: 0, end: 0.5 }],
      });

      const { transcribeAudio } = await import("@/lib/ai/elevenlabs");
      const audioBlob = new Blob([new Uint8Array([1, 2, 3])]);
      const result = await transcribeAudio(audioBlob);

      expect(result.text).toBe("Transcribed text here");
      expect(result.words).toEqual([
        { word: "Transcribed", start: 0, end: 0.5 },
      ]);
    });
  });
});
