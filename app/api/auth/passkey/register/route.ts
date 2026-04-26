/**
 * =============================================================================
 * PASSKEY REGISTRATION API ROUTE
 * =============================================================================
 *
 * Two-phase WebAuthn registration:
 * 1. phase: 'options' → Generate and return registration options
 * 2. phase: 'verify'  → Verify the registration response and store credential
 *
 * Requires authenticated user (creates passkeys linked to their account).
 *
 * @see https://simplewebauthn.dev/docs/packages/server
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import type {
  RegistrationResponseJSON,
  AuthenticatorTransportFuture,
} from "@simplewebauthn/server";
import { eq, and, gt, desc } from "drizzle-orm";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { passkeys, webauthnChallenges } from "@/lib/db/schema";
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
    rpName: config.app.shortName,
    rpID: url.hostname,
    origin: url.origin,
  };
}

const phaseSchema = z.object({
  phase: z.enum(["options", "verify"]),
});

const verifyRegisterSchema = z.object({
  phase: z.literal("verify"),
  response: z.custom<RegistrationResponseJSON>(
    (value) => typeof value === "object" && value !== null,
  ),
  friendlyName: z.string().trim().min(1).max(100).optional(),
});

// =============================================================================
// POST HANDLER
// =============================================================================

/**
 * Handles POST requests for auth passkey register.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  const tAuth = await getTranslations("Auth.serverActions");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: tAuth("notAuthenticated") },
        { status: 401 },
      );
    }

    const body = await request.json().catch(() => null);
    const phaseResult = phaseSchema.safeParse(body);
    if (!phaseResult.success) {
      return NextResponse.json(
        { error: tAuth("invalidPhase") },
        { status: 400 },
      );
    }

    // Helper functions need to accept tAuth or return errors that are handled here
    // Better to pass tAuth to them or inline the logic if short.
    // The handlers are below. Let's update them to accept tAuth.
    if (phaseResult.data.phase === "options") {
      return handleOptions(user.id, user.email ?? "");
    }

    const parsed = verifyRegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: tAuth("invalidInput") },
        { status: 400 },
      );
    }

    return handleVerify(
      user.id,
      parsed.data.response,
      parsed.data.friendlyName,
      tAuth,
    );
  } catch (error) {
    log.error("Passkey registration error:", error);
    captureError(error, "auth_passkey_register_failed");
    return NextResponse.json(
      { error: tAuth("internalServerError") },
      { status: 500 },
    );
  }
}

// =============================================================================
// PHASE 1: Generate Registration Options
// =============================================================================

async function handleOptions(userId: string, userEmail: string) {
  const { rpName, rpID } = getRpConfig();

  // Get existing passkeys to exclude
  const existingPasskeys = await db
    .select({
      credentialId: passkeys.credentialId,
      transports: passkeys.transports,
    })
    .from(passkeys)
    .where(eq(passkeys.userId, userId));

  const options = await generateRegistrationOptions({
    rpName,
    rpID,
    userName: userEmail,
    userDisplayName: userEmail,
    excludeCredentials: existingPasskeys.map((p) => ({
      id: p.credentialId,
      transports: (p.transports as AuthenticatorTransportFuture[]) ?? [],
    })),
    authenticatorSelection: {
      residentKey: "preferred",
      userVerification: "preferred",
    },
    attestationType: "none",
  });

  // Clean up any existing registration challenges for this user
  await db
    .delete(webauthnChallenges)
    .where(
      and(
        eq(webauthnChallenges.userId, userId),
        eq(webauthnChallenges.type, "registration"),
      ),
    );

  // Store challenge in DB with 60-sec TTL
  await db.insert(webauthnChallenges).values({
    challenge: options.challenge,
    userId,
    type: "registration",
    expiresAt: new Date(Date.now() + 60 * 1000),
  });

  return NextResponse.json(options);
}

// =============================================================================
// PHASE 2: Verify Registration Response
// =============================================================================

async function handleVerify(
  userId: string,
  response: RegistrationResponseJSON,
  friendlyName: string | undefined, // Fixed type
  tAuth: (key: string) => string,
) {
  const { rpID, origin } = getRpConfig();

  // Retrieve and consume the challenge
  const [storedChallenge] = await db
    .select({
      id: webauthnChallenges.id,
      challenge: webauthnChallenges.challenge,
    })
    .from(webauthnChallenges)
    .where(
      and(
        eq(webauthnChallenges.userId, userId),
        eq(webauthnChallenges.type, "registration"),
        gt(webauthnChallenges.expiresAt, new Date()),
      ),
    )
    .limit(1)
    .orderBy(desc(webauthnChallenges.expiresAt));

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

  let verification;
  try {
    verification = await verifyRegistrationResponse({
      response,
      expectedChallenge: storedChallenge.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
    });
  } catch (error) {
    log.error("Verification error:", error);
    captureError(error, "auth_passkey_verify_failed");
    return NextResponse.json(
      { error: tAuth("regVerificationFailed") },
      { status: 400 },
    );
  }

  if (!verification.verified || !verification.registrationInfo) {
    return NextResponse.json(
      { error: tAuth("regVerificationFailed") },
      { status: 400 },
    );
  }

  const { credential, credentialDeviceType, credentialBackedUp } =
    verification.registrationInfo;

  // Store the new passkey
  await db.insert(passkeys).values({
    userId,
    credentialId: credential.id,
    publicKey: Buffer.from(credential.publicKey).toString("base64url"),
    counter: credential.counter,
    deviceType: credentialDeviceType,
    backedUp: credentialBackedUp,
    transports: credential.transports ?? [],
    friendlyName: friendlyName || "Passkey",
  });

  return NextResponse.json({ verified: true });
}
