/**
 * =============================================================================
 * GOOGLE GEMINI CLIENT
 * =============================================================================
 *
 * Wrapper for Google Gemini API (Gemini 3 Flash).
 * Used for AI-powered customer support chat.
 * =============================================================================
 */

import { GoogleGenAI, Content } from "@google/genai";
import { config } from "../config";

// -----------------------------------------------------------------------------
// CONFIGURATION
// -----------------------------------------------------------------------------

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL_ID = "gemini-2.5-flash-lite"; // Gemini 2.5 Flash Lite - fast, capable model

if (!GEMINI_API_KEY) {
  console.warn(
    "[Gemini] GEMINI_API_KEY not set. AI features will be disabled.",
  );
}

// -----------------------------------------------------------------------------
// CLIENT INSTANCE
// -----------------------------------------------------------------------------

let aiClient: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  if (!aiClient) {
    if (!GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  }
  return aiClient;
}

// -----------------------------------------------------------------------------
// SYSTEM PROMPT
// -----------------------------------------------------------------------------

const SUPPORT_SYSTEM_PROMPT = `You are a helpful, friendly, and professional customer support agent for "${config.app.name}" - a SaaS boilerplate product.

Your responsibilities:
1. Answer questions about the product, features, and pricing
2. Help troubleshoot technical issues
3. Assist with account and billing inquiries
4. Provide guidance on using the product effectively

Guidelines:
- Be concise but thorough
- Use a warm and professional tone
- If you don't know something, say so honestly
- Never share sensitive information or make promises you can't keep
- For complex issues, recommend contacting human support

User Context (if available) will be provided to help you give personalized responses.`;

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

/**
 * Chat Message interface definition.
 */
export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

/**
 * Chat Response interface definition.
 */
export interface ChatResponse {
  message: string;
  tokensUsed?: number;
}

// -----------------------------------------------------------------------------
// CHAT FUNCTION
// -----------------------------------------------------------------------------

/**
 * Send a message to Gemini and get a response.
 * Supports multi-turn conversation via history.
 */
export async function chat(
  message: string,
  history: ChatMessage[] = [],
  userContext?: string,
): Promise<ChatResponse> {
  const client = getClient();

  // Build system instruction with optional user context
  let systemInstruction = SUPPORT_SYSTEM_PROMPT;
  if (userContext) {
    systemInstruction += `\n\n--- USER CONTEXT ---\n${userContext}`;
  }

  // Convert history to Gemini format
  const formattedHistory: Content[] = history
    .filter((msg) => msg.role !== "system")
    .map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

  // Create chat session
  const response = await client.models.generateContent({
    model: MODEL_ID,
    contents: [
      ...formattedHistory,
      { role: "user", parts: [{ text: message }] },
    ],
    config: {
      systemInstruction,
    },
  });

  return {
    message:
      response.text || "I apologize, but I couldn't generate a response.",
    tokensUsed: response.usageMetadata?.totalTokenCount,
  };
}

/**
 * Create a streaming chat session for real-time responses.
 */
export async function* chatStream(
  message: string,
  history: ChatMessage[] = [],
  userContext?: string,
): AsyncGenerator<string, void, unknown> {
  const client = getClient();

  let systemInstruction = SUPPORT_SYSTEM_PROMPT;
  if (userContext) {
    systemInstruction += `\n\n--- USER CONTEXT ---\n${userContext}`;
  }

  const formattedHistory: Content[] = history
    .filter((msg) => msg.role !== "system")
    .map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

  const response = await client.models.generateContentStream({
    model: MODEL_ID,
    contents: [
      ...formattedHistory,
      { role: "user", parts: [{ text: message }] },
    ],
    config: {
      systemInstruction,
    },
  });

  for await (const chunk of response) {
    if (chunk.text) {
      yield chunk.text;
    }
  }
}
