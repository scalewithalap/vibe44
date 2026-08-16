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

  const decodedUrl = (() => {
    try {
      return decodeURIComponent(url);
    } catch {
      return url;
    }
  })();

  // Block any URL that doesn't start with /
  if (!decodedUrl.startsWith("/")) return "/";

  // Block protocol-relative URLs (//evil.com)
  if (decodedUrl.startsWith("//")) return "/";

  // Block URLs with encoded characters that could bypass checks
  if (decodedUrl.includes("//") || decodedUrl.includes("\\")) return "/";

  // Block control characters and whitespace that can confuse redirect parsing.
  if (/[\u0000-\u001F\u007F\s]/.test(decodedUrl)) return "/";

  return decodedUrl;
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
  const landingPage = redirectTo;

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
    // Set cookie for 30 days
    response.cookies.set("affiliate_ref", code, {
      httpOnly: true,
      secure: !isDevMode(),
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: "/",
    });

    response.cookies.set("referral_id", result.data.referralId, {
      httpOnly: true,
      secure: !isDevMode(),
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: "/",
    });
  }

  return response;
}
