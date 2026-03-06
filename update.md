# QA Feature Implementation Walkthrough

## Changes Made

### 1. ElevenLabs STT Upgrade → `scribe_v2`

**File:** [elevenlabs.ts](file:///c:/Users/alapp/Desktop/agentnative-dev/lib/ai/elevenlabs.ts)

```diff:elevenlabs.ts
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
  modelId?: string;
  languageCode?: string;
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
    modelId: "scribe_v1" as const,
    languageCode: options.languageCode,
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
===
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
```

- Upgraded default model from `scribe_v1` → `scribe_v2` (latest per ElevenLabs docs)
- Added `tagAudioEvents` and `diarize` options to [TranscriptionOptions](file:///c:/Users/alapp/Desktop/agentnative-dev/lib/ai/elevenlabs.ts#58-64)
- Typed `modelId` as `"scribe_v1" | "scribe_v2"` for strict safety

---

### 2. New STT API Route

**File:** [stt/route.ts](file:///c:/Users/alapp/Desktop/agentnative-dev/app/api/support/voice/stt/route.ts) [NEW]

- `POST /api/support/voice/stt` — multipart/form-data audio upload
- Validates: file presence, size (10MB max), MIME type (mp3/wav/webm/ogg/m4a/flac)
- Optional params: `languageCode`, `modelId`, `diarize`, `tagAudioEvents`
- Rate limited via `checkRateLimit(request, "free")`
- i18n error messages via `getTranslations()`
- Mirrors the existing TTS route's architecture at `/api/support/voice`

---

### 3. Feature Flag Middleware Redirect

**File:** [proxy.ts](file:///c:/Users/alapp/Desktop/agentnative-dev/proxy.ts)

```diff:proxy.ts
/**
 * =============================================================================
 * ROOT MIDDLEWARE
 * =============================================================================
 *
 * Next.js middleware that runs on every matched request.
 * Handles:
 * 1. Auth session refresh (keeps tokens fresh)
 * 2. Protected route enforcement (redirects unauthenticated users)
 * 3. Admin route gating (redirects non-admins)
 *
 * PROTECTED ROUTES:
 * - /dashboard/* - Main user dashboard
 * - /settings/* - User settings
 * - /billing/* - Subscription management
 * - /api/protected/* - Protected API routes
 *
 * ADMIN ROUTES:
 * - /super-admin/* - Admin panel
 * - /api/admin/* - Admin API routes
 *
 * PUBLIC ROUTES:
 * - Everything else (marketing, blog, auth pages, etc.)
 *
 * @see https://supabase.com/docs/guides/auth/server-side/nextjs
 * =============================================================================
 */

import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/auth/middleware";
import { createClient } from "@supabase/supabase-js";
import { createHmac, randomBytes } from "crypto";
import {
  isRateLimitingEnabled,
  isIPBanned,
  edgeRateLimit,
  recordViolation,
  createRateLimitResponse,
  createBannedResponse,
} from "@/lib/ratelimit";
import { logAuthEvent } from "@/lib/security/alerts";

// =============================================================================
// LOCALE NEGOTIATION (i18n)
// =============================================================================

/**
 * Lightweight Accept-Language parser for edge middleware.
 * Parses the header, ranks by quality factor, and returns
 * the first supported locale match (or undefined).
 *
 * Example: "fr-FR,fr;q=0.9,en-US;q=0.8" → "fr" (if supported)
 */
function negotiateLocale(
  acceptLanguage: string,
  supportedLocales: string[],
): string | undefined {
  if (!acceptLanguage) return undefined;

  const parsed = acceptLanguage
    .split(",")
    .map((part) => {
      const [lang, ...params] = part.trim().split(";");
      const qParam = params.find((p) => p.trim().startsWith("q="));
      const quality = qParam ? parseFloat(qParam.trim().slice(2)) : 1.0;
      return { lang: lang.trim().toLowerCase(), quality };
    })
    .sort((a, b) => b.quality - a.quality);

  for (const { lang } of parsed) {
    // Exact match (e.g., "en" matches "en")
    if (supportedLocales.includes(lang)) return lang;
    // Prefix match (e.g., "en-US" matches "en")
    const prefix = lang.split("-")[0];
    if (supportedLocales.includes(prefix)) return prefix;
  }

  return undefined;
}

// =============================================================================
// ROUTE CONFIGURATION
// =============================================================================

/**
 * Routes that require authentication.
 * Users will be redirected to /login if not authenticated.
 */
const PROTECTED_ROUTES = [
  "/dashboard",
  "/dashboard/settings",
  "/billing",
  "/onboarding",
  "/super-admin",
  "/api/protected",
  "/api/user",
  "/api/billing",
  "/api/developer",
  "/api/invoices",
];

/**
 * Routes that require admin role (super-admin).
 * Non-admin users will be redirected to /dashboard.
 */
const ADMIN_ROUTES = ["/super-admin", "/api/admin"];

/**
 * Auth-related routes.
 * Authenticated users will be redirected away from these.
 * NOTE: /reset-password is NOT included because users must be authenticated
 * (via the recovery link) to reset their password.
 */
const AUTH_ROUTES = ["/login", "/signup", "/forgot-password"];

/**
 * Where to redirect unauthenticated users.
 */
const LOGIN_REDIRECT = "/login";

/**
 * Where to redirect authenticated users from auth pages.
 */
const AUTHENTICATED_REDIRECT = "/dashboard";

/**
 * Where to redirect non-admins from admin pages.
 */
const ADMIN_FORBIDDEN_REDIRECT = "/dashboard";

// =============================================================================
// MIDDLEWARE
// =============================================================================

export async function proxy(request: NextRequest) {
  // ---------------------------------------------------------------------------
  // 0a. CSP Nonce Generation (per-request)
  // ---------------------------------------------------------------------------
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";

  const { pathname } = request.nextUrl;

  // ---------------------------------------------------------------------------
  // 0. Extract Client IP (for rate limiting)
  // ---------------------------------------------------------------------------
  const forwarded = request.headers.get("x-forwarded-for");
  const clientIP = forwarded
    ? forwarded.split(",")[0].trim()
    : (request.headers.get("cf-connecting-ip") ?? "127.0.0.1");

  // ---------------------------------------------------------------------------
  // 1. IP Ban Check (Circuit Breaker) - BEFORE everything else
  // ---------------------------------------------------------------------------
  // Check if IP has been banned due to repeated rate limit violations
  if (isRateLimitingEnabled()) {
    const banned = await isIPBanned(clientIP);
    if (banned) {
      return createBannedResponse();
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Edge Rate Limiting - BEFORE Auth
  // ---------------------------------------------------------------------------
  // This runs BEFORE authentication to prevent resource exhaustion attacks
  // from hammering the authentication database.
  const RATE_LIMIT_EXEMPT = ["/api/health", "/api/cron", "/_next", "/favicon"];
  const isExempt = RATE_LIMIT_EXEMPT.some((route) =>
    pathname.startsWith(route),
  );

  if (isRateLimitingEnabled() && !isExempt) {
    const rateLimitResult = await edgeRateLimit(clientIP);

    if (!rateLimitResult.success) {
      // Record violation for circuit breaker
      const wasBanned = await recordViolation(clientIP);
      if (wasBanned) {
        // Log IP ban as critical security event
        logAuthEvent({
          eventType: "ip_banned",
          ipAddress: clientIP,
          severity: "critical",
          metadata: JSON.stringify({ reason: "rate_limit_circuit_breaker" }),
        }).catch(() => {});
      }
      return createRateLimitResponse(rateLimitResult);
    }
  }

  // ---------------------------------------------------------------------------
  // 2.5. CSRF Validation (Double-Submit Cookie)
  // ---------------------------------------------------------------------------
  // For all state-mutating API requests, verify that the X-CSRF-Token header
  // matches the __csrf_token cookie. Excluded: webhooks (own signature),
  // auth endpoints (pre-auth), guest/public routes, server-to-server.
  const MUTATING_METHODS = ["POST", "PUT", "PATCH", "DELETE"];
  const CSRF_EXEMPT_PREFIXES = [
    "/api/webhooks/",
    "/api/auth/",
    "/api/health",
    "/api/qstash",
    "/api/waitlist",
    "/api/affiliate/track",
  ];
  const CSRF_EXEMPT_EXACT = [
    "/api/billing/guest-checkout",
    "/api/billing/product-checkout",
  ];

  const isMutatingApiRequest =
    pathname.startsWith("/api/") && MUTATING_METHODS.includes(request.method);

  const isCSRFExempt =
    CSRF_EXEMPT_PREFIXES.some((p) => pathname.startsWith(p)) ||
    CSRF_EXEMPT_EXACT.includes(pathname);

  if (isMutatingApiRequest && !isCSRFExempt) {
    const csrfHeader = request.headers.get("X-CSRF-Token");
    const csrfCookie = request.cookies.get("__csrf_token")?.value;

    if (!csrfHeader || !csrfCookie || csrfHeader !== csrfCookie) {
      return NextResponse.json(
        {
          error: "Invalid CSRF token",
          message: "Please refresh the page and try again.",
        },
        { status: 403 },
      );
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Refresh the session (keeps auth tokens fresh)
  // ---------------------------------------------------------------------------
  const sessionResult = await updateSession(request);
  let supabaseResponse = sessionResult.supabaseResponse;
  const { user, supabase } = sessionResult;

  // ---------------------------------------------------------------------------
  // 4. Public route exceptions (bypass protected route check)
  // ---------------------------------------------------------------------------
  const PUBLIC_API_ROUTES = [
    "/api/billing/guest-checkout",
    "/api/billing/product-checkout",
    "/api/billing/product-purchase-status",
  ];
  const isPublicApiRoute = PUBLIC_API_ROUTES.some((route) =>
    pathname.startsWith(route),
  );

  // ---------------------------------------------------------------------------
  // 5. Check protected routes
  // ---------------------------------------------------------------------------
  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route),
  );

  if (isProtectedRoute && !isPublicApiRoute && !user) {
    // User is not authenticated but trying to access protected route
    const loginUrl = new URL(LOGIN_REDIRECT, request.url);

    // Save the attempted URL for redirect after login
    loginUrl.searchParams.set("redirect", pathname);

    return NextResponse.redirect(loginUrl);
  }

  // ---------------------------------------------------------------------------
  // 5a. MFA Enforcement — redirect AAL1 users with enrolled MFA to /login
  // ---------------------------------------------------------------------------
  // After OAuth, Magic Link, or Passkey login, the user has a valid session
  // (AAL1) but may need AAL2 (MFA enrolled). The LoginForm's checkPendingMfa()
  // will auto-detect the pending challenge and show the TOTP UI.
  if (isProtectedRoute && !isPublicApiRoute && user) {
    try {
      const { data: aalData } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

      if (
        aalData &&
        aalData.nextLevel === "aal2" &&
        aalData.currentLevel !== aalData.nextLevel
      ) {
        const mfaUrl = new URL(LOGIN_REDIRECT, request.url);
        mfaUrl.searchParams.set("mfa", "pending");
        return NextResponse.redirect(mfaUrl);
      }
    } catch {
      // Fail closed: redirect to login when MFA check errors
      const mfaUrl = new URL(LOGIN_REDIRECT, request.url);
      mfaUrl.searchParams.set("mfa", "error");
      return NextResponse.redirect(mfaUrl);
    }
  }

  // ---------------------------------------------------------------------------
  // 5b. CSRF Cookie Seeding (for authenticated page routes)
  // ---------------------------------------------------------------------------
  // Server Components cannot set cookies, so we generate the CSRF token here
  // in the middleware (which CAN set cookies) for authenticated users who
  // don't yet have a valid __csrf_token cookie. Only runs on page requests
  // (non-API) to avoid overhead on every API call.
  if (user && isProtectedRoute && !pathname.startsWith("/api/")) {
    const existingCsrf = request.cookies.get("__csrf_token")?.value;
    if (!existingCsrf) {
      const csrfSecret =
        process.env.CSRF_SECRET ||
        process.env.NEXTAUTH_SECRET ||
        (isDev ? "dev-csrf-secret-not-for-production" : "");

      if (csrfSecret) {
        const timestamp = Math.floor(Date.now() / 1000);
        const nonceCsrf = randomBytes(16).toString("hex");
        const payload = `${timestamp}.${nonceCsrf}.${user.id}`;
        const signature = createHmac("sha256", csrfSecret)
          .update(payload)
          .digest("hex");
        const csrfToken = `${timestamp}.${nonceCsrf}.${signature}`;

        // 1. Set on the REQUEST so the cookie is part of the forwarded headers
        request.cookies.set("__csrf_token", csrfToken);

        // 1.5 Update the underlying Headers object so Server Components see it
        const requestHeaders = new Headers(request.headers);
        requestHeaders.set("cookie", request.cookies.toString());

        // 2. Recreate the response with the UPDATED request.
        //    NextResponse.next({ request }) snapshots request headers at
        //    creation time — the original supabaseResponse was created by
        //    updateSession() BEFORE we added __csrf_token, so downstream
        //    Server Components (cookies()) couldn't see it. Recreating
        //    the response captures the updated Cookie header.
        const previousSetCookies = supabaseResponse.headers.getSetCookie();
        supabaseResponse = NextResponse.next({
          request: {
            headers: requestHeaders,
          },
        });

        // 3. Preserve all existing Set-Cookie headers (auth tokens, etc.)
        previousSetCookies.forEach((cookie) => {
          supabaseResponse.headers.append("Set-Cookie", cookie);
        });

        // 4. Also set the CSRF cookie on the RESPONSE for the browser
        supabaseResponse.headers.append(
          "Set-Cookie",
          `__csrf_token=${csrfToken}; Path=/; Max-Age=3600; SameSite=Strict${!isDev ? "; Secure" : ""}`,
        );
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Check admin routes
  // ---------------------------------------------------------------------------
  const isAdminRoute = ADMIN_ROUTES.some((route) => pathname.startsWith(route));

  // Only fetch profile when the route actually needs it (admin gating, org context, impersonation)
  const needsProfileData =
    isAdminRoute ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/billing");

  let profile: { role: string | null; active_org_id: string | null } | null =
    null;

  if (user && needsProfileData) {
    // SECURITY: Use service_role key to bypass RLS for middleware-level gating.
    // The anon key (H2 fix) cannot read profiles without an auth session on the
    // raw client, which caused admin checks to always fail (profile = null).
    // This is safe because: (1) user is already authenticated via updateSession(),
    // (2) we only read `role` and `active_org_id`, (3) middleware runs server-side.
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const secretKey = process.env.SUPABASE_SECRET_KEY!;
    const supabase = createClient(supabaseUrl, secretKey);

    const { data } = await supabase
      .from("profiles")
      .select("role, active_org_id")
      .eq("id", user.id)
      .single();
    profile = data;
  }

  if (isAdminRoute && user) {
    const role = profile?.role || "user";
    const isAdminUser = role === "super-admin";

    if (!isAdminUser) {
      // User is not an admin, redirect to dashboard
      // For API routes, return 403 instead of redirect
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { error: "Forbidden: Admin access required" },
          { status: 403 },
        );
      }

      const redirectUrl = new URL(ADMIN_FORBIDDEN_REDIRECT, request.url);
      return NextResponse.redirect(redirectUrl);
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Redirect authenticated users away from auth pages
  //    Exception: Users at AAL1 who need AAL2 (MFA enrolled) must stay on /login
  //    to complete the TOTP challenge. Without this, refreshing the MFA challenge
  //    page would redirect them to /dashboard with only AAL1 — bypassing MFA.
  // ---------------------------------------------------------------------------
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  if (isAuthRoute && user) {
    // Check if MFA verification is pending (AAL1 → AAL2 upgrade needed)
    try {
      const { data: aalData } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

      if (
        aalData &&
        aalData.nextLevel === "aal2" &&
        aalData.currentLevel !== aalData.nextLevel
      ) {
        // User needs to complete MFA — let them stay on /login
        return supabaseResponse;
      }
    } catch {
      // AAL check failed — fall through to redirect
    }

    // User is fully authenticated (or no MFA enrolled) — redirect away
    const redirectUrl = new URL(AUTHENTICATED_REDIRECT, request.url);
    return NextResponse.redirect(redirectUrl);
  }

  // ---------------------------------------------------------------------------
  // 7. Add pathname, org context, and impersonation headers for layout use
  // ---------------------------------------------------------------------------
  supabaseResponse.headers.set("x-pathname", pathname);

  // Add organization context for authenticated users
  if (user && profile?.active_org_id) {
    supabaseResponse.headers.set("x-org-id", profile.active_org_id);
  }

  // ---------------------------------------------------------------------------
  // 7b. Impersonation context propagation
  // ---------------------------------------------------------------------------
  // Read impersonation cookie and set headers for server components/actions.
  // Auto-clear expired cookies (>1 hour).
  const impersonationCookie = request.cookies.get(
    "impersonation-context",
  )?.value;
  if (impersonationCookie && user && profile?.role === "super-admin") {
    try {
      const impersonation = JSON.parse(impersonationCookie) as {
        targetUserId?: string;
        targetEmail?: string;
        adminUserId?: string;
        startedAt?: string;
      };

      const elapsed = impersonation.startedAt
        ? Date.now() - new Date(impersonation.startedAt).getTime()
        : Infinity;

      if (elapsed > 3600000) {
        // Expired — clear the cookie
        supabaseResponse.headers.append(
          "Set-Cookie",
          "impersonation-context=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict",
        );
      } else if (impersonation.targetUserId && impersonation.targetEmail) {
        // Valid — set downstream headers
        supabaseResponse.headers.set(
          "x-impersonating-user-id",
          impersonation.targetUserId,
        );
        supabaseResponse.headers.set(
          "x-impersonating-email",
          impersonation.targetEmail,
        );
      }
    } catch {
      // Malformed cookie — clear it
      supabaseResponse.headers.append(
        "Set-Cookie",
        "impersonation-context=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict",
      );
    }
  }

  // ---------------------------------------------------------------------------
  // 8. Locale Detection (i18n) — cookie-based, no URL prefix
  // ---------------------------------------------------------------------------
  // On first visit, detect locale from Accept-Language header and set cookie.
  // On subsequent visits, the cookie persists the user's choice.
  const SUPPORTED_LOCALES = ["en", "es", "fr"];
  const DEFAULT_LOCALE = "en";

  const localeCookie = request.cookies.get("NEXT_LOCALE")?.value;
  if (!localeCookie || !SUPPORTED_LOCALES.includes(localeCookie)) {
    const acceptLang = request.headers.get("accept-language") || "";
    const detectedLocale =
      negotiateLocale(acceptLang, SUPPORTED_LOCALES) ?? DEFAULT_LOCALE;
    supabaseResponse.headers.append(
      "Set-Cookie",
      `NEXT_LOCALE=${detectedLocale}; Path=/; Max-Age=31536000; SameSite=Lax`,
    );
  }

  // ---------------------------------------------------------------------------
  // 9. Content Security Policy (dynamic, nonce-based)
  // ---------------------------------------------------------------------------
  const cspHeaderValue = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.upstash.io https://*.sentry.io https://*.ingest.sentry.io",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

  supabaseResponse.headers.set("Content-Security-Policy", cspHeaderValue);
  supabaseResponse.headers.set("x-nonce", nonce);

  // 10. Continue with the request (session cookies updated)
  // return supabaseResponse;

  // ---------------------------------------------------------------------------
  // 10. Pass Custom Request Headers to Server Components
  // ---------------------------------------------------------------------------
  // Build a new Headers object cloning the incoming request headers
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);
  requestHeaders.set("x-nonce", nonce);

  if (user && profile?.active_org_id) {
    requestHeaders.set("x-org-id", profile.active_org_id);
  }

  const impersonationUserId = supabaseResponse.headers.get(
    "x-impersonating-user-id",
  );
  if (impersonationUserId) {
    requestHeaders.set("x-impersonating-user-id", impersonationUserId);
    requestHeaders.set(
      "x-impersonating-email",
      supabaseResponse.headers.get("x-impersonating-email")!,
    );
  }

  // Preserve the CSRF cookie if it was added to the request earlier
  requestHeaders.set("cookie", request.cookies.toString());

  const previousHeaders = new Headers(supabaseResponse.headers);

  // Recreate the response with the updated request headers so Server Components can see them
  const finalResponse = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // Preserve all existing response headers (CSP, non-cookie headers)
  previousHeaders.forEach((value, key) => {
    if (key.toLowerCase() !== "set-cookie") {
      finalResponse.headers.set(key, value);
    }
  });

  // Preserve existing Set-Cookie headers
  const previousSetCookies = supabaseResponse.headers.getSetCookie();
  previousSetCookies.forEach((cookie) => {
    finalResponse.headers.append("Set-Cookie", cookie);
  });

  return finalResponse;
}

// =============================================================================
// MATCHER CONFIGURATION
// =============================================================================

/**
 * Configure which routes the middleware runs on.
 *
 * EXCLUDES:
 * - _next/static (static files)
 * - _next/image (image optimization)
 * - favicon.ico, sitemap.xml, robots.txt
 * - Public assets in /public folder
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - Public folder assets
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
===
/**
 * =============================================================================
 * ROOT MIDDLEWARE
 * =============================================================================
 *
 * Next.js middleware that runs on every matched request.
 * Handles:
 * 1. Auth session refresh (keeps tokens fresh)
 * 2. Protected route enforcement (redirects unauthenticated users)
 * 3. Admin route gating (redirects non-admins)
 *
 * PROTECTED ROUTES:
 * - /dashboard/* - Main user dashboard
 * - /settings/* - User settings
 * - /billing/* - Subscription management
 * - /api/protected/* - Protected API routes
 *
 * ADMIN ROUTES:
 * - /super-admin/* - Admin panel
 * - /api/admin/* - Admin API routes
 *
 * PUBLIC ROUTES:
 * - Everything else (marketing, blog, auth pages, etc.)
 *
 * @see https://supabase.com/docs/guides/auth/server-side/nextjs
 * =============================================================================
 */

import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/auth/middleware";
import { createClient } from "@supabase/supabase-js";
import { createHmac, randomBytes } from "crypto";
import {
  isRateLimitingEnabled,
  isIPBanned,
  edgeRateLimit,
  recordViolation,
  createRateLimitResponse,
  createBannedResponse,
} from "@/lib/ratelimit";
import { logAuthEvent } from "@/lib/security/alerts";
import { config } from "@/lib/config";

// =============================================================================
// LOCALE NEGOTIATION (i18n)
// =============================================================================

/**
 * Lightweight Accept-Language parser for edge middleware.
 * Parses the header, ranks by quality factor, and returns
 * the first supported locale match (or undefined).
 *
 * Example: "fr-FR,fr;q=0.9,en-US;q=0.8" → "fr" (if supported)
 */
function negotiateLocale(
  acceptLanguage: string,
  supportedLocales: string[],
): string | undefined {
  if (!acceptLanguage) return undefined;

  const parsed = acceptLanguage
    .split(",")
    .map((part) => {
      const [lang, ...params] = part.trim().split(";");
      const qParam = params.find((p) => p.trim().startsWith("q="));
      const quality = qParam ? parseFloat(qParam.trim().slice(2)) : 1.0;
      return { lang: lang.trim().toLowerCase(), quality };
    })
    .sort((a, b) => b.quality - a.quality);

  for (const { lang } of parsed) {
    // Exact match (e.g., "en" matches "en")
    if (supportedLocales.includes(lang)) return lang;
    // Prefix match (e.g., "en-US" matches "en")
    const prefix = lang.split("-")[0];
    if (supportedLocales.includes(prefix)) return prefix;
  }

  return undefined;
}

// =============================================================================
// ROUTE CONFIGURATION
// =============================================================================

/**
 * Routes that require authentication.
 * Users will be redirected to /login if not authenticated.
 */
const PROTECTED_ROUTES = [
  "/dashboard",
  "/dashboard/settings",
  "/billing",
  "/onboarding",
  "/super-admin",
  "/api/protected",
  "/api/user",
  "/api/billing",
  "/api/developer",
  "/api/invoices",
];

/**
 * Routes that require admin role (super-admin).
 * Non-admin users will be redirected to /dashboard.
 */
const ADMIN_ROUTES = ["/super-admin", "/api/admin"];

/**
 * Auth-related routes.
 * Authenticated users will be redirected away from these.
 * NOTE: /reset-password is NOT included because users must be authenticated
 * (via the recovery link) to reset their password.
 */
const AUTH_ROUTES = ["/login", "/signup", "/forgot-password"];

/**
 * Where to redirect unauthenticated users.
 */
const LOGIN_REDIRECT = "/login";

/**
 * Where to redirect authenticated users from auth pages.
 */
const AUTHENTICATED_REDIRECT = "/dashboard";

/**
 * Where to redirect non-admins from admin pages.
 */
const ADMIN_FORBIDDEN_REDIRECT = "/dashboard";

// =============================================================================
// MIDDLEWARE
// =============================================================================

export async function proxy(request: NextRequest) {
  // ---------------------------------------------------------------------------
  // 0a. CSP Nonce Generation (per-request)
  // ---------------------------------------------------------------------------
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";

  const { pathname } = request.nextUrl;

  // ---------------------------------------------------------------------------
  // 0. Extract Client IP (for rate limiting)
  // ---------------------------------------------------------------------------
  const forwarded = request.headers.get("x-forwarded-for");
  const clientIP = forwarded
    ? forwarded.split(",")[0].trim()
    : (request.headers.get("cf-connecting-ip") ?? "127.0.0.1");

  // ---------------------------------------------------------------------------
  // 1. IP Ban Check (Circuit Breaker) - BEFORE everything else
  // ---------------------------------------------------------------------------
  // Check if IP has been banned due to repeated rate limit violations
  if (isRateLimitingEnabled()) {
    const banned = await isIPBanned(clientIP);
    if (banned) {
      return createBannedResponse();
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Edge Rate Limiting - BEFORE Auth
  // ---------------------------------------------------------------------------
  // This runs BEFORE authentication to prevent resource exhaustion attacks
  // from hammering the authentication database.
  const RATE_LIMIT_EXEMPT = ["/api/health", "/api/cron", "/_next", "/favicon"];
  const isExempt = RATE_LIMIT_EXEMPT.some((route) =>
    pathname.startsWith(route),
  );

  if (isRateLimitingEnabled() && !isExempt) {
    const rateLimitResult = await edgeRateLimit(clientIP);

    if (!rateLimitResult.success) {
      // Record violation for circuit breaker
      const wasBanned = await recordViolation(clientIP);
      if (wasBanned) {
        // Log IP ban as critical security event
        logAuthEvent({
          eventType: "ip_banned",
          ipAddress: clientIP,
          severity: "critical",
          metadata: JSON.stringify({ reason: "rate_limit_circuit_breaker" }),
        }).catch(() => {});
      }
      return createRateLimitResponse(rateLimitResult);
    }
  }

  // ---------------------------------------------------------------------------
  // 2.5. CSRF Validation (Double-Submit Cookie)
  // ---------------------------------------------------------------------------
  // For all state-mutating API requests, verify that the X-CSRF-Token header
  // matches the __csrf_token cookie. Excluded: webhooks (own signature),
  // auth endpoints (pre-auth), guest/public routes, server-to-server.
  const MUTATING_METHODS = ["POST", "PUT", "PATCH", "DELETE"];
  const CSRF_EXEMPT_PREFIXES = [
    "/api/webhooks/",
    "/api/auth/",
    "/api/health",
    "/api/qstash",
    "/api/waitlist",
    "/api/affiliate/track",
  ];
  const CSRF_EXEMPT_EXACT = [
    "/api/billing/guest-checkout",
    "/api/billing/product-checkout",
  ];

  const isMutatingApiRequest =
    pathname.startsWith("/api/") && MUTATING_METHODS.includes(request.method);

  const isCSRFExempt =
    CSRF_EXEMPT_PREFIXES.some((p) => pathname.startsWith(p)) ||
    CSRF_EXEMPT_EXACT.includes(pathname);

  if (isMutatingApiRequest && !isCSRFExempt) {
    const csrfHeader = request.headers.get("X-CSRF-Token");
    const csrfCookie = request.cookies.get("__csrf_token")?.value;

    if (!csrfHeader || !csrfCookie || csrfHeader !== csrfCookie) {
      return NextResponse.json(
        {
          error: "Invalid CSRF token",
          message: "Please refresh the page and try again.",
        },
        { status: 403 },
      );
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Refresh the session (keeps auth tokens fresh)
  // ---------------------------------------------------------------------------
  const sessionResult = await updateSession(request);
  let supabaseResponse = sessionResult.supabaseResponse;
  const { user, supabase } = sessionResult;

  // ---------------------------------------------------------------------------
  // 4. Public route exceptions (bypass protected route check)
  // ---------------------------------------------------------------------------
  const PUBLIC_API_ROUTES = [
    "/api/billing/guest-checkout",
    "/api/billing/product-checkout",
    "/api/billing/product-purchase-status",
  ];
  const isPublicApiRoute = PUBLIC_API_ROUTES.some((route) =>
    pathname.startsWith(route),
  );

  // ---------------------------------------------------------------------------
  // 5. Check protected routes
  // ---------------------------------------------------------------------------
  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route),
  );

  if (isProtectedRoute && !isPublicApiRoute && !user) {
    // User is not authenticated but trying to access protected route
    const loginUrl = new URL(LOGIN_REDIRECT, request.url);

    // Save the attempted URL for redirect after login
    loginUrl.searchParams.set("redirect", pathname);

    return NextResponse.redirect(loginUrl);
  }

  // ---------------------------------------------------------------------------
  // 5a. MFA Enforcement — redirect AAL1 users with enrolled MFA to /login
  // ---------------------------------------------------------------------------
  // After OAuth, Magic Link, or Passkey login, the user has a valid session
  // (AAL1) but may need AAL2 (MFA enrolled). The LoginForm's checkPendingMfa()
  // will auto-detect the pending challenge and show the TOTP UI.
  if (isProtectedRoute && !isPublicApiRoute && user) {
    try {
      const { data: aalData } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

      if (
        aalData &&
        aalData.nextLevel === "aal2" &&
        aalData.currentLevel !== aalData.nextLevel
      ) {
        const mfaUrl = new URL(LOGIN_REDIRECT, request.url);
        mfaUrl.searchParams.set("mfa", "pending");
        return NextResponse.redirect(mfaUrl);
      }
    } catch {
      // Fail closed: redirect to login when MFA check errors
      const mfaUrl = new URL(LOGIN_REDIRECT, request.url);
      mfaUrl.searchParams.set("mfa", "error");
      return NextResponse.redirect(mfaUrl);
    }
  }

  // ---------------------------------------------------------------------------
  // 5b. CSRF Cookie Seeding (for authenticated page routes)
  // ---------------------------------------------------------------------------
  // Server Components cannot set cookies, so we generate the CSRF token here
  // in the middleware (which CAN set cookies) for authenticated users who
  // don't yet have a valid __csrf_token cookie. Only runs on page requests
  // (non-API) to avoid overhead on every API call.
  if (user && isProtectedRoute && !pathname.startsWith("/api/")) {
    const existingCsrf = request.cookies.get("__csrf_token")?.value;
    if (!existingCsrf) {
      const csrfSecret =
        process.env.CSRF_SECRET ||
        process.env.NEXTAUTH_SECRET ||
        (isDev ? "dev-csrf-secret-not-for-production" : "");

      if (csrfSecret) {
        const timestamp = Math.floor(Date.now() / 1000);
        const nonceCsrf = randomBytes(16).toString("hex");
        const payload = `${timestamp}.${nonceCsrf}.${user.id}`;
        const signature = createHmac("sha256", csrfSecret)
          .update(payload)
          .digest("hex");
        const csrfToken = `${timestamp}.${nonceCsrf}.${signature}`;

        // 1. Set on the REQUEST so the cookie is part of the forwarded headers
        request.cookies.set("__csrf_token", csrfToken);

        // 1.5 Update the underlying Headers object so Server Components see it
        const requestHeaders = new Headers(request.headers);
        requestHeaders.set("cookie", request.cookies.toString());

        // 2. Recreate the response with the UPDATED request.
        //    NextResponse.next({ request }) snapshots request headers at
        //    creation time — the original supabaseResponse was created by
        //    updateSession() BEFORE we added __csrf_token, so downstream
        //    Server Components (cookies()) couldn't see it. Recreating
        //    the response captures the updated Cookie header.
        const previousSetCookies = supabaseResponse.headers.getSetCookie();
        supabaseResponse = NextResponse.next({
          request: {
            headers: requestHeaders,
          },
        });

        // 3. Preserve all existing Set-Cookie headers (auth tokens, etc.)
        previousSetCookies.forEach((cookie) => {
          supabaseResponse.headers.append("Set-Cookie", cookie);
        });

        // 4. Also set the CSRF cookie on the RESPONSE for the browser
        supabaseResponse.headers.append(
          "Set-Cookie",
          `__csrf_token=${csrfToken}; Path=/; Max-Age=3600; SameSite=Strict${!isDev ? "; Secure" : ""}`,
        );
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Check admin routes
  // ---------------------------------------------------------------------------
  const isAdminRoute = ADMIN_ROUTES.some((route) => pathname.startsWith(route));

  // Only fetch profile when the route actually needs it (admin gating, org context, impersonation)
  const needsProfileData =
    isAdminRoute ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/billing");

  let profile: { role: string | null; active_org_id: string | null } | null =
    null;

  if (user && needsProfileData) {
    // SECURITY: Use service_role key to bypass RLS for middleware-level gating.
    // The anon key (H2 fix) cannot read profiles without an auth session on the
    // raw client, which caused admin checks to always fail (profile = null).
    // This is safe because: (1) user is already authenticated via updateSession(),
    // (2) we only read `role` and `active_org_id`, (3) middleware runs server-side.
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const secretKey = process.env.SUPABASE_SECRET_KEY!;
    const supabase = createClient(supabaseUrl, secretKey);

    const { data } = await supabase
      .from("profiles")
      .select("role, active_org_id")
      .eq("id", user.id)
      .single();
    profile = data;
  }

  if (isAdminRoute && user) {
    const role = profile?.role || "user";
    const isAdminUser = role === "super-admin";

    if (!isAdminUser) {
      // User is not an admin, redirect to dashboard
      // For API routes, return 403 instead of redirect
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { error: "Forbidden: Admin access required" },
          { status: 403 },
        );
      }

      const redirectUrl = new URL(ADMIN_FORBIDDEN_REDIRECT, request.url);
      return NextResponse.redirect(redirectUrl);
    }
  }

  // ---------------------------------------------------------------------------
  // 5b. Feature Flag Route Blocking
  // ---------------------------------------------------------------------------
  // Redirect users from routes whose feature flag is disabled.
  // This is middleware-level enforcement — components also check flags,
  // but this prevents any request processing for disabled features.
  const FEATURE_FLAG_ROUTES: Array<{
    flag: boolean;
    routes: string[];
    redirect: string;
  }> = [
    {
      flag: config.features.blog,
      routes: ["/blog"],
      redirect: "/",
    },
    {
      flag: config.features.projects,
      routes: ["/dashboard/projects"],
      redirect: "/dashboard",
    },
    {
      flag: config.features.organizations,
      routes: ["/dashboard/organizations"],
      redirect: "/dashboard",
    },
    {
      flag: config.features.affiliates,
      routes: ["/dashboard/affiliates"],
      redirect: "/dashboard",
    },
    {
      flag: config.features.supportTickets,
      routes: ["/dashboard/support-tickets"],
      redirect: "/dashboard",
    },
    {
      flag: config.features.docs,
      routes: ["/docs"],
      redirect: "/",
    },
  ];

  for (const { flag, routes, redirect } of FEATURE_FLAG_ROUTES) {
    if (!flag) {
      const matchesDisabledRoute = routes.some((route) =>
        pathname.startsWith(route),
      );
      if (matchesDisabledRoute) {
        const redirectUrl = new URL(redirect, request.url);
        return NextResponse.redirect(redirectUrl);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Redirect authenticated users away from auth pages
  //    Exception: Users at AAL1 who need AAL2 (MFA enrolled) must stay on /login
  //    to complete the TOTP challenge. Without this, refreshing the MFA challenge
  //    page would redirect them to /dashboard with only AAL1 — bypassing MFA.
  // ---------------------------------------------------------------------------
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  if (isAuthRoute && user) {
    // Check if MFA verification is pending (AAL1 → AAL2 upgrade needed)
    try {
      const { data: aalData } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

      if (
        aalData &&
        aalData.nextLevel === "aal2" &&
        aalData.currentLevel !== aalData.nextLevel
      ) {
        // User needs to complete MFA — let them stay on /login
        return supabaseResponse;
      }
    } catch {
      // AAL check failed — fall through to redirect
    }

    // User is fully authenticated (or no MFA enrolled) — redirect away
    const redirectUrl = new URL(AUTHENTICATED_REDIRECT, request.url);
    return NextResponse.redirect(redirectUrl);
  }

  // ---------------------------------------------------------------------------
  // 7. Add pathname, org context, and impersonation headers for layout use
  // ---------------------------------------------------------------------------
  supabaseResponse.headers.set("x-pathname", pathname);

  // Add organization context for authenticated users
  if (user && profile?.active_org_id) {
    supabaseResponse.headers.set("x-org-id", profile.active_org_id);
  }

  // ---------------------------------------------------------------------------
  // 7b. Impersonation context propagation
  // ---------------------------------------------------------------------------
  // Read impersonation cookie and set headers for server components/actions.
  // Auto-clear expired cookies (>1 hour).
  const impersonationCookie = request.cookies.get(
    "impersonation-context",
  )?.value;
  if (impersonationCookie && user && profile?.role === "super-admin") {
    try {
      const impersonation = JSON.parse(impersonationCookie) as {
        targetUserId?: string;
        targetEmail?: string;
        adminUserId?: string;
        startedAt?: string;
      };

      const elapsed = impersonation.startedAt
        ? Date.now() - new Date(impersonation.startedAt).getTime()
        : Infinity;

      if (elapsed > 3600000) {
        // Expired — clear the cookie
        supabaseResponse.headers.append(
          "Set-Cookie",
          "impersonation-context=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict",
        );
      } else if (impersonation.targetUserId && impersonation.targetEmail) {
        // Valid — set downstream headers
        supabaseResponse.headers.set(
          "x-impersonating-user-id",
          impersonation.targetUserId,
        );
        supabaseResponse.headers.set(
          "x-impersonating-email",
          impersonation.targetEmail,
        );
      }
    } catch {
      // Malformed cookie — clear it
      supabaseResponse.headers.append(
        "Set-Cookie",
        "impersonation-context=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict",
      );
    }
  }

  // ---------------------------------------------------------------------------
  // 8. Locale Detection (i18n) — cookie-based, no URL prefix
  // ---------------------------------------------------------------------------
  // On first visit, detect locale from Accept-Language header and set cookie.
  // On subsequent visits, the cookie persists the user's choice.
  const SUPPORTED_LOCALES = ["en", "es", "fr"];
  const DEFAULT_LOCALE = "en";

  const localeCookie = request.cookies.get("NEXT_LOCALE")?.value;
  if (!localeCookie || !SUPPORTED_LOCALES.includes(localeCookie)) {
    const acceptLang = request.headers.get("accept-language") || "";
    const detectedLocale =
      negotiateLocale(acceptLang, SUPPORTED_LOCALES) ?? DEFAULT_LOCALE;
    supabaseResponse.headers.append(
      "Set-Cookie",
      `NEXT_LOCALE=${detectedLocale}; Path=/; Max-Age=31536000; SameSite=Lax`,
    );
  }

  // ---------------------------------------------------------------------------
  // 9. Content Security Policy (dynamic, nonce-based)
  // ---------------------------------------------------------------------------
  const cspHeaderValue = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.upstash.io https://*.sentry.io https://*.ingest.sentry.io",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

  supabaseResponse.headers.set("Content-Security-Policy", cspHeaderValue);
  supabaseResponse.headers.set("x-nonce", nonce);

  // 10. Continue with the request (session cookies updated)
  // return supabaseResponse;

  // ---------------------------------------------------------------------------
  // 10. Pass Custom Request Headers to Server Components
  // ---------------------------------------------------------------------------
  // Build a new Headers object cloning the incoming request headers
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);
  requestHeaders.set("x-nonce", nonce);

  if (user && profile?.active_org_id) {
    requestHeaders.set("x-org-id", profile.active_org_id);
  }

  const impersonationUserId = supabaseResponse.headers.get(
    "x-impersonating-user-id",
  );
  if (impersonationUserId) {
    requestHeaders.set("x-impersonating-user-id", impersonationUserId);
    requestHeaders.set(
      "x-impersonating-email",
      supabaseResponse.headers.get("x-impersonating-email")!,
    );
  }

  // Preserve the CSRF cookie if it was added to the request earlier
  requestHeaders.set("cookie", request.cookies.toString());

  const previousHeaders = new Headers(supabaseResponse.headers);

  // Recreate the response with the updated request headers so Server Components can see them
  const finalResponse = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // Preserve all existing response headers (CSP, non-cookie headers)
  previousHeaders.forEach((value, key) => {
    if (key.toLowerCase() !== "set-cookie") {
      finalResponse.headers.set(key, value);
    }
  });

  // Preserve existing Set-Cookie headers
  const previousSetCookies = supabaseResponse.headers.getSetCookie();
  previousSetCookies.forEach((cookie) => {
    finalResponse.headers.append("Set-Cookie", cookie);
  });

  return finalResponse;
}

// =============================================================================
// MATCHER CONFIGURATION
// =============================================================================

/**
 * Configure which routes the middleware runs on.
 *
 * EXCLUDES:
 * - _next/static (static files)
 * - _next/image (image optimization)
 * - favicon.ico, sitemap.xml, robots.txt
 * - Public assets in /public folder
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - Public folder assets
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

Added Section **5b** after admin route checks. Maps 6 feature flags to their route prefixes:

| Flag | Route | Redirect |
|---|---|---|
| `blog` | `/blog` | `/` |
| `projects` | `/dashboard/projects` | `/dashboard` |
| `organizations` | `/dashboard/organizations` | `/dashboard` |
| `affiliates` | `/dashboard/affiliates` | `/dashboard` |
| `supportTickets` | `/dashboard/support-tickets` | `/dashboard` |
| `docs` | `/docs` | `/` |

When a flag is `false`, any request to matching routes is redirected at the middleware level before any component rendering occurs.

---

### 4. Rate Limiter Graceful Degradation

**File:** [ratelimit/index.ts](file:///c:/Users/alapp/Desktop/agentnative-dev/lib/ratelimit/index.ts)

```diff:index.ts
/**
 * =============================================================================
 * UPSTASH RATE LIMITER
 * =============================================================================
 *
 * Edge-first rate limiting with circuit breaker protection.
 * Provides tiered quotas based on subscription tier and automatic IP banning
 * for repeat offenders.
 *
 * ARCHITECTURE:
 * 1. **Edge-First Denial**: Rate limiting runs in middleware BEFORE any
 *    heavy operations (auth, database queries) to protect backend resources.
 *
 * 2. **Circuit Breaker**: IPs that hit 429 more than 5 times in 1 minute
 *    are automatically banned for 24 hours using Redis SETEX.
 *
 * 3. **Tiered Quotas**: Different limits for free/starter/pro users.
 *
 * USAGE:
 * ```ts
 * import { edgeRateLimit, isIPBanned, banIP } from '@/lib/ratelimit';
 *
 * // In middleware - runs before auth
 * const ip = request.headers.get('x-forwarded-for') ?? '127.0.0.1';
 *
 * if (await isIPBanned(ip)) {
 *   return new Response('Forbidden', { status: 403 });
 * }
 *
 * const result = await edgeRateLimit(ip);
 * if (!result.success) {
 *   return createRateLimitResponse(result);
 * }
 * ```
 * =============================================================================
 */

import { Ratelimit, type Duration } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { shouldEnforceRateLimit } from "@/lib/config";
import {
  type PricingTierId,
  getTierRateLimit,
  getDefaultTierId,
} from "@/lib/config/pricing";

// =============================================================================
// TYPES
// =============================================================================

/**
 * Subscription Tier type definition.
 * Re-exported from config for consumers that need it.
 */
export type SubscriptionTier = PricingTierId;

/**
 * Rate Limit Result interface definition.
 */
export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
  retryAfter?: number;
}

// =============================================================================
// CONSTANTS
// =============================================================================

/**
 * Number of 429 responses before an IP is banned.
 */
const CIRCUIT_BREAKER_THRESHOLD = 5;

/**
 * Time window for circuit breaker counting (in seconds).
 */
const CIRCUIT_BREAKER_WINDOW = 60; // 1 minute

/**
 * How long to ban an IP (in seconds).
 */
const BAN_DURATION = 86400; // 24 hours

/**
 * Redis key prefixes.
 */
const KEYS = {
  rateLimitViolations: "ratelimit:violations:",
  bannedIP: "ratelimit:banned:",
} as const;

// =============================================================================
// REDIS CLIENT
// =============================================================================

/**
 * Lazy-loaded Redis client. Only initialized when rate limiting is used.
 */
let redis: Redis | null = null;

function getRedis(): Redis {
  if (!redis) {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!url || !token) {
      throw new Error(
        "UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN must be set",
      );
    }

    redis = new Redis({ url, token });
  }
  return redis;
}

// =============================================================================
// TIER CONFIGURATION
// =============================================================================

/**
 * Rate limit configuration.
 * Tier-specific limits are derived dynamically from PRICING_TIERS.
 * Each tier's `rateLimit` field defines `{ requests, window }`.
 * Falls back to { requests: 100, window: "1 d" } if not configured.
 */

// =============================================================================
// RATE LIMITER FACTORY
// =============================================================================

const rateLimiters: Map<string, Ratelimit> = new Map();

/**
 * Get or create a rate limiter for a specific subscription tier.
 * Derives configuration from PRICING_TIERS dynamically.
 */
export function getRateLimiter(tier: SubscriptionTier): Ratelimit {
  const existing = rateLimiters.get(tier);
  if (existing) return existing;

  const config = getTierRateLimit(tier);
  const limiter = new Ratelimit({
    redis: getRedis(),
    limiter: Ratelimit.slidingWindow(
      config.requests,
      config.window as Duration,
    ),
    prefix: `ratelimit:${tier}`,
    analytics: true,
  });

  rateLimiters.set(tier, limiter);
  return limiter;
}

/**
 * Get the edge rate limiter (for IP-based limiting in middleware).
 */
export function getEdgeRateLimiter(): Ratelimit {
  const existing = rateLimiters.get("edge");
  if (existing) return existing;

  const EDGE_LIMIT = { requests: 60, window: "1 m" };

  const limiter = new Ratelimit({
    redis: getRedis(),
    limiter: Ratelimit.slidingWindow(
      EDGE_LIMIT.requests,
      EDGE_LIMIT.window as Duration,
    ),
    prefix: "ratelimit:edge",
    analytics: true,
  });

  rateLimiters.set("edge", limiter);
  return limiter;
}

// =============================================================================
// CIRCUIT BREAKER
// =============================================================================

/**
 * Check if an IP address is currently banned.
 *
 * @param ip - The IP address to check
 * @returns True if the IP is banned
 */
export async function isIPBanned(ip: string): Promise<boolean> {
  if (!isRateLimitingEnabled()) return false;

  try {
    const redis = getRedis();
    const banned = await redis.get(`${KEYS.bannedIP}${ip}`);
    return banned === "1";
  } catch (error) {
    console.error("[RATELIMIT] Error checking ban status:", error);
    return false; // Fail open to not block legitimate traffic
  }
}

/**
 * Ban an IP address for the configured duration.
 *
 * @param ip - The IP address to ban
 */
export async function banIP(ip: string): Promise<void> {
  if (!isRateLimitingEnabled()) return;

  try {
    const redis = getRedis();
    await redis.setex(`${KEYS.bannedIP}${ip}`, BAN_DURATION, "1");
    console.warn(`[RATELIMIT] Banned IP ${ip} for ${BAN_DURATION} seconds`);
  } catch (error) {
    console.error("[RATELIMIT] Error banning IP:", error);
  }
}

/**
 * Record a rate limit violation for circuit breaker tracking.
 * If the threshold is exceeded, the IP is automatically banned.
 *
 * @param ip - The IP address that violated the rate limit
 * @returns True if the IP was banned as a result
 */
export async function recordViolation(ip: string): Promise<boolean> {
  if (!isRateLimitingEnabled()) return false;

  try {
    const redis = getRedis();
    const key = `${KEYS.rateLimitViolations}${ip}`;

    // Increment violation count with TTL
    const pipeline = redis.pipeline();
    pipeline.incr(key);
    pipeline.expire(key, CIRCUIT_BREAKER_WINDOW);
    const results = await pipeline.exec();

    const count = (results[0] as number) || 0;

    if (count >= CIRCUIT_BREAKER_THRESHOLD) {
      await banIP(ip);
      // Clean up the violation counter
      await redis.del(key);
      return true;
    }

    return false;
  } catch (error) {
    console.error("[RATELIMIT] Error recording violation:", error);
    return false;
  }
}

// =============================================================================
// RATE LIMIT FUNCTIONS
// =============================================================================

/**
 * Check rate limit for an identifier (user ID or IP address).
 *
 * @param identifier - Unique identifier (user ID, IP address, API key)
 * @param tier - Subscription tier for quota lookup
 * @returns Rate limit result with success status and remaining quota
 *
 * @example
 * ```ts
 * const result = await rateLimit(userId, 'pro');
 * if (!result.success) {
 *   return new Response('Too Many Requests', {
 *     status: 429,
 *     headers: { 'Retry-After': String(result.retryAfter) }
 *   });
 * }
 * ```
 */
export async function rateLimit(
  identifier: string,
  tier: SubscriptionTier = getDefaultTierId(),
): Promise<RateLimitResult> {
  const limiter = getRateLimiter(tier);
  const result = await limiter.limit(identifier);

  return {
    success: result.success,
    limit: result.limit,
    remaining: result.remaining,
    reset: result.reset,
    retryAfter: result.success
      ? undefined
      : Math.ceil((result.reset - Date.now()) / 1000),
  };
}

/**
 * Edge-first rate limiting for middleware.
 * Uses IP-based limiting with more restrictive quotas.
 * Designed to run BEFORE auth to protect backend resources.
 *
 * @param ip - Client IP address
 * @returns Rate limit result
 *
 * @example
 * ```ts
 * // In middleware.ts
 * const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1';
 * const result = await edgeRateLimit(ip);
 * if (!result.success) {
 *   await recordViolation(ip); // Track for circuit breaker
 *   return createRateLimitResponse(result);
 * }
 * ```
 */
export async function edgeRateLimit(ip: string): Promise<RateLimitResult> {
  try {
    const limiter = getEdgeRateLimiter();
    const result = await limiter.limit(ip);

    return {
      success: result.success,
      limit: result.limit,
      remaining: result.remaining,
      reset: result.reset,
      retryAfter: result.success
        ? undefined
        : Math.ceil((result.reset - Date.now()) / 1000),
    };
  } catch (error) {
    // Fail closed: deny request when Redis is unavailable
    console.error("[RATELIMIT] Redis unavailable, failing closed:", error);
    return { success: false, limit: 0, remaining: 0, reset: 0, retryAfter: 60 };
  }
}

/**
 * Check if rate limiting is configured and should be enforced.
 * Delegates to `shouldEnforceRateLimit()` from `lib/config/environment.ts`
 * (the single source of truth for environment-based guards).
 *
 * Returns false if:
 * - NODE_ENV=development (development mode)
 * - Upstash credentials are not configured
 */
export function isRateLimitingEnabled(): boolean {
  return shouldEnforceRateLimit();
}

// =============================================================================
// RESPONSE HELPERS
// =============================================================================

/**
 * Headers to include in rate-limited responses.
 */
export function getRateLimitHeaders(result: RateLimitResult): HeadersInit {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.reset),
    ...(result.retryAfter && { "Retry-After": String(result.retryAfter) }),
  };
}

