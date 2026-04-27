/**
 * =============================================================================
 * MURF AI VOICE PROVIDER ADAPTER
 * =============================================================================
 *
 * TTS-only provider using Murf AI's REST API (raw fetch, no SDK dependency).
 *
 * Capabilities:
 * - TTS (Streaming): Falcon model — ultra-fast, <130ms TTFA
 * - TTS (Non-Streaming): Gen2 model — studio-quality, customizable
 * - STT: ❌ Not supported
 *
 * API Reference:
 * - Generate: POST https://global.api.murf.ai/v1/speech/generate
 * - Stream:   POST https://global.api.murf.ai/v1/speech/stream
 * - Voices:   GET  https://global.api.murf.ai/v1/speech/voices
 *
 * Auth: `api-key` header
 *
 * @see https://murf.ai/api/docs/introduction/overview
 * @module lib/voice/providers/murf
 * =============================================================================
 */

import type {
  VoiceProvider,
  TTSOptions,
  TTSResult,
  TTSBase64Result,
  VoiceInfo,
} from "../types";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { sanitizeUrl } from "@/lib/security/ssrf";

// =============================================================================
// CONFIGURATION
// =============================================================================

const MURF_API_KEY = process.env.MURFAI_API_KEY;

/** Base API endpoint */
const MURF_BASE_URL = "https://api.murf.ai/v1/speech";

/** Default voice — "Natalie" (en-US, female, natural conversational) */
const DEFAULT_VOICE_ID = "Natalie";

/** Map our format names to Murf's uppercase format enum */
const FORMAT_MAP: Record<string, string> = {
  mp3: "MP3",
  wav: "WAV",
  ogg: "OGG",
};

// =============================================================================
// AVAILABLE VOICES (Curated subset — full list via API)
// =============================================================================

const MURF_VOICES: VoiceInfo[] = [
  {
    id: "Natalie",
    name: "Natalie",
    language: "English (US)",
    gender: "female",
    description: "Warm, natural conversational voice",
  },
  {
    id: "Matthew",
    name: "Matthew",
    language: "English (US)",
    gender: "male",
    description: "Clear, professional narrator",
  },
  {
    id: "Terrell",
    name: "Terrell",
    language: "English (US)",
    gender: "male",
    description: "Deep, authoritative voice",
  },
  {
    id: "Julia",
    name: "Julia",
    language: "English (US)",
    gender: "female",
    description: "Expressive and dynamic",
  },
  {
    id: "Ken",
    name: "Ken",
    language: "English (US)",
    gender: "male",
    description: "Versatile with multiple styles",
  },
  {
    id: "Ariana",
    name: "Ariana",
    language: "English (US)",
    gender: "female",
    description: "Young, energetic voice",
  },
  {
    id: "Miles",
    name: "Miles",
    language: "English (US)",
    gender: "male",
    description: "Friendly and approachable",
  },
  {
    id: "Ava",
    name: "Ava",
    language: "English (US)",
    gender: "female",
    description: "Calm and professional",
  },
];

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Get the Murf API key or throw if missing.
 */
function getApiKey(): string {
  if (!MURF_API_KEY) {
    throw new Error(
      "[Murf] MURFAI_API_KEY environment variable is required when VOICE_PROVIDER=murf.",
    );
  }
  return MURF_API_KEY;
}

/**
 * Build standard headers for Murf API requests.
 */
function getHeaders(): Record<string, string> {
  return {
    "api-key": getApiKey(),
    "Content-Type": "application/json",
  };
}

// =============================================================================
// MURF PROVIDER
// =============================================================================

/**
 * Murf AI voice provider — TTS only (Falcon + Gen2 models).
 *
 * STT is NOT supported by Murf. The `transcribeAudio` method is intentionally
 * not defined, causing the factory to fall back to ElevenLabs for STT.
 */
export class MurfVoiceProvider implements VoiceProvider {
  readonly name = "murf" as const;

  // ---------------------------------------------------------------------------
  // TTS (Non-Streaming) — Gen2 Model
  // ---------------------------------------------------------------------------

