/**
 * =============================================================================
 * ELEVENLABS VOICE PROVIDER
 * =============================================================================
 *
 * Self-contained ElevenLabs provider implementing the VoiceProvider interface.
 * Uses the official @elevenlabs/elevenlabs-js SDK.
 *
 * Capabilities:
 * - TTS: eleven_multilingual_v2 model, 29+ languages
 * - STT: scribe_v2 model, diarization, event tagging
 *
 * @module lib/voice/providers/elevenlabs
 * =============================================================================
 */

import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import type {
  VoiceProvider,
  TTSOptions,
  TTSResult,
  TTSBase64Result,
  STTOptions,
  STTResult,
  VoiceInfo,
} from "../types";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

// =============================================================================
// CONFIGURATION
// =============================================================================

/** Default voice ID — "Rachel" natural conversational voice */
const DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM";

/** Default TTS model */
const DEFAULT_MODEL_ID = "eleven_multilingual_v2";

/** Default output format */
const DEFAULT_OUTPUT_FORMAT = "mp3_44100_128";

/** Default STT model */
const DEFAULT_STT_MODEL = "scribe_v2";

// =============================================================================
// AVAILABLE VOICES
// =============================================================================

const ELEVENLABS_VOICES: Record<
  string,
  { name: string; language: string; gender: string; description: string }
> = {
  "21m00Tcm4TlvDq8ikWAM": {
    name: "Rachel",
    language: "English",
    gender: "female",
    description: "Calm, natural conversational voice",
  },
  EXAVITQu4vr4xnSDxMaL: {
    name: "Bella",
    language: "English",
    gender: "female",
    description: "Warm and friendly",
  },
  ErXwobaYiN019PkySvjV: {
    name: "Antoni",
    language: "English",
    gender: "male",
    description: "Well-rounded and versatile",
  },
  MF3mGyEYCl7XYWbV9V6O: {
    name: "Elli",
    language: "English",
    gender: "female",
    description: "Emotional range, young",
  },
  TxGEqnHWrfWFTfGW9XjX: {
    name: "Josh",
    language: "English",
    gender: "male",
    description: "Deep, authoritative",
  },
  VR6AewLTigWG4xSOukaG: {
    name: "Arnold",
    language: "English",
    gender: "male",
    description: "Crisp and clear",
  },
  pNInz6obpgDQGcFmaJgB: {
    name: "Adam",
    language: "English",
    gender: "male",
    description: "Deep, professional",
  },
  yoZ06aMxZJJ28mfd3POQ: {
    name: "Sam",
    language: "English",
    gender: "male",
    description: "Raspy, dynamic",
  },
};

// =============================================================================
// SDK CLIENT (Lazy Singleton)
// =============================================================================

let _client: ElevenLabsClient | null = null;

function getClient(): ElevenLabsClient {
  if (!_client) {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      throw new Error(
        "[ElevenLabs] ELEVENLABS_API_KEY environment variable is required.",
      );
    }
    _client = new ElevenLabsClient({ apiKey });
  }
  return _client;
}

// =============================================================================
// STREAM HELPERS
// =============================================================================

/**
 * Collect all chunks from an async iterable or ReadableStream into an ArrayBuffer.
 */
async function collectStreamToBuffer(
  stream: AsyncIterable<Uint8Array> | ReadableStream<Uint8Array>,
): Promise<ArrayBuffer> {
  const chunks: Uint8Array[] = [];

  if (Symbol.asyncIterator in stream) {
    for await (const chunk of stream as AsyncIterable<Uint8Array>) {
      chunks.push(chunk);
    }
  } else if ("getReader" in stream) {
    const reader = (stream as ReadableStream<Uint8Array>).getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) chunks.push(value);
    }
  } else {
    throw new Error("[ElevenLabs] Unknown stream type from SDK");
  }

  const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
  const buffer = new ArrayBuffer(totalLength);
  const uint8Array = new Uint8Array(buffer);

  let offset = 0;
  for (const chunk of chunks) {
    uint8Array.set(chunk, offset);
    offset += chunk.length;
  }

  return buffer;
}