/**
 * Create a 429 Too Many Requests response with proper headers.
 */
export function createRateLimitResponse(result: RateLimitResult): Response {
  return new Response(
    JSON.stringify({
      error: "Too Many Requests",
      message: `Rate limit exceeded. Please retry after ${result.retryAfter} seconds.`,
      retryAfter: result.retryAfter,
    }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        ...getRateLimitHeaders(result),
      },
    },
  );
}

/**
 * Create a 403 Forbidden response for banned IPs.
 */
export function createBannedResponse(): Response {
  return new Response(
    JSON.stringify({
      error: "Forbidden",
      message:
        "Your IP has been temporarily blocked due to excessive requests. Please try again later.",
    }),
    {
      status: 403,
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
}
===
/**
 * =============================================================================
 * UPSTASH RATE LIMITER
 * =============================================================================
 *
 * Edge-first rate limiting with circuit breaker protection.
 * Provides tiered quotas based on subscription tier and automatic IP banning
 * for repeat offenders.
 *
 * ARCHITECTURE:
 * 1. **Edge-First Denial**: Rate limiting runs in middleware BEFORE any
 *    heavy operations (auth, database queries) to protect backend resources.
 *
 * 2. **Circuit Breaker**: IPs that hit 429 more than 5 times in 1 minute
 *    are automatically banned for 24 hours using Redis SETEX.
 *
 * 3. **Tiered Quotas**: Different limits for free/starter/pro users.
 *
 * USAGE:
 * ```ts
 * import { edgeRateLimit, isIPBanned, banIP } from '@/lib/ratelimit';
 *
 * // In middleware - runs before auth
 * const ip = request.headers.get('x-forwarded-for') ?? '127.0.0.1';
 *
 * if (await isIPBanned(ip)) {
 *   return new Response('Forbidden', { status: 403 });
 * }
 *
 * const result = await edgeRateLimit(ip);
 * if (!result.success) {
 *   return createRateLimitResponse(result);
 * }
 * ```
 * =============================================================================
 */

import { Ratelimit, type Duration } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { shouldEnforceRateLimit } from "@/lib/config";
import {
  type PricingTierId,
  getTierRateLimit,
  getDefaultTierId,
} from "@/lib/config/pricing";

// =============================================================================
// TYPES
// =============================================================================

/**
 * Subscription Tier type definition.
 * Re-exported from config for consumers that need it.
 */
export type SubscriptionTier = PricingTierId;

/**
 * Rate Limit Result interface definition.
 */
export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
  retryAfter?: number;
}

// =============================================================================
// CONSTANTS
// =============================================================================

/**
 * Number of 429 responses before an IP is banned.
 */
const CIRCUIT_BREAKER_THRESHOLD = 5;

/**
 * Time window for circuit breaker counting (in seconds).
 */
const CIRCUIT_BREAKER_WINDOW = 60; // 1 minute

/**
 * How long to ban an IP (in seconds).
 */
const BAN_DURATION = 86400; // 24 hours

/**
 * Redis key prefixes.
 */
const KEYS = {
  rateLimitViolations: "ratelimit:violations:",
  bannedIP: "ratelimit:banned:",
} as const;

// =============================================================================
// REDIS CLIENT
// =============================================================================

/**
 * Lazy-loaded Redis client. Only initialized when rate limiting is used.
 */
let redis: Redis | null = null;

function getRedis(): Redis {
  if (!redis) {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!url || !token) {
      throw new Error(
        "UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN must be set",
      );
    }

    redis = new Redis({ url, token });
  }
  return redis;
}