  async generateVoice(text: string, options?: TTSOptions): Promise<TTSResult> {
    const format = options?.format || "mp3";

    const response = await fetch(`${MURF_BASE_URL}/generate`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        text,
        voiceId: options?.voiceId || DEFAULT_VOICE_ID,
        format: FORMAT_MAP[format] || "MP3",
        locale: options?.locale,
        style: options?.style,
        sampleRate: 44100,
        encodeAsBase64: false,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "Unknown error");
      log.error("[Murf] Generate error:", response.status, errorBody);
      captureError(new Error(`Murf Generate error: ${response.status}`), "murf_generate_error");
      throw new Error(`[Murf] TTS generation failed (${response.status})`);
    }

    const data = (await response.json()) as {
      audioFile?: string;
      encodedAudio?: string;
    };

    if (!data.audioFile) {
      throw new Error("[Murf] No audioFile URL in response");
    }

    const safeAudioUrl = sanitizeUrl(data.audioFile);
    if (!safeAudioUrl) {
      throw new Error("[Murf] Unsafe audioFile URL in response");
    }

    // Download the audio file from the returned URL
    const audioResponse = await fetch(safeAudioUrl);
    if (!audioResponse.ok) {
      throw new Error(
        `[Murf] Failed to download audio (${audioResponse.status})`,
      );
    }

    const audioBuffer = await audioResponse.arrayBuffer();

    const contentTypeMap: Record<string, string> = {
      mp3: "audio/mpeg",
      wav: "audio/wav",
      ogg: "audio/ogg",
    };

    return {
      audioBuffer,
      contentType: contentTypeMap[format] || "audio/mpeg",
    };
  }

  // ---------------------------------------------------------------------------
  // TTS (Base64) — Gen2 Model with encodeAsBase64
  // ---------------------------------------------------------------------------

  async generateVoiceBase64(
    text: string,
    options?: TTSOptions,
  ): Promise<TTSBase64Result> {
    const format = options?.format || "mp3";

    const response = await fetch(`${MURF_BASE_URL}/generate`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        text,
        voiceId: options?.voiceId || DEFAULT_VOICE_ID,
        format: FORMAT_MAP[format] || "MP3",
        locale: options?.locale,
        style: options?.style,
        sampleRate: 44100,
        encodeAsBase64: true,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "Unknown error");
      log.error("[Murf] Generate base64 error:", response.status, errorBody);
      captureError(new Error(`Murf Generate base64 error: ${response.status}`), "murf_generate_base64_error");
      throw new Error(`[Murf] TTS base64 generation failed (${response.status})`);
    }

    const data = (await response.json()) as {
      encodedAudio?: string;
    };

    if (!data.encodedAudio) {
      throw new Error("[Murf] No encodedAudio in response");
    }

    const contentTypeMap: Record<string, string> = {
      mp3: "audio/mpeg",
      wav: "audio/wav",
      ogg: "audio/ogg",
    };

    return {
      audio: data.encodedAudio,
      contentType: contentTypeMap[format] || "audio/mpeg",
    };
  }

  // ---------------------------------------------------------------------------
  // TTS (Streaming) — Falcon Model
  // ---------------------------------------------------------------------------

  async generateVoiceStream(
    text: string,
    options?: TTSOptions,
  ): Promise<ReadableStream<Uint8Array>> {
    const format = options?.format || "mp3";

    const response = await fetch(`${MURF_BASE_URL}/stream`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        text,
        voiceId: options?.voiceId || DEFAULT_VOICE_ID,
        model: "FALCON",
        format: FORMAT_MAP[format] || "MP3",
        locale: options?.locale,
        style: options?.style,
        sampleRate: 24000,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "Unknown error");
      log.error("[Murf] Stream error:", response.status, errorBody);
      captureError(new Error(`Murf Stream error: ${response.status}`), "murf_stream_error");
      throw new Error(`[Murf] TTS streaming failed (${response.status})`);
    }

    if (!response.body) {
      throw new Error("[Murf] No response body for streaming");
    }

    return response.body;
  }

  // ---------------------------------------------------------------------------
  // STT — NOT SUPPORTED
  // ---------------------------------------------------------------------------
  // `transcribeAudio` is intentionally NOT defined.
  // The factory's `isSTTEnabled()` guard prevents STT calls when Murf is active.

  // ---------------------------------------------------------------------------
  // VOICE CATALOG
  // ---------------------------------------------------------------------------

  getAvailableVoices(): VoiceInfo[] {
    return MURF_VOICES;
  }
}
