/**
 * =============================================================================
 * SUPPORT VOICE API ROUTE
 * =============================================================================
 *
 * POST /api/support/voice
 * Generates voice audio from text using ElevenLabs TTS.
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  generateVoice,
  generateVoiceBase64,
  generateVoiceStream,
  AVAILABLE_VOICES,
} from "@/lib/ai/elevenlabs";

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
  try {
    // Parse and validate request
    const body = await request.json();
    const parsed = VoiceRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { text, voiceId, format, stream, base64 } = parsed.data;

    // Note: Voice API is accessible to both authenticated users and guests
    // for a seamless voice chat experience

    // Handle streaming response
    if (stream) {
      const audioStream = await generateVoiceStream(text, {
        voiceId,
      });

      if (!audioStream) {
        return NextResponse.json(
          { error: "Failed to generate voice stream" },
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
      const { audio, contentType } = await generateVoiceBase64(text, {
        voiceId,
      });

      console.log("[Voice API] Generated base64 audio:", {
        audioLength: audio?.length,
        contentType,
        textLength: text.length,
      });

      return NextResponse.json({
        audio,
        contentType,
        format,
      });
    }

    // Handle binary response
    const { audioBuffer, contentType } = await generateVoice(text, {
      voiceId,
    });

    return new Response(audioBuffer, {
      headers: {
        "Content-Type": contentType,
        "Content-Length": audioBuffer.byteLength.toString(),
      },
    });
  } catch (error) {
    console.error("[Voice] Error:", error);
    return NextResponse.json(
      { error: "Failed to generate voice" },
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
export async function GET() {
  return NextResponse.json({
    voices: Object.entries(AVAILABLE_VOICES).map(([id, voice]) => ({
      id,
      ...voice,
    })),
  });
}