// =============================================================================
// TIER CONFIGURATION
// =============================================================================

/**
 * Rate limit configuration.
 * Tier-specific limits are derived dynamically from PRICING_TIERS.
 * Each tier's `rateLimit` field defines `{ requests, window }`.
 * Falls back to { requests: 100, window: "1 d" } if not configured.
 */

// =============================================================================
// RATE LIMITER FACTORY
// =============================================================================

const rateLimiters: Map<string, Ratelimit> = new Map();

/**
 * Get or create a rate limiter for a specific subscription tier.
 * Derives configuration from PRICING_TIERS dynamically.
 */
export function getRateLimiter(tier: SubscriptionTier): Ratelimit {
  const existing = rateLimiters.get(tier);
  if (existing) return existing;

  const config = getTierRateLimit(tier);
  const limiter = new Ratelimit({
    redis: getRedis(),
    limiter: Ratelimit.slidingWindow(
      config.requests,
      config.window as Duration,
    ),
    prefix: `ratelimit:${tier}`,
    analytics: true,
  });

  rateLimiters.set(tier, limiter);
  return limiter;
}

/**
 * Get the edge rate limiter (for IP-based limiting in middleware).
 */
export function getEdgeRateLimiter(): Ratelimit {
  const existing = rateLimiters.get("edge");
  if (existing) return existing;

  const EDGE_LIMIT = { requests: 60, window: "1 m" };

  const limiter = new Ratelimit({
    redis: getRedis(),
    limiter: Ratelimit.slidingWindow(
      EDGE_LIMIT.requests,
      EDGE_LIMIT.window as Duration,
    ),
    prefix: "ratelimit:edge",
    analytics: true,
  });

  rateLimiters.set("edge", limiter);
  return limiter;
}

