/**
 * =============================================================================
 * ELEVENLABS VOICE CLIENT
 * =============================================================================
 *
 * Wrapper for ElevenLabs API.
 * - Text-to-Speech (TTS): High-quality AI voice synthesis
 * - Speech-to-Text (STT): Audio transcription
 * =============================================================================
 */

import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";

// -----------------------------------------------------------------------------
// CONFIGURATION
// -----------------------------------------------------------------------------

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;

if (!ELEVENLABS_API_KEY) {
  console.warn(
    "[ElevenLabs] ELEVENLABS_API_KEY not set. Voice features will be disabled.",
  );
}

// Initialize client (lazy singleton — cached after first use)
let _elevenLabsClient: ElevenLabsClient | null = null;

const getClient = () => {
  if (!_elevenLabsClient) {
    if (!ELEVENLABS_API_KEY) {
      throw new Error("ELEVENLABS_API_KEY environment variable is required");
    }
    _elevenLabsClient = new ElevenLabsClient({ apiKey: ELEVENLABS_API_KEY });
  }
  return _elevenLabsClient;
};

// Default voice ID - "Rachel" natural conversational voice
const DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM";

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

/**
 * Voice Options interface definition.
 */
export interface VoiceOptions {
  voiceId?: string;
  modelId?: string;
  outputFormat?: "mp3_44100_128" | "mp3_22050_32" | "pcm_16000" | "pcm_22050";
}

/**
 * Transcription Options interface definition.
 */
export interface TranscriptionOptions {
  modelId?: "scribe_v1" | "scribe_v2";
  languageCode?: string;
  tagAudioEvents?: boolean;
  diarize?: boolean;
}

// -----------------------------------------------------------------------------
// VOICE GENERATION
// -----------------------------------------------------------------------------

/**
 * Generate speech audio from text using ElevenLabs.
 * Returns audio as ArrayBuffer for playback.
 */
export async function generateVoice(
  text: string,
  options: VoiceOptions = {},
): Promise<{ audioBuffer: ArrayBuffer; contentType: string }> {
  const client = getClient();
  const voiceId = options.voiceId || DEFAULT_VOICE_ID;
  const outputFormat = options.outputFormat || "mp3_44100_128";
  const modelId = options.modelId || "eleven_multilingual_v2";

  try {
    const audioStream = await client.textToSpeech.convert(voiceId, {
      text,
      modelId,
      outputFormat,
    });

    // Collect chunks from the stream
    const chunks: Uint8Array[] = [];

    // Handle both async iterable (Node.js) and ReadableStream (browser) patterns
    if (Symbol.asyncIterator in audioStream) {
      // Async iterable pattern (Node.js SDK returns this)
      for await (const chunk of audioStream as AsyncIterable<Uint8Array>) {
        chunks.push(chunk);
      }
    } else if ("getReader" in audioStream) {
      // ReadableStream pattern (browser)
      const reader = (audioStream as ReadableStream<Uint8Array>).getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) chunks.push(value);
      }
    } else {
      throw new Error("Unknown stream type returned from ElevenLabs API");
    }

    // Combine chunks into single ArrayBuffer
    const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
    const audioBuffer = new ArrayBuffer(totalLength);
    const uint8Array = new Uint8Array(audioBuffer);

    let offset = 0;
    for (const chunk of chunks) {
      uint8Array.set(chunk, offset);
      offset += chunk.length;
    }

    console.log("[ElevenLabs] Generated audio:", {
      chunks: chunks.length,
      totalBytes: totalLength,
    });

    return {
      audioBuffer,
      contentType: "audio/mpeg",
    };
  } catch (error) {
    console.error("[ElevenLabs] generateVoice error:", error);
    throw error;
  }
}

/**
 * Generate voice and return as base64 encoded string.
 * Useful for embedding in JSON responses.
 */
export async function generateVoiceBase64(
  text: string,
  options: VoiceOptions = {},
): Promise<{ audio: string; contentType: string }> {
  const { audioBuffer, contentType } = await generateVoice(text, options);

  // Convert ArrayBuffer to base64 using Node.js Buffer (more reliable than btoa)
  const audio = Buffer.from(audioBuffer).toString("base64");

  return { audio, contentType };
}

/**
 * Generate voice as a streaming response.
 * Returns a ReadableStream for real-time audio streaming.
 */
export async function generateVoiceStream(
  text: string,
  options: VoiceOptions = {},
): Promise<ReadableStream<Uint8Array>> {
  const client = getClient();
  const voiceId = options.voiceId || DEFAULT_VOICE_ID;
  const outputFormat = options.outputFormat || "mp3_44100_128";
  const modelId = options.modelId || "eleven_multilingual_v2";

  const audioStream = await client.textToSpeech.stream(voiceId, {
    text,
    modelId,
    outputFormat,
  });

  return audioStream;
}

// -----------------------------------------------------------------------------
// SPEECH TRANSCRIPTION
// -----------------------------------------------------------------------------

/**
 * Transcribe audio to text using ElevenLabs Speech-to-Text.
 * Accepts audio as Blob, File, or ArrayBuffer.
 */
export async function transcribeAudio(
  audio: Blob | File | ArrayBuffer,
  options: TranscriptionOptions = {},
): Promise<{
  text: string;
  words?: Array<{ word: string; start: number; end: number }>;
}> {
  const client = getClient();

  // Convert to File if needed
  let audioFile: File;
  if (audio instanceof File) {
    audioFile = audio;
  } else if (audio instanceof Blob) {
    audioFile = new File([audio], "audio.webm", {
      type: audio.type || "audio/webm",
    });
  } else {
    // ArrayBuffer
    audioFile = new File([audio], "audio.webm", { type: "audio/webm" });
  }

  const result = await client.speechToText.convert({
    file: audioFile,
    modelId: (options.modelId ?? "scribe_v2") as "scribe_v1" | "scribe_v2",
    languageCode: options.languageCode,
    tagAudioEvents: options.tagAudioEvents,
    diarize: options.diarize,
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

// -----------------------------------------------------------------------------
// AVAILABLE VOICES
// -----------------------------------------------------------------------------

export const AVAILABLE_VOICES = {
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
} as const;

/**
 * Voice Id type definition.
 */
export type VoiceId = keyof typeof AVAILABLE_VOICES;
