/**
 * =============================================================================
 * SPEECH-TO-TEXT API ROUTE
 * =============================================================================
 *
 * POST /api/support/transcribe
 * Transcribes audio to text using the STT provider (currently ElevenLabs only).
 * Rate-limited to prevent abuse of paid API credits.
 *
 * NOTE: Murf AI does NOT support STT. When VOICE_PROVIDER=murf and no
 * ELEVENLABS_API_KEY is present, this endpoint returns 501.
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { getSTTProvider, isSTTEnabled } from "@/lib/voice";
import { getTranslations } from "next-intl/server";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";
import { getDefaultTierId } from "@/lib/config/pricing";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

export const dynamic = "force-dynamic";

// -----------------------------------------------------------------------------
// POST HANDLER
// -----------------------------------------------------------------------------

/**
 * Handles POST requests for support transcribe.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  const tSupport = await getTranslations("Support");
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

    const formData = await request.formData();
    const fileValue = formData.get("file");

    if (!fileValue || !(fileValue instanceof File)) {
      return NextResponse.json(
        { error: tSupport("serverActions.noAudioFile") },
        { status: 400 },
      );
    }

    const file = fileValue;

    // Validate file type
    const validTypes = [
      "audio/webm",
      "audio/mp3",
      "audio/mpeg",
      "audio/wav",
      "audio/ogg",
      "audio/mp4",
      "audio/x-m4a",
    ];
    // Simple extension check fallback
    const isM4a = file.name.toLowerCase().endsWith(".m4a");

    const mimeType = file.type.split(";")[0].toLowerCase();
    if (!validTypes.includes(mimeType) && !isM4a) {
      return NextResponse.json(
        {
          error: tSupport("serverActions.invalidAudioFormat"),
        },
        { status: 400 },
      );
    }

    // Validate size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: tSupport("serverActions.audioTooLarge") },
        { status: 400 },
      );
    }

    // Convert File to Blob for the STT provider
    const arrayBuffer = await file.arrayBuffer();
    const audioBlob = new Blob([arrayBuffer], { type: file.type });

    const result = await sttProvider.transcribeAudio(audioBlob);

    if (!result) {
      return NextResponse.json(
        { error: tSupport("serverActions.transcriptionError") },
        { status: 500 },
      );
    }

    return NextResponse.json({ text: result.text });
  } catch (error) {
    log.error("[Transcribe] Error:", error);
    captureError(error, "transcription");
    return NextResponse.json(
      { error: tSupport("serverActions.transcriptionFailed") },
      { status: 500 },
    );
  }
}
