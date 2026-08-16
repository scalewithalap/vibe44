/**
 * =============================================================================
 * SUPPORT VOICE STT (SPEECH-TO-TEXT) API ROUTE
 * =============================================================================
 *
 * POST /api/support/voice/stt
 * Transcribes audio to text using the STT provider (currently ElevenLabs only).
 * Rate-limited to prevent abuse of paid API credits.
 *
 * NOTE: Murf AI does NOT support STT. When VOICE_PROVIDER=murf and no
 * ELEVENLABS_API_KEY is present, this endpoint returns 501.
 *
 * Accepts multipart/form-data with an audio file.
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSTTProvider, isSTTEnabled } from "@/lib/voice";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";
import { getDefaultTierId } from "@/lib/config/pricing";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

export const dynamic = "force-dynamic";

// -----------------------------------------------------------------------------
// REQUEST VALIDATION
// -----------------------------------------------------------------------------

/**
 * Maximum audio file size (10 MB).
 */
const MAX_AUDIO_SIZE = 10 * 1024 * 1024;

/**
 * Accepted audio MIME types.
 */
const ACCEPTED_AUDIO_TYPES = [
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/webm",
  "audio/ogg",
  "audio/m4a",
  "audio/mp4",
  "audio/x-m4a",
  "audio/flac",
  "application/octet-stream", // Fallback for browsers that don't set audio MIME
] as const;

const STTOptionsSchema = z.object({
  languageCode: z.string().min(2).max(10).optional(),
});

// -----------------------------------------------------------------------------
// HANDLER
// -----------------------------------------------------------------------------

/**
 * Handles POST requests for speech-to-text transcription.
 * @param request - Next.js request object with multipart/form-data
 * @returns JSON response with transcribed text
 */
export async function POST(request: NextRequest) {
  const tSupport = await getTranslations("Support");
  const tServerErrors = await getTranslations("serverErrors");

  try {
    // Guard: STT requires ElevenLabs — Murf AI has no STT capability
    if (!isSTTEnabled()) {
      return NextResponse.json(
        { error: tSupport("serverActions.sttNotAvailable") },
        { status: 501 },
      );
    }

    const sttProvider = getSTTProvider();
    if (!sttProvider?.transcribeAudio) {
      return NextResponse.json(
        { error: tSupport("serverActions.sttNotAvailable") },
        { status: 501 },
      );
    }

    // Rate limit to prevent abuse of paid API credits
    const rateLimitResult = await checkRateLimit(request, getDefaultTierId());
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    // Parse multipart form data
    const formData = await request.formData();
    const audioFile = formData.get("audio");

    if (!audioFile || !(audioFile instanceof File)) {
      return NextResponse.json(
        {
          error: tServerErrors("invalidRequest"),
          message: "Missing 'audio' file in form data.",
        },
        { status: 400 },
      );
    }

    // Validate file size
    if (audioFile.size > MAX_AUDIO_SIZE) {
      return NextResponse.json(
        {
          error: tServerErrors("invalidRequest"),
          message: `Audio file exceeds maximum size of ${MAX_AUDIO_SIZE / (1024 * 1024)} MB.`,
        },
        { status: 400 },
      );
    }

    // Validate MIME type (lenient — browsers vary)
    const mimeType = audioFile.type || "application/octet-stream";
    if (
      !ACCEPTED_AUDIO_TYPES.includes(
        mimeType as (typeof ACCEPTED_AUDIO_TYPES)[number],
      )
    ) {
      return NextResponse.json(
        {
          error: tServerErrors("invalidRequest"),
          message: `Unsupported audio format: ${mimeType}. Supported: mp3, wav, webm, ogg, m4a, flac.`,
        },
        { status: 400 },
      );
    }

    // Parse optional parameters
    const optionsParsed = STTOptionsSchema.safeParse({
      languageCode: formData.get("languageCode") ?? undefined,
    });

    if (!optionsParsed.success) {
      log.warn(
        "[Voice STT] Invalid transcription options",
        optionsParsed.error.flatten(),
      );
      return NextResponse.json(
        { error: tServerErrors("invalidRequest") },
        { status: 400 },
      );
    }

    const options = optionsParsed.data;

    // Transcribe using the STT provider (ElevenLabs)
    const result = await sttProvider.transcribeAudio(audioFile, {
      languageCode: options.languageCode,
    });

    return NextResponse.json({
      text: result.text,
      words: result.words,
    });
  } catch (error) {
    log.error("[Voice STT] Error:", error);
    captureError(error, "voice_stt");
    return NextResponse.json(
      { error: tSupport("serverActions.voiceGenerationError") },
      { status: 500 },
    );
  }
}