// =============================================================================
// ELEVENLABS PROVIDER
// =============================================================================

/**
 * ElevenLabs voice provider — full TTS + STT support.
 */
export class ElevenLabsVoiceProvider implements VoiceProvider {
  readonly name = "elevenlabs" as const;

  // ---------------------------------------------------------------------------
  // TTS (Binary)
  // ---------------------------------------------------------------------------

  async generateVoice(text: string, options?: TTSOptions): Promise<TTSResult> {
    const client = getClient();
    const voiceId = options?.voiceId || DEFAULT_VOICE_ID;

    try {
      const audioStream = await client.textToSpeech.convert(voiceId, {
        text,
        modelId: DEFAULT_MODEL_ID,
        outputFormat: DEFAULT_OUTPUT_FORMAT,
      });

      const audioBuffer = await collectStreamToBuffer(audioStream);

      log.debug("[ElevenLabs] Generated audio:", {
        bytes: audioBuffer.byteLength,
      });

      return { audioBuffer, contentType: "audio/mpeg" };
    } catch (error) {
      log.error("[ElevenLabs] generateVoice error:", error);
      captureError(error, "elevenlabs_generate_voice_error");
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // TTS (Base64)
  // ---------------------------------------------------------------------------

  async generateVoiceBase64(
    text: string,
    options?: TTSOptions,
  ): Promise<TTSBase64Result> {
    const { audioBuffer, contentType } = await this.generateVoice(
      text,
      options,
    );
    const audio = Buffer.from(audioBuffer).toString("base64");
    return { audio, contentType };
  }

  // ---------------------------------------------------------------------------
  // TTS (Streaming)
  // ---------------------------------------------------------------------------

  async generateVoiceStream(
    text: string,
    options?: TTSOptions,
  ): Promise<ReadableStream<Uint8Array>> {
    const client = getClient();
    const voiceId = options?.voiceId || DEFAULT_VOICE_ID;

    return client.textToSpeech.stream(voiceId, {
      text,
      modelId: DEFAULT_MODEL_ID,
      outputFormat: DEFAULT_OUTPUT_FORMAT,
    });
  }

  // ---------------------------------------------------------------------------
  // STT
  // ---------------------------------------------------------------------------

  async transcribeAudio(
    audio: Blob | File | ArrayBuffer,
    options?: STTOptions,
  ): Promise<STTResult> {
    const client = getClient();

    // Convert to File if needed (SDK expects File-like)
    let audioFile: File;
    if (audio instanceof File) {
      audioFile = audio;
    } else if (audio instanceof Blob) {
      audioFile = new File([audio], "audio.webm", {
        type: audio.type || "audio/webm",
      });
    } else {
      audioFile = new File([audio], "audio.webm", { type: "audio/webm" });
    }

    const result = await client.speechToText.convert({
      file: audioFile,
      modelId: DEFAULT_STT_MODEL as "scribe_v1" | "scribe_v2",
      languageCode: options?.languageCode,
    });

    // Handle both single and multi-channel responses
    const transcriptResult = result as unknown as {
      text?: string;
      transcript?: string;
      words?: Array<{ text: string; start: number; end: number }>;
    };

    const text = transcriptResult.text || transcriptResult.transcript || "";

    return {
      text,
      words: transcriptResult.words?.map(
        (w: { text: string; start: number; end: number }) => ({
          word: w.text,
          start: w.start,
          end: w.end,
        }),
      ),
    };
  }

  // ---------------------------------------------------------------------------
  // VOICE CATALOG
  // ---------------------------------------------------------------------------

  getAvailableVoices(): VoiceInfo[] {
    return Object.entries(ELEVENLABS_VOICES).map(([id, voice]) => ({
      id,
      name: voice.name,
      language: voice.language,
      gender: voice.gender,
      description: voice.description,
    }));
  }
}
