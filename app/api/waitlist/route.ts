/**
 * =============================================================================
 * WAITLIST API
 * =============================================================================
 *
 * Manage waitlist subscriptions for the landing page.
 *
 * POST - Join the waitlist
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { waitlistSubscribers } from "@/lib/db/schema";
import { z } from "zod";
import {
  edgeRateLimit,
  recordViolation,
  createRateLimitResponse,
  isRateLimitingEnabled,
} from "@/lib/ratelimit";
import { getClientIp } from "@/lib/utils";
import { getTranslations } from "next-intl/server";
import { isWaitlistEnabled } from "@/lib/config/app";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

export const dynamic = "force-dynamic";

const waitlistSchema = z.object({
  email: z.email(),
  source: z.string().optional(),
});

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  );
}

/**
 * Handles POST requests for waitlist.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  if (!isWaitlistEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }

  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limiting: 5 signups per minute per IP to prevent spam
    if (isRateLimitingEnabled()) {
      const ip = getClientIp(request);
      const result = await edgeRateLimit(ip);
      if (!result.success) {
        await recordViolation(ip);
        return createRateLimitResponse(result);
      }
    }

    const body = await request.json();
    const { email, source } = waitlistSchema.parse(body);

    await db.insert(waitlistSubscribers).values({
      email,
      source: source || "landing",
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: t("invalidEmail") }, { status: 400 });
    }

    // Postgres unique-violation code. Avoid parsing provider-localized messages.
    if (isUniqueConstraintError(error)) {
      return NextResponse.json(
        { error: t("emailRegistered") },
        { status: 409 },
      );
    }

    log.error("Waitlist error:", error);
    captureError(error, "waitlist_signup");
    return NextResponse.json({ error: t("generic") }, { status: 500 });
  }
}
