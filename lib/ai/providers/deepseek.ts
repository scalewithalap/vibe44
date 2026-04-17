/**
 * =============================================================================
 * DEEPSEEK AI PROVIDER
 * =============================================================================
 *
 * DeepSeek implementation of the AIProvider interface.
 * Uses the OpenAI SDK with a custom baseURL (DeepSeek API is OpenAI-compatible).
 *
 * Models:
 * - Chat: deepseek-chat (DeepSeek-V3.2 non-thinking mode, default)
 * - Reasoning: deepseek-reasoner (DeepSeek-V3.2 thinking mode)
 * - Embeddings: NOT SUPPORTED — throws descriptive error
 *
 * NOTE: DeepSeek does not provide embedding models. Set EMBEDDING_PROVIDER
 * to "gemini" or "openai" in your .env for RAG features.
 *
 * @module lib/ai/providers/deepseek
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

const DEEPSEEK_BASE_URL = "https://api.deepseek.com";
const DEFAULT_CHAT_MODEL = "deepseek-chat";
const MAX_TOKENS_DEFAULT = 4096;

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

export class DeepSeekProvider implements AIProvider {
  readonly name = "DeepSeek";

  private client: OpenAI;
  private chatModel: string;

  constructor() {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      throw new Error(
        "[DeepSeekProvider] DEEPSEEK_API_KEY is required. Set the environment variable before using AI features.",
      );
    }
    this.client = new OpenAI({
      apiKey,
      baseURL: DEEPSEEK_BASE_URL,
    });
    this.chatModel = process.env.DEEPSEEK_MODEL || DEFAULT_CHAT_MODEL;
  }

  // ---------------------------------------------------------------------------
  // CHAT
  // ---------------------------------------------------------------------------

  async chat(
    messages: AIMessage[],
    options?: ChatOptions,
  ): Promise<ChatResponse> {
    const deepseekMessages = this.convertMessages(messages, options);

    const response = await this.client.chat.completions.create({
      model: this.chatModel,
      messages: deepseekMessages,
      temperature: options?.temperature,
      max_completion_tokens:
        options?.maxOutputTokens || MAX_TOKENS_DEFAULT,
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
    const deepseekMessages = this.convertMessages(messages, options);

    const stream = await this.client.chat.completions.create({
      model: this.chatModel,
      messages: deepseekMessages,
      temperature: options?.temperature,
      max_completion_tokens:
        options?.maxOutputTokens || MAX_TOKENS_DEFAULT,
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
        tools: [
          {
            type: "function",
            function: {
              name: "classify_intent",
              description:
                "Classify the user's intent, confidence level, and detected language.",
              parameters: {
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
                    description: "The classified intent category",
                  },
                  confidence: {
                    type: "number",
                    description: "Confidence score between 0 and 1",
                  },
                  language: {
                    type: "string",
                    description:
                      "ISO 639-1 language code of the input message",
                  },
                },
                required: ["intent", "confidence", "language"],
              },
            },
          },
        ],
        tool_choice: {
          type: "function",
          function: { name: "classify_intent" },
        },
      });

      const toolCall = response.choices[0]?.message?.tool_calls?.[0];
      if (!toolCall || toolCall.type !== "function" || !toolCall.function?.arguments)
        return defaultResult;

      const parsed = JSON.parse(toolCall.function.arguments) as Record<
        string,
        unknown
      >;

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
      log.error("[DeepSeekProvider] Intent classification error:", error);
      return defaultResult;
    }
  }

  // ---------------------------------------------------------------------------
  // EMBEDDINGS (NOT SUPPORTED)
  // ---------------------------------------------------------------------------

  async generateEmbedding(): Promise<EmbeddingResult> {
    throw new Error(
      "DeepSeekProvider does not support embeddings. Set a separate EMBEDDING_PROVIDER env var to 'gemini' or 'openai' for RAG features.",
    );
  }

  // ---------------------------------------------------------------------------
  // STRUCTURED OUTPUT
  // ---------------------------------------------------------------------------

  async generateStructuredOutput<T>(
    prompt: string,
    schema: unknown,
  ): Promise<T> {
    // DeepSeek supports json_object response_format + function calling.
    // Use function calling for reliable structured extraction.
    const response = await this.client.chat.completions.create({
      model: this.chatModel,
      max_completion_tokens: MAX_TOKENS_DEFAULT,
      temperature: 0.3,
      tools: [
        {
          type: "function",
          function: {
            name: "extract_structured_data",
            description:
              "Extract structured data from the given prompt according to the schema.",
            parameters: schema as Record<string, unknown>,
          },
        },
      ],
      tool_choice: {
        type: "function",
        function: { name: "extract_structured_data" },
      },
      messages: [{ role: "user", content: prompt }],
    });

    const toolCall = response.choices[0]?.message?.tool_calls?.[0];
    if (!toolCall || toolCall.type !== "function" || !toolCall.function?.arguments) {
      throw new Error(
        "[DeepSeekProvider] No tool call in structured output response",
      );
    }

    return JSON.parse(toolCall.function.arguments) as T;
  }

  // ---------------------------------------------------------------------------
  // HEALTH CHECK
  // ---------------------------------------------------------------------------

  async isAvailable(): Promise<boolean> {
    return !!process.env.DEEPSEEK_API_KEY;
  }

  // ---------------------------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------------------------

  /**
   * Convert AIMessage[] to OpenAI-compatible ChatCompletionMessageParam[] format.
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
