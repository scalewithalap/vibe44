/**
 * =============================================================================
 * VOICE MODULE — UNIVERSAL PROVIDER FACTORY
 * =============================================================================
 *
 * Central entry point for all voice functionality.
 * Mirrors the Universal Payment Adapter (lib/payments/index.ts) and
 * Universal AI Adapter (lib/ai/index.ts) architecture.
 *
 * CONFIGURATION:
 * Set VOICE_PROVIDER environment variable to switch providers:
 * - 'elevenlabs' (default) — Full TTS + STT
 * - 'murf' — TTS only (Falcon streaming + Gen2 studio quality)
 *
 * USAGE:
 * ```ts
 * import { getVoiceProvider, isSTTEnabled } from '@/lib/voice';
 *
 * const voice = getVoiceProvider();
 * const { audioBuffer } = await voice.generateVoice("Hello!", { format: "mp3" });
 *
 * if (isSTTEnabled()) {
 *   const { text } = await voice.transcribeAudio!(audioBlob);
 * }
 * ```
 *
 * NEVER import ElevenLabs or Murf SDKs directly in application code.
 * Always use getVoiceProvider().
 *
 * @module lib/voice
 * =============================================================================
 */

import type { VoiceProvider, VoiceProviderType } from "./types";
import { DEFAULT_VOICE_PROVIDER } from "./types";
import { ElevenLabsVoiceProvider } from "./providers/elevenlabs";
import { MurfVoiceProvider } from "./providers/murf";

// Re-export types for convenience
export type {
  VoiceProvider,
  VoiceProviderType,
  TTSOptions,
  TTSResult,
  TTSBase64Result,
  STTOptions,
  STTResult,
  VoiceInfo,
} from "./types";

// =============================================================================
// PROVIDER CACHE (Singleton)
// =============================================================================

/**
 * Cached provider instances — instantiated once, reused across requests.
 *
 * NOTE: In serverless environments (e.g., Vercel), this cache persists
 * across requests in warm containers. Safe for concurrent reads.
 */
const providerCache: Partial<Record<VoiceProviderType, VoiceProvider>> = {};

// =============================================================================
// PROVIDER FACTORY
// =============================================================================

/**
 * Instantiate a voice provider by type. Validates API key availability.
 */
function createProvider(type: VoiceProviderType): VoiceProvider {
  switch (type) {
    case "elevenlabs": {
      if (!process.env.ELEVENLABS_API_KEY) {
        throw new Error(
          `[Voice] ELEVENLABS_API_KEY is required when VOICE_PROVIDER=elevenlabs. Set it in your .env file.`,
        );
      }
      return new ElevenLabsVoiceProvider();
    }
    case "murf": {
      if (!process.env.MURFAI_API_KEY) {
        throw new Error(
          `[Voice] MURFAI_API_KEY is required when VOICE_PROVIDER=murf. Set it in your .env file.`,
        );
      }
      return new MurfVoiceProvider();
    }
    default:
      throw new Error(
        `[Voice] Unknown VOICE_PROVIDER: "${type}". Supported values: elevenlabs, murf.`,
      );
  }
}

// =============================================================================
// PUBLIC API
// =============================================================================

/**
 * Get the currently configured voice provider (singleton).
 *
 * Reads `VOICE_PROVIDER` env var: "elevenlabs" | "murf"
 * Defaults to "elevenlabs" if unset.
 *
 * @returns The configured VoiceProvider instance
 * @throws Error if the required API key for the chosen provider is missing
 */
export function getVoiceProvider(): VoiceProvider {
  const providerType =
    (process.env.VOICE_PROVIDER as VoiceProviderType) || DEFAULT_VOICE_PROVIDER;

  if (providerCache[providerType]) {
    return providerCache[providerType];
  }

  const provider = createProvider(providerType);
  providerCache[providerType] = provider;

  return provider;
}

/**
 * Check if Speech-to-Text (STT) is available.
 *
 * STT requires ElevenLabs specifically (Murf has no STT API).
 * Returns true if ElevenLabs API key is present, regardless of VOICE_PROVIDER.
 *
 * When false, the Mic button should be hidden in the chat widget UI.
 */
export function isSTTEnabled(): boolean {
  return !!process.env.ELEVENLABS_API_KEY;
}

/**
 * Check if any supported voice provider is configured.
 *
 * @returns True if at least one voice API key is available
 */
export function isVoiceProviderAvailable(): boolean {
  return !!(process.env.ELEVENLABS_API_KEY || process.env.MURFAI_API_KEY);
}

/**
 * Get the STT provider (always ElevenLabs, if available).
 *
 * Use this when you need to transcribe audio regardless of the active
 * TTS provider. Returns null if ElevenLabs is not configured.
 */
export function getSTTProvider(): VoiceProvider | null {
  if (!process.env.ELEVENLABS_API_KEY) return null;

  if (providerCache["elevenlabs"]) {
    return providerCache["elevenlabs"];
  }

  const provider = new ElevenLabsVoiceProvider();
  providerCache["elevenlabs"] = provider;
  return provider;
}