// =============================================================================
// CIRCUIT BREAKER
// =============================================================================

/**
 * Check if an IP address is currently banned.
 *
 * @param ip - The IP address to check
 * @returns True if the IP is banned
 */
export async function isIPBanned(ip: string): Promise<boolean> {
  if (!isRateLimitingEnabled()) return false;

  try {
    const redis = getRedis();
    const banned = await redis.get(`${KEYS.bannedIP}${ip}`);
    return banned === "1";
  } catch (error) {
    console.error("[RATELIMIT] Error checking ban status:", error);
    return false; // Fail open to not block legitimate traffic
  }
}

/**
 * Ban an IP address for the configured duration.
 *
 * @param ip - The IP address to ban
 */
export async function banIP(ip: string): Promise<void> {
  if (!isRateLimitingEnabled()) return;

  try {
    const redis = getRedis();
    await redis.setex(`${KEYS.bannedIP}${ip}`, BAN_DURATION, "1");
    console.warn(`[RATELIMIT] Banned IP ${ip} for ${BAN_DURATION} seconds`);
  } catch (error) {
    console.error("[RATELIMIT] Error banning IP:", error);
  }
}

/**
 * Record a rate limit violation for circuit breaker tracking.
 * If the threshold is exceeded, the IP is automatically banned.
 *
 * @param ip - The IP address that violated the rate limit
 * @returns True if the IP was banned as a result
 */
