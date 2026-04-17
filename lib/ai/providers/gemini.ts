/**
 * =============================================================================
 * GEMINI AI PROVIDER
 * =============================================================================
 *
 * Google Gemini implementation of the AIProvider interface.
 * Migrated from lib/ai/client.ts, lib/ai/embeddings.ts,
 * and lib/ai/legal.ts.
 *
 * Models:
 * - Chat/Intent/Legal: gemini-3.1-flash-lite-preview
 * - Embeddings: gemini-embedding-2-preview (3072 dimensions, apiVersion: "v1beta")
 *
 * @module lib/ai/providers/gemini
 * =============================================================================
 */

import { GoogleGenAI, Type } from "@google/genai";
import type {
  AIProvider,
  AIMessage,
  ChatOptions,
  ChatResponse,
  IntentResult,
  EmbeddingResult,
} from "../types";
import { log } from "@/lib/system/logger";

// -----------------------------------------------------------------------------
// CONFIGURATION
// -----------------------------------------------------------------------------

const CHAT_MODEL = "gemini-3.1-flash-lite-preview";
const EMBEDDING_MODEL = "gemini-embedding-2-preview";
const EMBEDDING_DIMENSIONS = 3072;

// -----------------------------------------------------------------------------
// INTENT CLASSIFICATION PROMPT
// -----------------------------------------------------------------------------

const INTENT_CLASSIFICATION_PROMPT = `You are an intent classifier. Analyze the user's message and determine:
1. The intent category
2. Your confidence level (0-1)
3. The language the message is written in (ISO 639-1 code)

Rules:
- "knowledge_query": User is asking about product features, documentation, how-to questions, or seeking factual information.
- "support_request": User has a problem, bug report, billing issue, account issue, or needs technical help.
- "general_question": User is making small talk, asking general questions unrelated to the product, or giving feedback.
- "off_topic": User message is spam, gibberish, inappropriate, or completely unrelated.

CRITICAL: The user may write in ANY language. Detect the language and classify intent regardless of language.`;

// -----------------------------------------------------------------------------
// PROVIDER CLASS
// -----------------------------------------------------------------------------

export class GeminiProvider implements AIProvider {
  readonly name = "Gemini";

