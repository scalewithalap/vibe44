/**
 * =============================================================================
 * SPEECH-TO-TEXT API ROUTE
 * =============================================================================
 *
 * POST /api/support/transcribe
 * Transcribes audio to text using ElevenLabs STT.
 * Rate-limited to prevent abuse of paid API credits.
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { transcribeAudio } from "@/lib/ai/elevenlabs";
import { getTranslations } from "next-intl/server";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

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
  try {
    // Rate limit to prevent abuse of paid ElevenLabs API credits
    const rateLimitResult = await checkRateLimit(request, "free");
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tSupport = await getTranslations("Support");
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: tSupport("serverActions.noAudioFile") },
        { status: 400 },
      );
    }

    // Validate file type
    const validTypes = [
      "audio/webm",
      "audio/mp3",
      "audio/mpeg",
      "audio/wav",
      "audio/ogg",
      "audio/x-m4a",
    ];
    // Simple extension check fallback
    const isM4a = file.name.endsWith(".m4a");

    if (!validTypes.includes(file.type) && !isM4a) {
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

    // Convert File to Blob for ElevenLabs
    const arrayBuffer = await file.arrayBuffer();
    // const buffer = Buffer.from(arrayBuffer); // Not needed for pure fetch/elevenlabs-js usually, but let's see.
    // ElevenLabs SDK usually takes a Blob or File-like object.
    const audioBlob = new Blob([arrayBuffer], { type: file.type });

    const text = await transcribeAudio(audioBlob);

    if (!text) {
      return NextResponse.json(
        { error: tSupport("serverActions.transcriptionError") },
        { status: 500 },
      );
    }

    return NextResponse.json({ text });
  } catch (error) {
    console.error("[Transcribe] Error:", error);
    return NextResponse.json(
      { error: "Failed to transcribe audio" }, // Fallback: tSupport("serverActions.transcriptionFailed")
      { status: 500 },
    );
  }
}
