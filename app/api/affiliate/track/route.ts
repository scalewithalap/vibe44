/**
 * =============================================================================
 * AFFILIATE TRACKING API
 * =============================================================================
 *
 * Tracks referral clicks and sets affiliate cookie.
 * URL: /api/affiliate/track?ref=CODE
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { trackReferralClick } from "@/lib/affiliate/internal";
import { isDevMode } from "@/lib/config";
import { getClientIp } from "@/lib/utils";
import { edgeRateLimit, isRateLimitingEnabled } from "@/lib/ratelimit";
import { isAffiliatesEnabled } from "@/lib/config/app";

export const dynamic = "force-dynamic";

/**
 * Validates and sanitizes redirect URLs to prevent open redirect attacks.
 * Only allows relative paths (starting with /) that don't escape to external URLs.
 */
function sanitizeRedirectUrl(url: string): string {
  // Default to home page
  if (!url) return "/";

  // Block any URL that doesn't start with /
  if (!url.startsWith("/")) return "/";

  // Block protocol-relative URLs (//evil.com)
  if (url.startsWith("//")) return "/";

  // Block URLs with encoded characters that could bypass checks
  if (url.includes("%2F%2F") || url.includes("%5C")) return "/";

  // Block backslash (some browsers normalize to forward slash)
  if (url.includes("\\")) return "/";

  return url;
}

/**
 * Handles GET requests for affiliate track.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(request: NextRequest) {
  if (!isAffiliatesEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }

  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("ref");
  const rawRedirect = searchParams.get("redirect") || "/";

  // SECURITY: Sanitize redirect URL to prevent open redirect attacks
  const redirectTo = sanitizeRedirectUrl(rawRedirect);

  if (!code) {
    return NextResponse.redirect(new URL(redirectTo, request.url));
  }

  // Rate limit by IP to prevent click inflation
  const ipAddress = getClientIp(request, "unknown");
  if (isRateLimitingEnabled()) {
    const rateLimitResult = await edgeRateLimit(`affiliate-track:${ipAddress}`);
    if (!rateLimitResult.success) {
      // Still redirect, but don't track the click
      return NextResponse.redirect(new URL(redirectTo, request.url));
    }
  }

  // Get tracking info
  const userAgent = request.headers.get("user-agent") || undefined;
  const landingPage = request.nextUrl.pathname;

  // Track the click
  const result = await trackReferralClick(
    code,
    ipAddress,
    userAgent,
    landingPage,
  );

  // Create redirect response with sanitized URL
  const response = NextResponse.redirect(new URL(redirectTo, request.url));

  // Set affiliate cookie if tracking succeeded
  if (result.success && result.data?.referralId) {
    const cookieStore = await cookies();

    // Set cookie for 30 days
    cookieStore.set("affiliate_ref", code, {
      httpOnly: true,
      secure: !isDevMode(),
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: "/",
    });

    cookieStore.set("referral_id", result.data.referralId, {
      httpOnly: true,
      secure: !isDevMode(),
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: "/",
    });
  }

  return response;
}