  private client: GoogleGenAI;
  private embeddingClient: GoogleGenAI;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "[GeminiProvider] GEMINI_API_KEY is required. Set the environment variable before using AI features.",
      );
    }
    this.client = new GoogleGenAI({ apiKey });
    // gemini-embedding-2-preview requires v1beta API version
    this.embeddingClient = new GoogleGenAI({ apiKey, apiVersion: "v1beta" });
  }

  // ---------------------------------------------------------------------------
  // CHAT
  // ---------------------------------------------------------------------------

  async chat(
    messages: AIMessage[],
    options?: ChatOptions,
  ): Promise<ChatResponse> {
    const contents = this.convertMessages(messages);

    const response = await this.client.models.generateContent({
      model: CHAT_MODEL,
      contents,
      config: {
        systemInstruction: options?.systemInstruction,
        temperature: options?.temperature,
        maxOutputTokens: options?.maxOutputTokens,
      },
    });

    return {
      text: response.text || "",
      finishReason: response.candidates?.[0]?.finishReason || undefined,
    };
  }

  // ---------------------------------------------------------------------------
  // STREAM CHAT
  // ---------------------------------------------------------------------------

  async *streamChat(
    messages: AIMessage[],
    options?: ChatOptions,
  ): AsyncIterable<string> {
    const contents = this.convertMessages(messages);

    const response = await this.client.models.generateContentStream({
      model: CHAT_MODEL,
      contents,
      config: {
        systemInstruction: options?.systemInstruction,
        temperature: options?.temperature,
        maxOutputTokens: options?.maxOutputTokens,
      },
    });

    for await (const chunk of response) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // INTENT CLASSIFICATION
  // ---------------------------------------------------------------------------

  async classifyIntent(input: string): Promise<IntentResult> {
    const defaultResult: IntentResult = {
      intent: "general_question",
      confidence: 0.5,
      language: "en",
    };

    try {
      const response = await this.client.models.generateContent({
        model: CHAT_MODEL,
        contents: [{ role: "user", parts: [{ text: input }] }],
        config: {
          systemInstruction: INTENT_CLASSIFICATION_PROMPT,
          temperature: 0,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              intent: {
                type: Type.STRING,
                enum: [
                  "knowledge_query",
                  "general_question",
                  "support_request",
                  "off_topic",
                ],
                description: "The classified intent category",
              },
              confidence: {
                type: Type.NUMBER,
                description: "Confidence score between 0 and 1",
              },
              language: {
                type: Type.STRING,
                description:
                  "ISO 639-1 language code of the input message (e.g., 'en', 'es', 'fr')",
              },
            },
            required: ["intent", "confidence", "language"],
          },
        },
      });

      const raw = response.text?.trim();
      if (!raw) return defaultResult;

      const parsed = JSON.parse(raw) as Record<string, unknown>;

      const validIntents = [
        "knowledge_query",
        "general_question",
        "support_request",
        "off_topic",
      ];

      return {
        intent: validIntents.includes(parsed.intent as string)
          ? (parsed.intent as IntentResult["intent"])
          : "general_question",
        confidence:
          typeof parsed.confidence === "number"
            ? Math.max(0, Math.min(1, parsed.confidence))
            : 0.5,
        language: typeof parsed.language === "string" ? parsed.language : "en",
      };
    } catch (error) {
      log.error("[GeminiProvider] Intent classification error:", error);
      return defaultResult;
    }
  }

  // ---------------------------------------------------------------------------
  // EMBEDDINGS
  // ---------------------------------------------------------------------------

  async generateEmbedding(text: string): Promise<EmbeddingResult> {
    const response = await this.embeddingClient.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: text,
      config: {
        outputDimensionality: EMBEDDING_DIMENSIONS,
      },
    });

    const embedding = response.embeddings?.[0]?.values;
    if (!embedding || embedding.length === 0) {
      throw new Error("[GeminiProvider] No embedding returned from Gemini API");
    }

    // Guard: Ensure output matches the expected dimensionality for pgvector.
    // Some models may ignore `outputDimensionality` and return their default (e.g., 768).
    // Truncate if too long, zero-pad if too short to prevent pgvector dimension mismatch errors.
    let finalEmbedding = embedding;
    if (embedding.length !== EMBEDDING_DIMENSIONS) {
      log.warn(
        `[GeminiProvider] Embedding dimension mismatch: got ${embedding.length}, expected ${EMBEDDING_DIMENSIONS}. Adjusting to match DB schema.`,
      );
      if (embedding.length > EMBEDDING_DIMENSIONS) {
        finalEmbedding = embedding.slice(0, EMBEDDING_DIMENSIONS);
      } else {
        finalEmbedding = [
          ...embedding,
          ...new Array(EMBEDDING_DIMENSIONS - embedding.length).fill(0),
        ];
      }
    }

    return {
      embedding: finalEmbedding,
      dimensions: finalEmbedding.length,
    };
  }

  // ---------------------------------------------------------------------------
  // STRUCTURED OUTPUT
  // ---------------------------------------------------------------------------

  async generateStructuredOutput<T>(
    prompt: string,
    schema: unknown,
  ): Promise<T> {
    const response = await this.client.models.generateContent({
      model: CHAT_MODEL,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        temperature: 0.3,
        responseMimeType: "application/json",
        responseSchema: schema as Parameters<
          typeof this.client.models.generateContent
        >[0]["config"] extends infer C
          ? C extends { responseSchema?: infer S }
            ? S
            : never
          : never,
      },
    });

    const raw = response.text?.trim();
    if (!raw) {
      throw new Error(
        "[GeminiProvider] Empty response from structured output generation",
      );
    }

    return JSON.parse(raw) as T;
  }

  // ---------------------------------------------------------------------------
  // HEALTH CHECK
  // ---------------------------------------------------------------------------

  async isAvailable(): Promise<boolean> {
    return !!process.env.GEMINI_API_KEY;
  }

  // ---------------------------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------------------------

  /**
   * Convert AIMessage[] to Gemini Content[] format.
   * Filters out system messages (handled via systemInstruction).
   * Maps "assistant" → "model" role.
   */
  private convertMessages(
    messages: AIMessage[],
  ): Array<{ role: string; parts: Array<{ text: string }> }> {
    return messages
      .filter((msg) => msg.role !== "system")
      .map((msg) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      }));
  }
}
