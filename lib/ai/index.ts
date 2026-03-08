/**
 * =============================================================================
 * AI MODULE INDEX
 * =============================================================================
 *
 * Central export for all AI-related utilities.
 * Uses named exports for optimal tree-shaking.
 * =============================================================================
 */

// Shared Gemini Client
export { getGeminiClient, isGeminiEnabled } from "./client";

// Gemini AI Chat
export { chat, chatStream } from "./gemini";
export type { ChatMessage, ChatResponse } from "./gemini";

// ElevenLabs AI TTS & STT
export {
  generateVoice,
  generateVoiceBase64,
  generateVoiceStream,
  transcribeAudio,
  AVAILABLE_VOICES,
} from "./elevenlabs";
export type { VoiceOptions, VoiceId } from "./elevenlabs";

// User Context
export {
  getUserContext,
  formatContextForAI,
  getFormattedUserContext,
} from "./context";
export type { UserContext } from "./context";

// AI Legal Document Generation
export { generateLegalDocument } from "./legal";
export type { LegalDocContext, LegalDocResult } from "./legal";