export async function recordViolation(ip: string): Promise<boolean> {
  if (!isRateLimitingEnabled()) return false;

  try {
    const redis = getRedis();
    const key = `${KEYS.rateLimitViolations}${ip}`;

    // Increment violation count with TTL
    const pipeline = redis.pipeline();
    pipeline.incr(key);
    pipeline.expire(key, CIRCUIT_BREAKER_WINDOW);
    const results = await pipeline.exec();

    const count = (results[0] as number) || 0;

    if (count >= CIRCUIT_BREAKER_THRESHOLD) {
      await banIP(ip);
      // Clean up the violation counter
      await redis.del(key);
      return true;
    }

    return false;
  } catch (error) {
    console.error("[RATELIMIT] Error recording violation:", error);
    return false;
  }
}

// =============================================================================
// RATE LIMIT FUNCTIONS
// =============================================================================

/**
 * Check rate limit for an identifier (user ID or IP address).
 *
 * @param identifier - Unique identifier (user ID, IP address, API key)
 * @param tier - Subscription tier for quota lookup
 * @returns Rate limit result with success status and remaining quota
 *
 * @example
 * ```ts
 * const result = await rateLimit(userId, 'pro');
 * if (!result.success) {
 *   return new Response('Too Many Requests', {
 *     status: 429,
 *     headers: { 'Retry-After': String(result.retryAfter) }
 *   });
 * }
 * ```
 */
