/**
 * =============================================================================
 * VOICE PROVIDER — TYPES & INTERFACE
 * =============================================================================
 *
 * Defines the universal VoiceProvider interface and shared types.
 * All voice providers (ElevenLabs, Murf AI) implement this interface.
 *
 * Architecture mirrors:
 * - lib/ai/types.ts (AIProvider interface)
 * - lib/payments/types.ts (PaymentProvider interface)
 * - lib/email/types.ts (EmailProvider interface)
 *
 * @module lib/voice/types
 * =============================================================================
 */

// =============================================================================
// PROVIDER TYPES
// =============================================================================

/**
 * Supported voice provider identifiers.
 *
 * - `elevenlabs` — Full TTS + STT (default)
 * - `murf` — TTS only (Falcon streaming + Gen2 studio quality)
 */
export type VoiceProviderType = "elevenlabs" | "murf";

/** Default provider when VOICE_PROVIDER env var is unset. */
export const DEFAULT_VOICE_PROVIDER: VoiceProviderType = "elevenlabs";

// =============================================================================
// TTS (Text-to-Speech) TYPES
// =============================================================================

/**
 * Options for text-to-speech generation.
 */
export interface TTSOptions {
  /** Voice identifier (provider-specific) */
  voiceId?: string;
  /** BCP 47 locale code for multilingual synthesis (e.g., "en-US", "es-ES") */
  locale?: string;
  /** Output audio format */
  format?: "mp3" | "wav" | "ogg";
  /** Voice style (provider-specific, e.g., "Angry", "Conversational") */
  style?: string;
}

/**
 * Result from TTS generation (binary).
 */
export interface TTSResult {
  /** Raw audio data */
  audioBuffer: ArrayBuffer;
  /** MIME type of the audio (e.g., "audio/mpeg") */
  contentType: string;
}

/**
 * Result from TTS generation (base64 encoded).
 */
export interface TTSBase64Result {
  /** Base64-encoded audio string */
  audio: string;
  /** MIME type of the audio (e.g., "audio/mpeg") */
  contentType: string;
}

// =============================================================================
// STT (Speech-to-Text) TYPES
// =============================================================================

/**
 * Options for speech-to-text transcription.
 */
export interface STTOptions {
  /** BCP 47 language code to hint the transcription engine */
  languageCode?: string;
}

/**
 * Result from STT transcription.
 */
export interface STTResult {
  /** Transcribed text */
  text: string;
  /** Word-level timestamps (if supported by provider) */
  words?: Array<{ word: string; start: number; end: number }>;
}

// =============================================================================
// VOICE INFO
// =============================================================================

/**
 * Metadata for an available voice.
 */
export interface VoiceInfo {
  /** Provider-specific voice identifier */
  id: string;
  /** Human-readable display name */
  name: string;
  /** Primary language/locale */
  language: string;
  /** Voice gender */
  gender: string;
  /** Short description of the voice character */
  description: string;
}

// =============================================================================
// VOICE PROVIDER INTERFACE
// =============================================================================

/**
 * Universal Voice Provider interface.
 *
 * All voice providers implement this contract. TTS methods are required.
 * STT is optional because not all providers support it (e.g., Murf AI).
 */
export interface VoiceProvider {
  /** Provider identifier */
  readonly name: VoiceProviderType;

  // ---------------------------------------------------------------------------
  // TTS (Text-to-Speech) — Required
  // ---------------------------------------------------------------------------

  /**
   * Generate speech audio from text.
   * Returns raw audio as ArrayBuffer.
   */
  generateVoice(text: string, options?: TTSOptions): Promise<TTSResult>;

  /**
   * Generate speech audio as base64-encoded string.
   * Useful for embedding in JSON responses.
   */
  generateVoiceBase64(
    text: string,
    options?: TTSOptions,
  ): Promise<TTSBase64Result>;

  /**
   * Generate speech as a streaming response.
   * Returns a ReadableStream for real-time audio playback.
   */
  generateVoiceStream(
    text: string,
    options?: TTSOptions,
  ): Promise<ReadableStream<Uint8Array>>;

  // ---------------------------------------------------------------------------
  // STT (Speech-to-Text) — Optional
  // ---------------------------------------------------------------------------

  /**
   * Transcribe audio to text.
   *
   * Optional — only implemented by providers with STT support (e.g., ElevenLabs).
   * Murf AI does NOT support STT; this method will be `undefined`.
   */
  transcribeAudio?(
    audio: Blob | File | ArrayBuffer,
    options?: STTOptions,
  ): Promise<STTResult>;

  // ---------------------------------------------------------------------------
  // Voice Catalog
  // ---------------------------------------------------------------------------

  /**
   * Get the list of available voices for this provider.
   */
  getAvailableVoices(): VoiceInfo[];
}
