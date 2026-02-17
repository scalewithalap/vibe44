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

export const dynamic = "force-dynamic";

const waitlistSchema = z.object({
  email: z.email(),
  source: z.string().optional(),
});

/**
 * Handles POST requests for waitlist.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  try {
    // Rate limiting: 5 signups per minute per IP to prevent spam
    if (isRateLimitingEnabled()) {
      const ip =
        request.headers.get("x-forwarded-for")?.split(",")[0] ?? "127.0.0.1";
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
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 },
      );
    }

    // Handle unique constraint violation
    if (error instanceof Error && error.message.includes("unique constraint")) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 },
      );
    }

    console.error("Waitlist error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 },
    );
  }
}
