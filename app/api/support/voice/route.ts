/**
 * =============================================================================
 * SUPPORT VOICE API ROUTE
 * =============================================================================
 *
 * POST /api/support/voice
 * Generates voice audio from text using the configured voice provider.
 * Rate-limited to prevent abuse of paid API credits.
 *
 * GET /api/support/voice
 * Returns available voices for the active provider.
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getVoiceProvider } from "@/lib/voice";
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

const VoiceRequestSchema = z.object({
  text: z.string().min(1).max(5000),
  voiceId: z.string().optional(),
  format: z.enum(["mp3", "wav", "ogg"]).optional().default("mp3"),
  stream: z.boolean().optional().default(false),
  base64: z.boolean().optional().default(false),
});

// -----------------------------------------------------------------------------
// HANDLERS
// -----------------------------------------------------------------------------

/**
 * Handles POST requests for support voice.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  const tSupport = await getTranslations("Support");
  const tServerErrors = await getTranslations("serverErrors");
  try {
    // Rate limit to prevent abuse of paid API credits
    const rateLimitResult = await checkRateLimit(request, getDefaultTierId());
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    // Parse and validate request
    const body = await request.json();
    const parsed = VoiceRequestSchema.safeParse(body);

    if (!parsed.success) {
      log.warn("[Voice] Invalid request payload", parsed.error.flatten());
      return NextResponse.json(
        { error: tServerErrors("invalidRequest") },
        { status: 400 },
      );
    }

    const { text, voiceId, format, stream, base64 } = parsed.data;
    const voice = getVoiceProvider();

    // Handle streaming response
    if (stream) {
      const audioStream = await voice.generateVoiceStream(text, {
        voiceId,
        format,
      });

      if (!audioStream) {
        return NextResponse.json(
          { error: tSupport("serverActions.voiceStreamError") },
          { status: 500 },
        );
      }

      return new Response(audioStream, {
        headers: {
          "Content-Type": `audio/${format}`,
          "Transfer-Encoding": "chunked",
        },
      });
    }

    // Handle base64 response (for embedding in JSON)
    if (base64) {
      const { audio, contentType } = await voice.generateVoiceBase64(text, {
        voiceId,
        format,
      });

      return NextResponse.json({
        audio,
        contentType,
        format,
      });
    }

    // Handle binary response
    const { audioBuffer, contentType } = await voice.generateVoice(text, {
      voiceId,
      format,
    });

    return new Response(audioBuffer, {
      headers: {
        "Content-Type": contentType,
        "Content-Length": audioBuffer.byteLength.toString(),
      },
    });
  } catch (error) {
    log.error("[Voice] Error:", error);
    captureError(error, "voice_generation");
    return NextResponse.json(
      { error: tSupport("serverActions.voiceGenerationError") },
      { status: 500 },
    );
  }
}

// -----------------------------------------------------------------------------
// GET AVAILABLE VOICES
// -----------------------------------------------------------------------------

/**
 * Handles GET requests for support voice.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(request: NextRequest) {
  // Rate limit to prevent enumeration abuse (IP-based, free tier)
  const rateLimitResult = await checkRateLimit(request, getDefaultTierId());
  if (!rateLimitResult.success) {
    return createRateLimitResponse(rateLimitResult);
  }

  const voice = getVoiceProvider();
  return NextResponse.json({
    voices: voice.getAvailableVoices(),
  });
}
