/**
 * =============================================================================
 * ANTHROPIC AI PROVIDER
 * =============================================================================
 *
 * Anthropic Claude implementation of the AIProvider interface.
 *
 * Models:
 * - Chat: claude-sonnet-4-5 (default), overridable via ANTHROPIC_MODEL env var
 * - Embeddings: NOT SUPPORTED — throws descriptive error
 *
 * NOTE: Anthropic does not provide embedding models. Set EMBEDDING_PROVIDER
 * to "gemini" or "openai" in your .env for RAG features.
 *
 * @module lib/ai/providers/anthropic
 * =============================================================================
 */

import Anthropic from "@anthropic-ai/sdk";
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

const DEFAULT_CHAT_MODEL = "claude-sonnet-4-5";
const MAX_TOKENS_DEFAULT = 4096;

// -----------------------------------------------------------------------------
// PROVIDER CLASS
// -----------------------------------------------------------------------------

export class AnthropicProvider implements AIProvider {
  readonly name = "Anthropic";

  private client: Anthropic;
  private chatModel: string;

  constructor() {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error(
        "[AnthropicProvider] ANTHROPIC_API_KEY is required. Set the environment variable before using AI features.",
      );
    }
    this.client = new Anthropic({ apiKey });
    this.chatModel = process.env.ANTHROPIC_MODEL || DEFAULT_CHAT_MODEL;
  }

  // ---------------------------------------------------------------------------
  // CHAT
  // ---------------------------------------------------------------------------

  async chat(
    messages: AIMessage[],
    options?: ChatOptions,
  ): Promise<ChatResponse> {
    const { system, anthropicMessages } = this.convertMessages(
      messages,
      options,
    );

    const response = await this.client.messages.create({
      model: this.chatModel,
      max_tokens: options?.maxOutputTokens || MAX_TOKENS_DEFAULT,
      ...(system ? { system } : {}),
      messages: anthropicMessages,
      temperature: options?.temperature,
    });

    const textBlock = response.content.find(
      (block: Anthropic.ContentBlock) => block.type === "text",
    );

    return {
      text: textBlock && "text" in textBlock ? textBlock.text : "",
      finishReason: response.stop_reason || undefined,
    };
  }

  // ---------------------------------------------------------------------------
  // STREAM CHAT
  // ---------------------------------------------------------------------------

  async *streamChat(
    messages: AIMessage[],
    options?: ChatOptions,
  ): AsyncIterable<string> {
    const { system, anthropicMessages } = this.convertMessages(
      messages,
      options,
    );

    const stream = this.client.messages.stream({
      model: this.chatModel,
      max_tokens: options?.maxOutputTokens || MAX_TOKENS_DEFAULT,
      ...(system ? { system } : {}),
      messages: anthropicMessages,
      temperature: options?.temperature,
    });

    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        yield event.delta.text;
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
      const response = await this.client.messages.create({
        model: this.chatModel,
        max_tokens: 256,
        temperature: 0,
        tools: [
          {
            name: "classify_intent",
            description:
              "Classify the user's intent, confidence level, and detected language.",
            input_schema: {
              type: "object" as const,
              properties: {
                intent: {
                  type: "string",
                  enum: [
                    "knowledge_query",
                    "general_question",
                    "support_request",
                    "off_topic",
                  ],
                  description: "The classified intent category",
                },
                confidence: {
                  type: "number",
                  description: "Confidence score between 0 and 1",
                },
                language: {
                  type: "string",
                  description: "ISO 639-1 language code of the input message",
                },
              },
              required: ["intent", "confidence", "language"],
            },
          },
        ],
        tool_choice: { type: "tool", name: "classify_intent" },
        messages: [
          {
            role: "user",
            content: `Classify the intent of the following message:\n\n"${input}"`,
          },
        ],
      });

      const toolBlock = response.content.find(
        (block: Anthropic.ContentBlock) => block.type === "tool_use",
      );
      if (!toolBlock || toolBlock.type !== "tool_use") return defaultResult;

      const parsed = toolBlock.input as Record<string, unknown>;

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
      log.error("[AnthropicProvider] Intent classification error:", error);
      return defaultResult;
    }
  }

  // ---------------------------------------------------------------------------
  // EMBEDDINGS (NOT SUPPORTED)
  // ---------------------------------------------------------------------------

  async generateEmbedding(): Promise<EmbeddingResult> {
    throw new Error(
      "AnthropicProvider does not support embeddings. Set a separate EMBEDDING_PROVIDER env var to 'gemini' or 'openai' for RAG features.",
    );
  }

  // ---------------------------------------------------------------------------
  // STRUCTURED OUTPUT
  // ---------------------------------------------------------------------------

  async generateStructuredOutput<T>(
    prompt: string,
    schema: unknown,
  ): Promise<T> {
    const response = await this.client.messages.create({
      model: this.chatModel,
      max_tokens: MAX_TOKENS_DEFAULT,
      temperature: 0.3,
      tools: [
        {
          name: "extract_structured_data",
          description:
            "Extract structured data from the given prompt according to the schema.",
          input_schema: schema as Anthropic.Tool["input_schema"],
        },
      ],
      tool_choice: { type: "tool", name: "extract_structured_data" },
      messages: [{ role: "user", content: prompt }],
    });

    const toolBlock = response.content.find(
      (block: Anthropic.ContentBlock) => block.type === "tool_use",
    );
    if (!toolBlock || toolBlock.type !== "tool_use") {
      throw new Error(
        "[AnthropicProvider] No tool_use block in structured output response",
      );
    }

    return toolBlock.input as T;
  }

  // ---------------------------------------------------------------------------
  // HEALTH CHECK
  // ---------------------------------------------------------------------------

  async isAvailable(): Promise<boolean> {
    return !!process.env.ANTHROPIC_API_KEY;
  }

  // ---------------------------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------------------------

  /**
   * Convert AIMessage[] to Anthropic's message format.
   * Extracts system messages and prepends systemInstruction from options.
   */
  private convertMessages(
    messages: AIMessage[],
    options?: ChatOptions,
  ): {
    system: string | undefined;
    anthropicMessages: Array<{ role: "user" | "assistant"; content: string }>;
  } {
    const systemParts: string[] = [];

    if (options?.systemInstruction) {
      systemParts.push(options.systemInstruction);
    }

    const anthropicMessages: Array<{
      role: "user" | "assistant";
      content: string;
    }> = [];

    for (const msg of messages) {
      if (msg.role === "system") {
        systemParts.push(msg.content);
      } else {
        anthropicMessages.push({
          role: msg.role,
          content: msg.content,
        });
      }
    }

    return {
      system: systemParts.length > 0 ? systemParts.join("\n\n") : undefined,
      anthropicMessages,
    };
  }
}