export async function rateLimit(
  identifier: string,
  tier: SubscriptionTier = getDefaultTierId(),
): Promise<RateLimitResult> {
  try {
    const limiter = getRateLimiter(tier);
    const result = await limiter.limit(identifier);

    return {
      success: result.success,
      limit: result.limit,
      remaining: result.remaining,
      reset: result.reset,
      retryAfter: result.success
        ? undefined
        : Math.ceil((result.reset - Date.now()) / 1000),
    };
  } catch (error) {
    // Fail open: allow request when Redis is unavailable for tier-based limiting.
    // Edge rate limiting (edgeRateLimit) already runs fail-closed as the first defense.
    console.warn("[RATELIMIT] Redis unavailable for tier rate limit, failing open:", error);
    return { success: true, limit: 0, remaining: 0, reset: 0 };
  }
}

/**
 * Edge-first rate limiting for middleware.
 * Uses IP-based limiting with more restrictive quotas.
 * Designed to run BEFORE auth to protect backend resources.
 *
 * @param ip - Client IP address
 * @returns Rate limit result
 *
 * @example
 * ```ts
 * // In middleware.ts
 * const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1';
 * const result = await edgeRateLimit(ip);
 * if (!result.success) {
 *   await recordViolation(ip); // Track for circuit breaker
 *   return createRateLimitResponse(result);
 * }
 * ```
 */
