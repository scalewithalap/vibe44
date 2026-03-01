/**
 * =============================================================================
 * GOOGLE GEMINI CLIENT — SHARED SINGLETON
 * =============================================================================
 *
 * Single GoogleGenAI instance shared across all AI modules (chat, embeddings).
 * Prevents duplicate client instantiation and ensures consistent configuration.
 *
 * USAGE:
 * ```ts
 * import { getGeminiClient } from "@/lib/ai/client";
 * const client = getGeminiClient();
 * ```
 * =============================================================================
 */

import { GoogleGenAI } from "@google/genai";

// Lazy singleton — initialized on first use, fails fast if key is missing
let _client: GoogleGenAI | null = null;

/**
 * Get the shared GoogleGenAI client instance.
 * Creates a singleton on first call; reuses it on subsequent calls.
 *
 * @throws Error if GEMINI_API_KEY is not set
 */
export function getGeminiClient(): GoogleGenAI {
  if (!_client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "[Gemini] GEMINI_API_KEY is required. Set the environment variable before using AI features.",
      );
    }
    _client = new GoogleGenAI({ apiKey });
  }
  return _client;
}

/**
 * Check if Gemini AI features are available.
 */
export function isGeminiEnabled(): boolean {
  return !!process.env.GEMINI_API_KEY;
}
