/**
 * =============================================================================
 * AI SERVICE UNIT TESTS
 * =============================================================================
 *
 * Tests for all AI providers (Gemini, OpenAI, Anthropic, DeepSeek) via the
 * Universal AI Provider interface, plus ElevenLabs TTS/STT services.
 *
 * =============================================================================
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// =============================================================================
// ENVIRONMENT STUBS
// =============================================================================

vi.stubEnv("GEMINI_API_KEY", "test_gemini_key");
vi.stubEnv("OPENAI_API_KEY", "test_openai_key");
vi.stubEnv("ANTHROPIC_API_KEY", "test_anthropic_key");
vi.stubEnv("DEEPSEEK_API_KEY", "test_deepseek_key");
vi.stubEnv("ELEVENLABS_API_KEY", "test_elevenlabs_key");

// =============================================================================
// GEMINI MOCKS
// =============================================================================

const mockGeminiGenerateContent = vi.fn();
const mockGeminiGenerateContentStream = vi.fn();
const mockGeminiEmbedContent = vi.fn();

vi.mock("@google/genai", () => {
  const GoogleGenAI = function (this: unknown) {
    return {
      models: {
        generateContent: (...args: unknown[]) =>
          mockGeminiGenerateContent(...args),
        generateContentStream: (...args: unknown[]) =>
          mockGeminiGenerateContentStream(...args),
        embedContent: (...args: unknown[]) => mockGeminiEmbedContent(...args),
      },
    };
  };
  return {
    GoogleGenAI,
    Content: {},
    Type: {
      OBJECT: "OBJECT",
      STRING: "STRING",
      NUMBER: "NUMBER",
      BOOLEAN: "BOOLEAN",
    },
  };
});

// =============================================================================
// OPENAI MOCKS (shared by OpenAI + DeepSeek providers)
// =============================================================================

const mockOpenAIChatCreate = vi.fn();
const mockOpenAIEmbeddingsCreate = vi.fn();

vi.mock("openai", () => {
  const OpenAI = function (this: unknown) {
    return {
      chat: {
        completions: {
          create: (...args: unknown[]) => mockOpenAIChatCreate(...args),
        },
      },
      embeddings: {
        create: (...args: unknown[]) => mockOpenAIEmbeddingsCreate(...args),
      },
    };
  };
  return { default: OpenAI };
});

// =============================================================================
// ANTHROPIC MOCKS
// =============================================================================

const mockAnthropicMessagesCreate = vi.fn();
const mockAnthropicMessagesStream = vi.fn();
const mockAnthropicMessagesParse = vi.fn();
const mockAnthropicJsonSchemaOutputFormat = vi.fn((schema: unknown) => ({
  type: "json_schema",
  schema,
}));

vi.mock("@anthropic-ai/sdk", () => {
  const Anthropic = function (this: unknown) {
    return {
      messages: {
        create: (...args: unknown[]) => mockAnthropicMessagesCreate(...args),
        stream: (...args: unknown[]) => mockAnthropicMessagesStream(...args),
        parse: (...args: unknown[]) => mockAnthropicMessagesParse(...args),
      },
    };
  };
  return { default: Anthropic };
});

vi.mock("@anthropic-ai/sdk/helpers/json-schema", () => ({
  jsonSchemaOutputFormat: (schema: unknown) =>
    mockAnthropicJsonSchemaOutputFormat(schema),
}));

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
    vi.stubEnv("GEMINI_MODEL", "");
    vi.stubEnv("OPENAI_MODEL", "");
    vi.stubEnv("ANTHROPIC_MODEL", "");
    vi.stubEnv("DEEPSEEK_MODEL", "");
  });

  // ===========================================================================
  // GEMINI PROVIDER
  // ===========================================================================

  describe("GeminiProvider", () => {
    describe("chat", () => {
      it("should return response text", async () => {
        mockGeminiGenerateContent.mockResolvedValue({
          text: "Hello! How can I help you?",
          candidates: [{ finishReason: "stop" }],
        });

        const { GeminiProvider } = await import("@/lib/ai/providers/gemini");
        const provider = new GeminiProvider();
        const result = await provider.chat([
          { role: "user", content: "Hello" },
        ]);

        expect(result.text).toBe("Hello! How can I help you?");
        expect(mockGeminiGenerateContent).toHaveBeenCalledWith(
          expect.objectContaining({
            model: "gemini-3.5-flash",
            contents: expect.arrayContaining([
              { role: "user", parts: [{ text: "Hello" }] },
            ]),
          }),
        );
      });

      it("should support GEMINI_MODEL override", async () => {
        vi.stubEnv("GEMINI_MODEL", "gemini-3.5-flash-lite");
        mockGeminiGenerateContent.mockResolvedValue({
          text: "Override response",
          candidates: [{ finishReason: "stop" }],
        });

        const { GeminiProvider } = await import("@/lib/ai/providers/gemini");
        const provider = new GeminiProvider();
        await provider.chat([{ role: "user", content: "Hello" }]);

        expect(mockGeminiGenerateContent).toHaveBeenCalledWith(
          expect.objectContaining({
            model: "gemini-3.5-flash-lite",
          }),
        );
      });

      it("should pass systemInstruction through options", async () => {
        mockGeminiGenerateContent.mockResolvedValue({
          text: "Personalized response",
          candidates: [{ finishReason: "stop" }],
        });

        const { GeminiProvider } = await import("@/lib/ai/providers/gemini");
        const provider = new GeminiProvider();
        await provider.chat([{ role: "user", content: "Help me" }], {
          systemInstruction: "You are a helpful bot",
        });

        const callArgs = mockGeminiGenerateContent.mock.calls[0][0];
        expect(callArgs.config.systemInstruction).toBe("You are a helpful bot");
      });

      it("should convert assistant role to model role", async () => {
        mockGeminiGenerateContent.mockResolvedValue({
          text: "Follow-up response",
          candidates: [{ finishReason: "stop" }],
        });

        const { GeminiProvider } = await import("@/lib/ai/providers/gemini");
        const provider = new GeminiProvider();
        await provider.chat([
          { role: "user", content: "First message" },
          { role: "assistant", content: "First reply" },
          { role: "user", content: "Follow up" },
        ]);

        const callArgs = mockGeminiGenerateContent.mock.calls[0][0];
        expect(callArgs.contents[1]).toEqual({
          role: "model",
          parts: [{ text: "First reply" }],
        });
      });

      it("should handle empty text response gracefully", async () => {
        mockGeminiGenerateContent.mockResolvedValue({
          text: "",
          candidates: [{ finishReason: "stop" }],
        });

        const { GeminiProvider } = await import("@/lib/ai/providers/gemini");
        const provider = new GeminiProvider();
        const result = await provider.chat([{ role: "user", content: "Test" }]);

        expect(result.text).toBe("");
      });
    });

    describe("streamChat", () => {
      it("should yield streamed text chunks", async () => {
        const chunks = [{ text: "Hello" }, { text: " world" }, { text: "!" }];

        mockGeminiGenerateContentStream.mockResolvedValue({
          [Symbol.asyncIterator]: async function* () {
            for (const chunk of chunks) {
              yield chunk;
            }
          },
        });

        const { GeminiProvider } = await import("@/lib/ai/providers/gemini");
        const provider = new GeminiProvider();
        const collected: string[] = [];
        for await (const chunk of provider.streamChat([
          { role: "user", content: "Hello" },
        ])) {
          collected.push(chunk);
        }

        expect(collected).toEqual(["Hello", " world", "!"]);
      });
    });

    describe("generateEmbedding", () => {
      it("should return a Gemini 3072-dimension embedding vector", async () => {
        const fakeEmbedding = Array.from({ length: 3072 }, (_, i) => i * 0.001);
        mockGeminiEmbedContent.mockResolvedValue({
          embeddings: [{ values: fakeEmbedding }],
        });

        const { GeminiProvider } = await import("@/lib/ai/providers/gemini");
        const provider = new GeminiProvider();
        const result = await provider.generateEmbedding("Test text");

        expect(result.embedding).toEqual(fakeEmbedding);
        expect(result.dimensions).toBe(3072);
        expect(mockGeminiEmbedContent).toHaveBeenCalledWith(
          expect.objectContaining({
            model: "gemini-embedding-2",
            contents: "Test text",
            config: { outputDimensionality: 3072 },
          }),
        );
      });

      it("should reject unexpected Gemini embedding dimensions", async () => {
        mockGeminiEmbedContent.mockResolvedValue({
          embeddings: [{ values: [0.1, 0.2, 0.3] }],
        });

        const { GeminiProvider } = await import("@/lib/ai/providers/gemini");
        const provider = new GeminiProvider();

        await expect(provider.generateEmbedding("Test text")).rejects.toThrow(
          "unexpected embedding dimension",
        );
      });
    });
  });

  // ===========================================================================
  // OPENAI PROVIDER
  // ===========================================================================

  describe("OpenAIProvider", () => {
    describe("chat", () => {
      it("should return response text", async () => {
        mockOpenAIChatCreate.mockResolvedValue({
          choices: [
            {
              message: { content: "OpenAI response" },
              finish_reason: "stop",
            },
          ],
        });

        const { OpenAIProvider } = await import("@/lib/ai/providers/openai");
        const provider = new OpenAIProvider();
        const result = await provider.chat([
          { role: "user", content: "Hello" },
        ]);

        expect(result.text).toBe("OpenAI response");
        expect(result.finishReason).toBe("stop");
        expect(mockOpenAIChatCreate).toHaveBeenCalledWith(
          expect.objectContaining({
            model: "gpt-5.4-mini",
          }),
        );
      });

      it("should prepend systemInstruction as system message", async () => {
        mockOpenAIChatCreate.mockResolvedValue({
          choices: [
            { message: { content: "Response" }, finish_reason: "stop" },
          ],
        });

        const { OpenAIProvider } = await import("@/lib/ai/providers/openai");
        const provider = new OpenAIProvider();
        await provider.chat([{ role: "user", content: "Help" }], {
          systemInstruction: "You are a helpful assistant",
        });

        const callArgs = mockOpenAIChatCreate.mock.calls[0][0];
        expect(callArgs.messages[0]).toEqual({
          role: "system",
          content: "You are a helpful assistant",
        });
        expect(callArgs.messages[1]).toEqual({
          role: "user",
          content: "Help",
        });
      });

      it("should handle empty response gracefully", async () => {
        mockOpenAIChatCreate.mockResolvedValue({
          choices: [{ message: { content: "" }, finish_reason: "stop" }],
        });

        const { OpenAIProvider } = await import("@/lib/ai/providers/openai");
        const provider = new OpenAIProvider();
        const result = await provider.chat([{ role: "user", content: "Test" }]);

        expect(result.text).toBe("");
      });
    });

    describe("streamChat", () => {
      it("should yield streamed text chunks", async () => {
        const streamChunks = [
          { choices: [{ delta: { content: "Hello" } }] },
          { choices: [{ delta: { content: " world" } }] },
          { choices: [{ delta: { content: "!" } }] },
        ];

        mockOpenAIChatCreate.mockResolvedValue({
          [Symbol.asyncIterator]: async function* () {
            for (const chunk of streamChunks) {
              yield chunk;
            }
          },
        });

        const { OpenAIProvider } = await import("@/lib/ai/providers/openai");
        const provider = new OpenAIProvider();
        const collected: string[] = [];
        for await (const chunk of provider.streamChat([
          { role: "user", content: "Hello" },
        ])) {
          collected.push(chunk);
        }

        expect(collected).toEqual(["Hello", " world", "!"]);
      });
    });

    describe("generateEmbedding", () => {
      it("should return embedding vector", async () => {
        const fakeEmbedding = Array.from({ length: 3072 }, (_, i) => i * 0.001);
        mockOpenAIEmbeddingsCreate.mockResolvedValue({
          data: [{ embedding: fakeEmbedding }],
        });

        const { OpenAIProvider } = await import("@/lib/ai/providers/openai");
        const provider = new OpenAIProvider();
        const result = await provider.generateEmbedding("Test text");

        expect(result.embedding).toEqual(fakeEmbedding);
        expect(result.dimensions).toBe(3072);
        expect(mockOpenAIEmbeddingsCreate).toHaveBeenCalledWith(
          expect.objectContaining({
            model: "text-embedding-3-large",
            input: "Test text",
            dimensions: 3072,
          }),
        );
      });

      it("should reject unexpected OpenAI embedding dimensions", async () => {
        mockOpenAIEmbeddingsCreate.mockResolvedValue({
          data: [{ embedding: [0.1, 0.2, 0.3] }],
        });

        const { OpenAIProvider } = await import("@/lib/ai/providers/openai");
        const provider = new OpenAIProvider();

        await expect(provider.generateEmbedding("Test text")).rejects.toThrow(
          "unexpected embedding dimension",
        );
      });
    });
  });

  // ===========================================================================
  // ANTHROPIC PROVIDER
  // ===========================================================================

  describe("AnthropicProvider", () => {
    describe("chat", () => {
      it("should return response text from text block", async () => {
        mockAnthropicMessagesCreate.mockResolvedValue({
          content: [{ type: "text", text: "Claude response" }],
          stop_reason: "end_turn",
        });

        const { AnthropicProvider } =
          await import("@/lib/ai/providers/anthropic");
        const provider = new AnthropicProvider();
        const result = await provider.chat([
          { role: "user", content: "Hello" },
        ]);

        expect(result.text).toBe("Claude response");
        expect(result.finishReason).toBe("end_turn");
        expect(mockAnthropicMessagesCreate).toHaveBeenCalledWith(
          expect.objectContaining({
            model: "claude-sonnet-4-6",
          }),
        );
      });

      it("should pass system instruction as separate system param", async () => {
        mockAnthropicMessagesCreate.mockResolvedValue({
          content: [{ type: "text", text: "Response" }],
          stop_reason: "end_turn",
        });

        const { AnthropicProvider } =
          await import("@/lib/ai/providers/anthropic");
        const provider = new AnthropicProvider();
        await provider.chat([{ role: "user", content: "Help" }], {
          systemInstruction: "You are Claude",
        });

        const callArgs = mockAnthropicMessagesCreate.mock.calls[0][0];
        expect(callArgs.system).toBe("You are Claude");
        expect(callArgs.messages).toEqual([{ role: "user", content: "Help" }]);
      });

      it("should handle empty content array", async () => {
        mockAnthropicMessagesCreate.mockResolvedValue({
          content: [],
          stop_reason: "end_turn",
        });

        const { AnthropicProvider } =
          await import("@/lib/ai/providers/anthropic");
        const provider = new AnthropicProvider();
        const result = await provider.chat([{ role: "user", content: "Test" }]);

        expect(result.text).toBe("");
      });
    });

    describe("streamChat", () => {
      it("should yield streamed text deltas", async () => {
        const streamEvents = [
          {
            type: "content_block_delta",
            delta: { type: "text_delta", text: "Hello" },
          },
          {
            type: "content_block_delta",
            delta: { type: "text_delta", text: " world" },
          },
          { type: "message_stop" },
        ];

        mockAnthropicMessagesStream.mockReturnValue({
          [Symbol.asyncIterator]: async function* () {
            for (const event of streamEvents) {
              yield event;
            }
          },
        });

        const { AnthropicProvider } =
          await import("@/lib/ai/providers/anthropic");
        const provider = new AnthropicProvider();
        const collected: string[] = [];
        for await (const chunk of provider.streamChat([
          { role: "user", content: "Hello" },
        ])) {
          collected.push(chunk);
        }

        expect(collected).toEqual(["Hello", " world"]);
      });
    });

    describe("generateEmbedding", () => {
      it("should throw — Anthropic does not support embeddings", async () => {
        const { AnthropicProvider } =
          await import("@/lib/ai/providers/anthropic");
        const provider = new AnthropicProvider();

        await expect(provider.generateEmbedding()).rejects.toThrow(
          "does not support embeddings",
        );
      });
    });

    describe("generateStructuredOutput", () => {
      it("should use Anthropic structured output parsing", async () => {
        const schema = {
          type: "object",
          properties: {
            title: { type: "string" },
          },
          required: ["title"],
          additionalProperties: false,
        };
        mockAnthropicMessagesParse.mockResolvedValue({
          parsed_output: { title: "Privacy Policy" },
        });

        const { AnthropicProvider } =
          await import("@/lib/ai/providers/anthropic");
        const provider = new AnthropicProvider();
        const result = await provider.generateStructuredOutput<{
          title: string;
        }>("Generate structured output", schema);

        expect(result).toEqual({ title: "Privacy Policy" });
        expect(mockAnthropicJsonSchemaOutputFormat).toHaveBeenCalledWith(
          schema,
        );
        expect(mockAnthropicMessagesParse).toHaveBeenCalledWith(
          expect.objectContaining({
            model: "claude-sonnet-4-6",
            output_config: {
              format: {
                type: "json_schema",
                schema,
              },
            },
          }),
        );
      });
    });
  });

  // ===========================================================================
  // DEEPSEEK PROVIDER
  // ===========================================================================

  describe("DeepSeekProvider", () => {
    describe("chat", () => {
      it("should return response text via OpenAI-compatible SDK", async () => {
        mockOpenAIChatCreate.mockResolvedValue({
          choices: [
            {
              message: { content: "DeepSeek response" },
              finish_reason: "stop",
            },
          ],
        });

        const { DeepSeekProvider } =
          await import("@/lib/ai/providers/deepseek");
        const provider = new DeepSeekProvider();
        const result = await provider.chat([
          { role: "user", content: "Hello" },
        ]);

        expect(result.text).toBe("DeepSeek response");
        expect(result.finishReason).toBe("stop");
        expect(mockOpenAIChatCreate).toHaveBeenCalledWith(
          expect.objectContaining({
            model: "deepseek-v4-flash",
            max_tokens: 4096,
          }),
        );
        expect(mockOpenAIChatCreate.mock.calls[0][0]).not.toHaveProperty(
          "max_completion_tokens",
        );
      });

      it("should prepend systemInstruction as system message", async () => {
        mockOpenAIChatCreate.mockResolvedValue({
          choices: [
            { message: { content: "Response" }, finish_reason: "stop" },
          ],
        });

        const { DeepSeekProvider } =
          await import("@/lib/ai/providers/deepseek");
        const provider = new DeepSeekProvider();
        await provider.chat([{ role: "user", content: "Help" }], {
          systemInstruction: "You are DeepSeek",
        });

        const callArgs = mockOpenAIChatCreate.mock.calls[0][0];
        expect(callArgs.messages[0]).toEqual({
          role: "system",
          content: "You are DeepSeek",
        });
      });
    });

    describe("streamChat", () => {
      it("should yield streamed text chunks", async () => {
        const streamChunks = [
          { choices: [{ delta: { content: "Deep" } }] },
          { choices: [{ delta: { content: "Seek" } }] },
        ];

        mockOpenAIChatCreate.mockResolvedValue({
          [Symbol.asyncIterator]: async function* () {
            for (const chunk of streamChunks) {
              yield chunk;
            }
          },
        });

        const { DeepSeekProvider } =
          await import("@/lib/ai/providers/deepseek");
        const provider = new DeepSeekProvider();
        const collected: string[] = [];
        for await (const chunk of provider.streamChat([
          { role: "user", content: "Hello" },
        ])) {
          collected.push(chunk);
        }

        expect(collected).toEqual(["Deep", "Seek"]);
      });
    });

    describe("generateEmbedding", () => {
      it("should throw — DeepSeek does not support embeddings", async () => {
        const { DeepSeekProvider } =
          await import("@/lib/ai/providers/deepseek");
        const provider = new DeepSeekProvider();

        await expect(provider.generateEmbedding()).rejects.toThrow(
          "does not support embeddings",
        );
      });
    });
  });

  // ===========================================================================
  // ELEVENLABS
  // ===========================================================================

  describe("ElevenLabs generateVoice", () => {
    it("should call TTS and return audio buffer", async () => {
      const audioData = new Uint8Array([1, 2, 3, 4]);
      const asyncIterable = {
        [Symbol.asyncIterator]: async function* () {
          yield audioData;
        },
      };

      mockTTSConvert.mockResolvedValue(asyncIterable);

      const { ElevenLabsVoiceProvider } =
        await import("@/lib/voice/providers/elevenlabs");
      const provider = new ElevenLabsVoiceProvider();
      const result = await provider.generateVoice("Hello world");

      expect(result.audioBuffer).toBeDefined();
      expect(result.audioBuffer.byteLength).toBe(4);
      expect(result.contentType).toBe("audio/mpeg");
      expect(mockTTSConvert).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          text: "Hello world",
        }),
      );
    });
  });

  describe("ElevenLabs transcribeAudio", () => {
    it("should call STT and return transcription text", async () => {
      mockSTTConvert.mockResolvedValue({
        text: "Transcribed text here",
        words: [{ text: "Transcribed", start: 0, end: 0.5 }],
      });

      const { ElevenLabsVoiceProvider } =
        await import("@/lib/voice/providers/elevenlabs");
      const provider = new ElevenLabsVoiceProvider();
      const audioBlob = new Blob([new Uint8Array([1, 2, 3])]);
      const result = await provider.transcribeAudio(audioBlob);

      expect(result.text).toBe("Transcribed text here");
      expect(result.words).toEqual([
        { word: "Transcribed", start: 0, end: 0.5 },
      ]);
    });
  });
});
