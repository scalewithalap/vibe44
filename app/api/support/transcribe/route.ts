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
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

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

    // Parse multipart form data
    const formData = await request.formData();
    const audioFile = formData.get("audio") as File | null;

    if (!audioFile) {
      return NextResponse.json(
        { error: "No audio file provided" },
        { status: 400 },
      );
    }

    // Validate file type
    const allowedTypes = [
      "audio/webm",
      "audio/mp3",
      "audio/mpeg",
      "audio/wav",
      "audio/ogg",
      "audio/mp4",
      "audio/m4a",
    ];
    if (
      !allowedTypes.some((type) => audioFile.type.includes(type.split("/")[1]))
    ) {
      return NextResponse.json(
        { error: "Invalid audio format. Supported: webm, mp3, wav, ogg, m4a" },
        { status: 400 },
      );
    }

    // Limit file size (10MB max)
    const maxSize = 10 * 1024 * 1024;
    if (audioFile.size > maxSize) {
      return NextResponse.json(
        { error: "Audio file too large. Maximum 10MB allowed." },
        { status: 400 },
      );
    }

    // Transcribe audio
    const { text, words } = await transcribeAudio(audioFile);

    if (!text || text.trim() === "") {
      return NextResponse.json(
        { error: "Could not transcribe audio. Please try again." },
        { status: 422 },
      );
    }

    return NextResponse.json({
      text: text.trim(),
      words,
    });
  } catch (error) {
    console.error("[Transcribe] Error:", error);
    return NextResponse.json(
      { error: "Failed to transcribe audio" },
      { status: 500 },
    );
  }
}
