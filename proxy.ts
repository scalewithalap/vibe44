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
 * - /dashboard/billing - Subscription management
 * - /api/protected/* - Protected API routes
 *
 * ADMIN ROUTES:
 * - /super-admin/* - Admin panel
 * - /api/super-admin/* - Admin API routes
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
import {
  isBlogEnabled,
  isProjectsEnabled,
  isOrganizationsEnabled,
  isAffiliatesEnabled,
  isSupportTicketsEnabled,
  isDocsEnabled,
} from "@/lib/config/app";
import { log } from "@/lib/system/logger";
import { validateCSRFToken } from "@/lib/auth/csrf";
import { getClientIp } from "@/lib/utils";
import {
  IMPERSONATION_COOKIE_NAME,
  verifySignedImpersonationCookieValue,
} from "@/lib/super-admin/impersonation-cookie";

// =============================================================================
// CSP HELPERS
// =============================================================================

function getHttpsOrigin(value: string | undefined): string | null {
  if (!value) return null;

  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" ? parsed.origin : null;
  } catch {
    return null;
  }
}

function getAnalyticsConnectSources(): string[] {
  return [
    "https://datafa.st",
    "https://www.google-analytics.com",
    "https://region1.google-analytics.com",
    "https://stats.g.doubleclick.net",
    "https://api.mixpanel.com",
    "https://api-eu.mixpanel.com",
    "https://api-in.mixpanel.com",
    "https://*.posthog.com",
    "https://plausible.io",
    "https://api.pirsch.io",
    "https://cloud.umami.is",
    "https://cdn.vemetric.com",
    "https://hub.vemetric.com",
    "https://vitals.vercel-insights.com",
    getHttpsOrigin(process.env.NEXT_PUBLIC_POSTHOG_HOST),
    getHttpsOrigin(process.env.NEXT_PUBLIC_UMAMI_HOST),
  ].filter((source): source is string => Boolean(source));
}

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
  "/dashboard/billing",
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
const ADMIN_ROUTES = ["/super-admin", "/api/super-admin"];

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
  // 0a. OAuth error callback redirect to root "/" (e.g., cancelled login)
  // ---------------------------------------------------------------------------
  if (pathname === "/" && request.nextUrl.searchParams.has("error")) {
    const error = request.nextUrl.searchParams.get("error");
    const errorDescription = request.nextUrl.searchParams.get("error_description");
    const loginUrl = new URL("/login", request.url);
    if (error) loginUrl.searchParams.set("error", error);
    if (errorDescription) {
      loginUrl.searchParams.set("error_description", errorDescription);
    }
    return NextResponse.redirect(loginUrl);
  }

  // ---------------------------------------------------------------------------
  // 0b. FAST PATH — Public marketing pages for unauthenticated visitors
  // ---------------------------------------------------------------------------
  // For known public marketing routes where the visitor has NO auth cookies,
  // skip the heavy auth pipeline (rate limiting, session refresh, CSRF, profile
  // DB query, MFA check) and serve only CSP nonce + locale + security headers.
  // This cuts backend duration from ~400ms to ~10ms for most landing visitors.
  //
  // SAFETY: Authenticated users (with sb-* cookies) ALWAYS go through the
  // full pipeline — they need CSRF seeding for the global chat widget.
  const PUBLIC_MARKETING_FAST_PATHS = [
    "/",
    "/pricing",
    "/contact",
    "/blog",
    "/privacy",
    "/terms",
    "/cookies",
    "/refund-policy",
    "/system",
    "/docs",
  ];

  const hasAuthCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-"));

  const isPublicMarketingFastPath =
    !hasAuthCookie &&
    PUBLIC_MARKETING_FAST_PATHS.some(
      (p) => pathname === p || (p !== "/" && pathname.startsWith(`${p}/`)),
    );

  if (isPublicMarketingFastPath) {
    // Locale negotiation (same logic as the full path)
    const SUPPORTED_LOCALES = ["en", "es", "fr"];
    const DEFAULT_LOCALE = "en";
    const localeCookie = request.cookies.get("NEXT_LOCALE")?.value;

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-pathname", pathname);
    requestHeaders.set("x-nonce", nonce);

    const fastResponse = NextResponse.next({
      request: { headers: requestHeaders },
    });

    // CSP
    const fastCsp = [
      "default-src 'self'",
      `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-inline' https: http:${isDev ? " 'unsafe-eval'" : ""}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob: https:",
      [
        "connect-src 'self'",
        "https://*.supabase.co",
        "wss://*.supabase.co",
        "https://*.upstash.io",
        "https://*.sentry.io",
        "https://*.ingest.sentry.io",
        ...getAnalyticsConnectSources(),
      ].join(" "),
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; ");

    fastResponse.headers.set("Content-Security-Policy", fastCsp);
    fastResponse.headers.set("Cross-Origin-Opener-Policy", "same-origin");
    fastResponse.headers.set("Origin-Agent-Cluster", "?1");
    fastResponse.headers.set("x-nonce", nonce);
    fastResponse.headers.set("x-pathname", pathname);

    // CDN caching for unauthenticated marketing pages
    fastResponse.headers.set(
      "Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=300",
    );

    // Locale cookie seeding (first visit only)
    if (!localeCookie || !SUPPORTED_LOCALES.includes(localeCookie)) {
      const acceptLang = request.headers.get("accept-language") || "";
      const detectedLocale =
        negotiateLocale(acceptLang, SUPPORTED_LOCALES) ?? DEFAULT_LOCALE;
      fastResponse.headers.append(
        "Set-Cookie",
        `NEXT_LOCALE=${detectedLocale}; Path=/; Max-Age=31536000; SameSite=Lax`,
      );
    }

    return fastResponse;
  }

  // ---------------------------------------------------------------------------
  // 0. Extract Client IP (for rate limiting)
  // ---------------------------------------------------------------------------
  const clientIP = getClientIp(request);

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
  const CSRF_EXEMPT_PREFIXES = ["/api/webhooks/", "/api/auth/"];
  const CSRF_EXEMPT_EXACT = [
    "/api/health",
    "/api/qstash",
    "/api/waitlist",
    "/api/affiliate/track",
    "/api/billing/guest-checkout",
    "/api/billing/product-checkout",
    "/api/support/voice",
    "/api/support/transcribe",
    "/api/support/voice/stt",
  ];

  const isMutatingApiRequest =
    pathname.startsWith("/api/") && MUTATING_METHODS.includes(request.method);

  const isCSRFExempt =
    CSRF_EXEMPT_PREFIXES.some((p) => pathname.startsWith(p)) ||
    CSRF_EXEMPT_EXACT.includes(pathname);

  // ---------------------------------------------------------------------------
  // 3. Refresh the session (keeps auth tokens fresh)
  // ---------------------------------------------------------------------------
  const sessionResult = await updateSession(request);
  let supabaseResponse = sessionResult.supabaseResponse;
  const { user } = sessionResult;
  const { supabase } = sessionResult;

  // ---------------------------------------------------------------------------
  // 3a. Email Verification Gate — destroy premature sessions
  // ---------------------------------------------------------------------------
  // Supabase signUp() sets auth cookies BEFORE email confirmation. If a user
  // signs up but never confirms (e.g., OTP expires), they still have a valid
  // session and can bypass auth pages into protected routes.
  //
  // Fix: If the user has a session but email is NOT confirmed (email-based
  // signups only), sign them out AND immediately redirect to /login with the
  // signOut Set-Cookie headers so the browser clears its auth cookies.
  // OAuth providers are excluded — they verify email on their end.
  if (user && !user.email_confirmed_at) {
    const provider = user.app_metadata?.provider;
    const isEmailSignup = !provider || provider === "email";

    if (isEmailSignup) {
      // Revoke the session server-side
      await supabase.auth.signOut();

      // Build a redirect to /login with an error indicator
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("error", "email_not_verified");
      const redirectResponse = NextResponse.redirect(loginUrl);

      // CRITICAL: Copy the signOut Set-Cookie headers onto the redirect
      // response. signOut() set cookie-clearing headers via the setAll
      // callback on supabaseResponse. Without copying them, the browser
      // retains stale auth cookies and can re-enter on the next request.
      const signOutCookies = supabaseResponse.headers.getSetCookie();
      signOutCookies.forEach((cookie) => {
        redirectResponse.headers.append("Set-Cookie", cookie);
      });

      return redirectResponse;
    }
  }

  const isGuestSupportChatRequest = pathname === "/api/support/chat" && !user;
  const requiresCSRFValidation =
    isMutatingApiRequest && !isCSRFExempt && !isGuestSupportChatRequest;

  if (requiresCSRFValidation) {
    const csrfHeader = request.headers.get("X-CSRF-Token");
    const csrfCookie = request.cookies.get("__csrf_token")?.value;
    const isValid =
      !!user &&
      !!csrfHeader &&
      !!csrfCookie &&
      csrfHeader === csrfCookie &&
      (await validateCSRFToken(csrfHeader, user.id));

    if (!isValid) {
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
  // don't yet have a valid __csrf_token cookie. This must include public pages
  // because the global support widget is mounted from the root layout and still
  // sends authenticated chat mutations when a logged-in user visits marketing
  // routes such as "/".
  if (user && !pathname.startsWith("/api/")) {
    const existingCsrf = request.cookies.get("__csrf_token")?.value;
    const existingCsrfIsValid =
      !!existingCsrf && (await validateCSRFToken(existingCsrf, user.id));

    if (!existingCsrfIsValid) {
      const csrfSecret =
        process.env.CSRF_SECRET || process.env.NEXT_AUTH_SECRET;

      if (!csrfSecret) {
        if (!isDev) {
          log.error(
            "[proxy] CSRF_SECRET or NEXT_AUTH_SECRET is required in production. CSRF cookie seeding skipped.",
          );
        }
      } else {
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
        // SECURITY NOTE: HttpOnly is intentionally omitted. The double-submit
        // cookie pattern requires the client to read this cookie and send it
        // as the X-CSRF-Token header. The HMAC includes the user ID so XSS
        // could extract it, but the nonce-based CSP is the primary XSS defense.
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
    pathname.startsWith("/settings");

  let profile: { role: string | null; active_org_id: string | null } | null =
    null;

  if (user && needsProfileData) {
    // SECURITY: Try fetching using the user-authenticated client first.
    // In local dev, the service_role secret key is a placeholder, which causes JWT
    // verification to fail on Supabase. By querying with the authenticated user
    // client first, we read the profile directly via standard RLS policies.
    // We fall back to the service_role key for environment parity in staging/production.
    const { data: userProfile } = await supabase
      .from("profiles")
      .select("role, active_org_id")
      .eq("id", user.id)
      .single();

    if (userProfile) {
      profile = userProfile;
    } else {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
      const secretKey = process.env.SUPABASE_SECRET_KEY!;
      if (secretKey && secretKey !== "your-supabase-service-role-key-here") {
        try {
          const adminSupabase = createClient(supabaseUrl, secretKey);
          const { data: adminProfile } = await adminSupabase
            .from("profiles")
            .select("role, active_org_id")
            .eq("id", user.id)
            .single();
          if (adminProfile) {
            profile = adminProfile;
          }
        } catch (err) {
          log.error("[proxy] Service role profile fetch failed:", err);
        }
      }
    }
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
      flag: isBlogEnabled(),
      routes: ["/blog"],
      redirect: "/",
    },
    {
      flag: isProjectsEnabled(),
      routes: ["/dashboard/projects"],
      redirect: "/dashboard",
    },
    {
      flag: isOrganizationsEnabled(),
      routes: ["/dashboard/organizations"],
      redirect: "/dashboard",
    },
    {
      flag: isAffiliatesEnabled(),
      routes: ["/dashboard/affiliates"],
      redirect: "/dashboard",
    },
    {
      flag: isSupportTicketsEnabled(),
      routes: ["/dashboard/support-tickets"],
      redirect: "/dashboard",
    },
    {
      flag: isDocsEnabled(),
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
  // Read signed impersonation cookie and set headers for server components/actions.
  const impersonationCookie = request.cookies.get(
    IMPERSONATION_COOKIE_NAME,
  )?.value;
  if (impersonationCookie && user && profile?.role === "super-admin") {
    const impersonation =
      verifySignedImpersonationCookieValue(impersonationCookie);

    if (!impersonation || impersonation.adminUserId !== user.id) {
      supabaseResponse.headers.append(
        "Set-Cookie",
        `${IMPERSONATION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict`,
      );
    } else {
      supabaseResponse.headers.set(
        "x-impersonating-user-id",
        impersonation.targetUserId,
      );
      supabaseResponse.headers.set(
        "x-impersonating-email",
        impersonation.targetEmail,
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
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-inline' https: http:${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    [
      "connect-src 'self'",
      "https://*.supabase.co",
      "wss://*.supabase.co",
      "https://*.upstash.io",
      "https://*.sentry.io",
      "https://*.ingest.sentry.io",
      ...getAnalyticsConnectSources(),
    ].join(" "),
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");

  supabaseResponse.headers.set("Content-Security-Policy", cspHeaderValue);
  supabaseResponse.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  supabaseResponse.headers.set("Origin-Agent-Cluster", "?1");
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
