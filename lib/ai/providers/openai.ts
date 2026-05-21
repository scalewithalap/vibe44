/**
 * =============================================================================
 * OPENAI AI PROVIDER
 * =============================================================================
 *
 * OpenAI implementation of the AIProvider interface.
 *
 * Models:
 * - Chat: gpt-5.4-mini (default), overridable via OPENAI_MODEL env var
 * - Embeddings: text-embedding-3-large (3072 dimensions for pgvector compat)
 *
 * @module lib/ai/providers/openai
 * =============================================================================
 */

import OpenAI from "openai";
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

const DEFAULT_CHAT_MODEL = "gpt-5.4-mini";
const EMBEDDING_MODEL = "text-embedding-3-large";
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

CRITICAL: The user may write in ANY language. Detect the language and classify intent regardless of language.

Respond with a JSON object matching this exact schema:
{
  "intent": "knowledge_query" | "general_question" | "support_request" | "off_topic",
  "confidence": <number between 0 and 1>,
  "language": "<ISO 639-1 code>"
}`;

// -----------------------------------------------------------------------------
// PROVIDER CLASS
// -----------------------------------------------------------------------------

export class OpenAIProvider implements AIProvider {
  readonly name = "OpenAI";

  private client: OpenAI;
  private chatModel: string;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "[OpenAIProvider] OPENAI_API_KEY is required. Set the environment variable before using AI features.",
      );
    }
    this.client = new OpenAI({ apiKey });
    this.chatModel = process.env.OPENAI_MODEL || DEFAULT_CHAT_MODEL;
  }

  // ---------------------------------------------------------------------------
  // CHAT
  // ---------------------------------------------------------------------------

  async chat(
    messages: AIMessage[],
    options?: ChatOptions,
  ): Promise<ChatResponse> {
    const openaiMessages = this.convertMessages(messages, options);

    const response = await this.client.chat.completions.create({
      model: this.chatModel,
      messages: openaiMessages,
      temperature: options?.temperature,
      max_completion_tokens: options?.maxOutputTokens,
    });

    const choice = response.choices[0];

    return {
      text: choice?.message?.content || "",
      finishReason: choice?.finish_reason || undefined,
    };
  }

  // ---------------------------------------------------------------------------
  // STREAM CHAT
  // ---------------------------------------------------------------------------

  async *streamChat(
    messages: AIMessage[],
    options?: ChatOptions,
  ): AsyncIterable<string> {
    const openaiMessages = this.convertMessages(messages, options);

    const stream = await this.client.chat.completions.create({
      model: this.chatModel,
      messages: openaiMessages,
      temperature: options?.temperature,
      max_completion_tokens: options?.maxOutputTokens,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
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
      const response = await this.client.chat.completions.create({
        model: this.chatModel,
        messages: [
          { role: "system", content: INTENT_CLASSIFICATION_PROMPT },
          { role: "user", content: input },
        ],
        temperature: 0,
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "intent_classification",
            strict: true,
            schema: {
              type: "object",
              properties: {
                intent: {
                  type: "string",
                  enum: [
                    "knowledge_query",
                    "general_question",
                    "support_request",
                    "off_topic",
                  ],
                },
                confidence: {
                  type: "number",
                },
                language: {
                  type: "string",
                },
              },
              required: ["intent", "confidence", "language"],
              additionalProperties: false,
            },
          },
        },
      });

      const raw = response.choices[0]?.message?.content?.trim();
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
      log.error("[OpenAIProvider] Intent classification error:", error);
      return defaultResult;
    }
  }

  // ---------------------------------------------------------------------------
  // EMBEDDINGS
  // ---------------------------------------------------------------------------

  async generateEmbedding(text: string): Promise<EmbeddingResult> {
    const response = await this.client.embeddings.create({
      model: EMBEDDING_MODEL,
      input: text,
      dimensions: EMBEDDING_DIMENSIONS,
    });

    const embedding = response.data[0]?.embedding;
    if (!embedding || embedding.length === 0) {
      throw new Error("[OpenAIProvider] No embedding returned from OpenAI API");
    }
    if (embedding.length !== EMBEDDING_DIMENSIONS) {
      throw new Error(
        `[OpenAIProvider] unexpected embedding dimension: got ${embedding.length}, expected ${EMBEDDING_DIMENSIONS}`,
      );
    }

    return {
      embedding,
      dimensions: embedding.length,
    };
  }

  // ---------------------------------------------------------------------------
  // STRUCTURED OUTPUT
  // ---------------------------------------------------------------------------

  async generateStructuredOutput<T>(
    prompt: string,
    schema: unknown,
  ): Promise<T> {
    const response = await this.client.chat.completions.create({
      model: this.chatModel,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "structured_output",
          strict: true,
          schema: schema as Record<string, unknown>,
        },
      },
    });

    const raw = response.choices[0]?.message?.content?.trim();
    if (!raw) {
      throw new Error(
        "[OpenAIProvider] Empty response from structured output generation",
      );
    }

    return JSON.parse(raw) as T;
  }

  // ---------------------------------------------------------------------------
  // HEALTH CHECK
  // ---------------------------------------------------------------------------

  async isAvailable(): Promise<boolean> {
    return !!process.env.OPENAI_API_KEY;
  }

  // ---------------------------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------------------------

  /**
   * Convert AIMessage[] to OpenAI ChatCompletionMessageParam[] format.
   * Optionally prepends a system instruction from ChatOptions.
   */
  private convertMessages(
    messages: AIMessage[],
    options?: ChatOptions,
  ): Array<{ role: "user" | "assistant" | "system"; content: string }> {
    const result: Array<{
      role: "user" | "assistant" | "system";
      content: string;
    }> = [];

    if (options?.systemInstruction) {
      result.push({ role: "system", content: options.systemInstruction });
    }

    for (const msg of messages) {
      result.push({ role: msg.role, content: msg.content });
    }

    return result;
  }
}