export async function edgeRateLimit(ip: string): Promise<RateLimitResult> {
  try {
    const limiter = getEdgeRateLimiter();
    const result = await limiter.limit(ip);

    return {
      success: result.success,
      limit: result.limit,
      remaining: result.remaining,
      reset: result.reset,
      retryAfter: result.success
        ? undefined
        : Math.ceil((result.reset - Date.now()) / 1000),
    };
  } catch (error) {
    // Fail closed: deny request when Redis is unavailable
    console.error("[RATELIMIT] Redis unavailable, failing closed:", error);
    return { success: false, limit: 0, remaining: 0, reset: 0, retryAfter: 60 };
  }
}

/**
 * Check if rate limiting is configured and should be enforced.
 * Delegates to `shouldEnforceRateLimit()` from `lib/config/environment.ts`
 * (the single source of truth for environment-based guards).
 *
 * Returns false if:
 * - NODE_ENV=development (development mode)
 * - Upstash credentials are not configured
 */
export function isRateLimitingEnabled(): boolean {
  return shouldEnforceRateLimit();
}

// =============================================================================
// RESPONSE HELPERS
// =============================================================================

/**
 * Headers to include in rate-limited responses.
 */
export function getRateLimitHeaders(result: RateLimitResult): HeadersInit {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.reset),
    ...(result.retryAfter && { "Retry-After": String(result.retryAfter) }),
  };
}

