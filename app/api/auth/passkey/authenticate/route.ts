/**
 * =============================================================================
 * PASSKEY AUTHENTICATION API ROUTE
 * =============================================================================
 *
 * Two-phase WebAuthn authentication for passwordless login:
 * 1. phase: 'options' → Generate and return authentication options
 * 2. phase: 'verify'  → Verify the authentication response and create session
 *
 * Does NOT require an authenticated user (this IS the login mechanism).
 *
 * @see https://simplewebauthn.dev/docs/packages/server
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import {
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from "@simplewebauthn/server";
import type {
  AuthenticationResponseJSON,
  AuthenticatorTransportFuture,
} from "@simplewebauthn/server";
import { eq, and, gt } from "drizzle-orm";
import { db } from "@/lib/db";
import { passkeys, webauthnChallenges, profiles } from "@/lib/db/schema";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getTranslations } from "next-intl/server";
import { config } from "@/lib/config";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { z } from "zod";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

// =============================================================================
// CONFIG
// =============================================================================

function getRpConfig() {
  const url = new URL(config.app.url);
  return {
    rpID: url.hostname,
    origin: url.origin,
  };
}

const phaseSchema = z.object({
  phase: z.enum(["options", "verify"]),
});

const verifyAuthenticationSchema = z.object({
  phase: z.literal("verify"),
  response: z.custom<AuthenticationResponseJSON>(
    (value) => typeof value === "object" && value !== null,
  ),
});

// =============================================================================
// POST HANDLER
// =============================================================================

/**
 * Handles POST requests for auth passkey authenticate.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  const tAuth = await getTranslations("Auth.serverActions");
  const tCommon = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const body = await request.json().catch(() => null);
    const phaseResult = phaseSchema.safeParse(body);
    if (!phaseResult.success) {
      return NextResponse.json(
        { error: tAuth("invalidPhase") },
        { status: 400 },
      );
    }

    if (phaseResult.data.phase === "options") {
      return handleOptions();
    }

    const parsed = verifyAuthenticationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: tAuth("invalidInput") },
        { status: 400 },
      );
    }

    return handleVerify(parsed.data.response, tAuth);
  } catch (error) {
    log.error("Passkey authentication error:", error);
    captureError(error, "auth_passkey_authenticate_failed");
    return NextResponse.json({ error: tCommon("generic") }, { status: 500 });
  }
}

// =============================================================================
// PHASE 1: Generate Authentication Options
// =============================================================================

async function handleOptions() {
  const { rpID } = getRpConfig();

  // For discoverable credentials (passkeys), we don't need to specify
  // allowCredentials — the browser will show all available passkeys
  const options = await generateAuthenticationOptions({
    rpID,
    userVerification: "preferred",
    // Empty allowCredentials = discoverable credential flow
  });

  // Store challenge with 60-sec TTL (no userId for auth)
  await db.insert(webauthnChallenges).values({
    challenge: options.challenge,
    userId: null,
    type: "authentication",
    expiresAt: new Date(Date.now() + 60 * 1000),
  });

  return NextResponse.json(options);
}

// =============================================================================
// PHASE 2: Verify Authentication Response
// =============================================================================

async function handleVerify(
  response: AuthenticationResponseJSON,
  tAuth: (key: string) => string,
) {
  const { rpID, origin } = getRpConfig();

  // Find the passkey by credential ID
  const [storedPasskey] = await db
    .select({
      id: passkeys.id,
      userId: passkeys.userId,
      credentialId: passkeys.credentialId,
      publicKey: passkeys.publicKey,
      counter: passkeys.counter,
      transports: passkeys.transports,
    })
    .from(passkeys)
    .where(eq(passkeys.credentialId, response.id))
    .limit(1);

  if (!storedPasskey) {
    log.warn(
      `[Passkey Auth] Credential ID not found in DB: ${response.id}`,
    );
    return NextResponse.json(
      { error: tAuth("passkeyNotFound") },
      { status: 400 },
    );
  }

  // Extract the challenge from the client's response to match the exact
  // challenge that was issued, preventing cross-session replay attacks
  let clientChallenge: string;
  try {
    const clientDataJSON = JSON.parse(
      Buffer.from(response.response.clientDataJSON, "base64url").toString(
        "utf-8",
      ),
    );
    clientChallenge = clientDataJSON.challenge;
  } catch {
    return NextResponse.json(
      { error: tAuth("invalidClientData") },
      { status: 400 },
    );
  }

  // Retrieve the exact challenge that was issued to this client
  const [storedChallenge] = await db
    .select({
      id: webauthnChallenges.id,
      challenge: webauthnChallenges.challenge,
    })
    .from(webauthnChallenges)
    .where(
      and(
        eq(webauthnChallenges.challenge, clientChallenge),
        eq(webauthnChallenges.type, "authentication"),
        gt(webauthnChallenges.expiresAt, new Date()),
      ),
    )
    .limit(1);

  if (!storedChallenge) {
    return NextResponse.json(
      { error: tAuth("challengeExpired") },
      { status: 400 },
    );
  }

  // Delete consumed challenge
  await db
    .delete(webauthnChallenges)
    .where(eq(webauthnChallenges.id, storedChallenge.id));

  // Decode the stored public key from base64url
  const publicKey = Buffer.from(storedPasskey.publicKey, "base64url");

  const verification = await verifyAuthenticationResponse({
    response,
    expectedChallenge: storedChallenge.challenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
    credential: {
      id: storedPasskey.credentialId,
      publicKey: new Uint8Array(publicKey),
      counter: storedPasskey.counter,
      transports:
        (storedPasskey.transports as AuthenticatorTransportFuture[]) ?? [],
    },
  });

  if (!verification.verified) {
    return NextResponse.json(
      { error: tAuth("authVerificationFailed") },
      { status: 400 },
    );
  }

  // Update counter for replay protection
  await db
    .update(passkeys)
    .set({
      counter: verification.authenticationInfo.newCounter,
      lastUsedAt: new Date(),
    })
    .where(eq(passkeys.id, storedPasskey.id));

  // Get user email for session creation
  const [userProfile] = await db
    .select({ email: profiles.email })
    .from(profiles)
    .where(eq(profiles.id, storedPasskey.userId))
    .limit(1);

  if (!userProfile) {
    return NextResponse.json(
      { error: tAuth("fetchUserError") }, // reusing fetchUserError for user not found context
      { status: 400 },
    );
  }

  // Create a Supabase session via admin recovery link (NOT magiclink).
  // Using "recovery" preserves the user's existing password identity.
  // Using "magiclink" would convert the user to magiclink-only auth,
  // effectively deleting their password hash from Supabase.
  const supabaseAdmin = await createServiceRoleClient();
  const { data: linkData, error: linkError } =
    await supabaseAdmin.auth.admin.generateLink({
      type: "recovery",
      email: userProfile.email,
    });

  if (linkError || !linkData) {
    log.error("Session creation error:", linkError);
    captureError(linkError || new Error("Session creation error"), "auth_passkey_session_creation_failed");
    return NextResponse.json(
      { error: tAuth("sessionCreateError") },
      { status: 500 },
    );
  }

  // Extract the token hash directly from the generateLink response
  const tokenHash = linkData.properties?.hashed_token;

  if (!tokenHash) {
    log.error("No hashed_token in generateLink response");
    captureError(new Error("No hashed_token in generateLink response"), "auth_passkey_token_missing");
    return NextResponse.json(
      { error: tAuth("tokenCreateError") },
      { status: 500 },
    );
  }

  return NextResponse.json({
    verified: true,
    tokenHash,
    email: userProfile.email,
    type: "recovery",
  });
}
