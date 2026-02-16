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
import { eq, and, gt } from "drizzle-orm";
import { createServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { passkeys, webauthnChallenges } from "@/lib/db/schema";

// =============================================================================
// CONFIG
// =============================================================================

function getRpConfig() {
  const url = new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  );
  return {
    rpName: process.env.NEXT_PUBLIC_APP_NAME ?? "AgentNative",
    rpID: url.hostname,
    origin: url.origin,
  };
}

// =============================================================================
// POST HANDLER
// =============================================================================

/**
 * Handles POST requests for auth passkey register.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const { phase } = body;

    if (phase === "options") {
      return handleOptions(user.id, user.email ?? "");
    } else if (phase === "verify") {
      return handleVerify(user.id, body.response, body.friendlyName);
    }

    return NextResponse.json({ error: "Invalid phase" }, { status: 400 });
  } catch (error) {
    console.error("Passkey registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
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

  // Store challenge in DB with 5-min TTL
  await db.insert(webauthnChallenges).values({
    challenge: options.challenge,
    userId,
    type: "registration",
    expiresAt: new Date(Date.now() + 5 * 60 * 1000),
  });

  return NextResponse.json(options);
}

// =============================================================================
// PHASE 2: Verify Registration Response
// =============================================================================

async function handleVerify(
  userId: string,
  response: RegistrationResponseJSON,
  friendlyName?: string,
) {
  const { rpID, origin } = getRpConfig();

  // Retrieve and consume the challenge
  const [storedChallenge] = await db
    .select()
    .from(webauthnChallenges)
    .where(
      and(
        eq(webauthnChallenges.userId, userId),
        eq(webauthnChallenges.type, "registration"),
        gt(webauthnChallenges.expiresAt, new Date()),
      ),
    )
    .limit(1);

  if (!storedChallenge) {
    return NextResponse.json(
      { error: "Challenge expired or not found" },
      { status: 400 },
    );
  }

  // Delete consumed challenge
  await db
    .delete(webauthnChallenges)
    .where(eq(webauthnChallenges.id, storedChallenge.id));

  const verification = await verifyRegistrationResponse({
    response,
    expectedChallenge: storedChallenge.challenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
  });

  if (!verification.verified || !verification.registrationInfo) {
    return NextResponse.json(
      { error: "Registration verification failed" },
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