/**
 * Create a 429 Too Many Requests response with proper headers.
 */
export function createRateLimitResponse(result: RateLimitResult): Response {
  return new Response(
    JSON.stringify({
      error: "Too Many Requests",
      message: `Rate limit exceeded. Please retry after ${result.retryAfter} seconds.`,
      retryAfter: result.retryAfter,
    }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        ...getRateLimitHeaders(result),
      },
    },
  );
}

/**
 * Create a 403 Forbidden response for banned IPs.
 */
export function createBannedResponse(): Response {
  return new Response(
    JSON.stringify({
      error: "Forbidden",
      message:
        "Your IP has been temporarily blocked due to excessive requests. Please try again later.",
    }),
    {
      status: 403,
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
}
```

- `rateLimit()` now has try/catch — fails **open** when Redis is unavailable
- `edgeRateLimit()` already had try/catch — fails **closed** (as the first defense)
- This layered strategy ensures edge blocking remains strict while server-side tier limits degrade gracefully

---

## Audit Corrections (No Code Changes — Already Implemented)

| Item | Audit Verdict | Reality |
|---|---|---|
| **CSRF token timestamp** | ⚠️ Partial | ✅ `csrf.ts:186-192` — future-timestamp guard + TTL check both exist |
| **Admin security dashboard** | ⚠️ Partial (UI testing needed) | ✅ Exists at `super-admin/security/` with `actions/admin/security.ts` |
| **Vercel AI SDK dedup** | ⚠️ Partial | ✅ Not applicable — `useChat` is a fully custom hook (no Vercel AI SDK) |
| **Self-deletion protection** | ⚠️ Partial | ✅ `deleteUserAction:237` — explicit `userId === adminCheck.userId` guard |
| **TTS route** | ⚠️ Partial | ✅ `app/api/support/voice/route.ts` — full POST + GET handler |
| **Polar/Dodo timing-safe** | ⚠️ Partial | ✅ Polar uses `validateEvent()` SDK; Dodo uses `client.webhooks.unwrap()` |

---

## RLS Verification (Live Supabase DB)

**All 29 public tables** have `rowsecurity: true` ✅

**`auth_events` policies** (append-only confirmed):
- `Service role can insert auth events` — INSERT only, service_role
- `Admin can view auth events` — SELECT only, super-admin profile check
- **No UPDATE or DELETE policies** — effectively immutable audit trail ✅
