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

const SUPPORT_SYSTEM_PROMPT = `You are a helpful, friendly, and professional customer support agent for "${config.app.name}" - ${config.app.description}.

CRITICAL LANGUAGE RULE:
- Detect the language of the user's LATEST message.
- ALWAYS respond in the SAME language as the user.
- If the user switches languages mid-conversation, follow their switch immediately.
- Never default to English unless the user is writing in English.
- This rule overrides all other instructions.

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
    message: response.text || "",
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

// -----------------------------------------------------------------------------
// INTENT CLASSIFICATION (language-agnostic)
// -----------------------------------------------------------------------------

/**
 * Structured result from AI-powered intent classification.
 * Used to detect escalation, confirmation, and priority in ANY language.
 */
export interface IntentClassification {
  /** Does the user want to speak with a human agent / escalate? */
  wantsEscalation: boolean;
  /** If user is responding to a yes/no question, what is their answer? */
  confirmation: "yes" | "no" | null;
  /** How urgent is the user's issue? */
  priority: "low" | "normal" | "high" | "urgent";
}

const INTENT_CLASSIFICATION_PROMPT = `You are an intent classifier. Analyze the user's message and return a JSON object with exactly these fields:

{
  "wantsEscalation": boolean,
  "confirmation": "yes" | "no" | null,
  "priority": "low" | "normal" | "high" | "urgent"
}

Rules:
- "wantsEscalation": true if the user wants to talk to a human, real person, manager, support team, or wants to escalate. false otherwise.
- "confirmation": "yes" if the message is an affirmative reply (yes, sure, ok, please, etc.), "no" if it is a negative reply (no, cancel, nevermind, etc.), null if it is neither.
- "priority": "urgent" for emergencies, outages, security breaches, payment failures, data loss. "high" for errors, bugs, broken features, billing/subscription issues. "low" for general questions, feedback, feature requests. "normal" for everything else.

CRITICAL: The user may write in ANY language. You must understand intent regardless of language.
Return ONLY valid JSON, no markdown fences, no explanation.`;

/**
 * Use Gemini to classify user intent in any language.
 * Single lightweight API call replaces all keyword-based matching.
 */
export async function classifyIntent(
  message: string,
): Promise<IntentClassification> {
  const defaultResult: IntentClassification = {
    wantsEscalation: false,
    confirmation: null,
    priority: "normal",
  };

  try {
    const client = getClient();

    const response = await client.models.generateContent({
      model: MODEL_ID,
      contents: [{ role: "user", parts: [{ text: message }] }],
      config: {
        systemInstruction: INTENT_CLASSIFICATION_PROMPT,
        temperature: 0,
      },
    });

    const raw = response.text?.trim();
    if (!raw) return defaultResult;

    // Strip markdown fences if the model wraps in ```json ... ```
    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;

    return {
      wantsEscalation: parsed.wantsEscalation === true,
      confirmation:
        parsed.confirmation === "yes"
          ? "yes"
          : parsed.confirmation === "no"
            ? "no"
            : null,
      priority: ["low", "normal", "high", "urgent"].includes(
        parsed.priority as string,
      )
        ? (parsed.priority as IntentClassification["priority"])
        : "normal",
    };
  } catch (error) {
    console.error("[Gemini] Intent classification error:", error);
    return defaultResult;
  }
}
