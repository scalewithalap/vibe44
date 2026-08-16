/**
 * =============================================================================
 * CSRF PROTECTION UTILITIES
 * =============================================================================
 *
 * Provides Cross-Site Request Forgery (CSRF) token generation and validation
 * for protecting state-changing operations from malicious cross-origin requests.
 *
 * ARCHITECTURE:
 * - Tokens are signed HMACs using a server-side secret
 * - Tokens are bound to user sessions and have configurable TTL
 * - Double-submit cookie pattern for stateless validation
 *
 * USAGE:
 * ```ts
 * // Generate token (in page or API)
 * const csrfToken = await generateCSRFToken(userId);
 *
 * // Validate token (in server action or API)
 * const isValid = await validateCSRFToken(token, userId);
 * if (!isValid) {
 *   return { error: "Invalid CSRF token" };
 * }
 * ```
 * =============================================================================
 */

import { createHmac, timingSafeEqual, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { isDevMode } from "@/lib/config";
import { getTranslations } from "next-intl/server";

// =============================================================================
// CONSTANTS
// =============================================================================

/**
 * CSRF token validity duration (in seconds).
 * Default: 1 hour
 */
const CSRF_TOKEN_TTL = 3600;

/**
 * Cookie name for storing CSRF token.
 */
const CSRF_COOKIE_NAME = "__csrf_token";

/**
 * Get or generate a secret for CSRF token signing.
 * Throws in production if not configured — CSRF bypass is a critical vulnerability.
 */
function getCSRFSecret(): string {
  const secret = process.env.CSRF_SECRET || process.env.NEXT_AUTH_SECRET;
  if (!secret) {
    if (!isDevMode()) {
      throw new Error(
        "[CSRF] CSRF_SECRET is required in production. Set CSRF_SECRET or NEXT_AUTH_SECRET environment variable.",
      );
    }
    // Use a deterministic fallback for development only
    return "dev-csrf-secret-not-for-production";
  }
  return secret;
}

// =============================================================================
// TOKEN GENERATION
// =============================================================================

/**
 * Generates a CSRF token bound to a user session.
 *
 * The token format is: `timestamp.nonce.signature`
 * - timestamp: Unix timestamp for expiration checking
 * - nonce: Random bytes for uniqueness
 * - signature: HMAC signature binding timestamp, nonce, and userId
 *
 * @param userId - The user's ID to bind the token to
 * @returns A signed CSRF token
 */
export async function generateCSRFToken(userId: string): Promise<string> {
  const timestamp = Math.floor(Date.now() / 1000);
  const nonce = randomBytes(16).toString("hex");

  const payload = `${timestamp}.${nonce}.${userId}`;
  const signature = createHmac("sha256", getCSRFSecret())
    .update(payload)
    .digest("hex");

  const token = `${timestamp}.${nonce}.${signature}`;

  // Set as HTTP-only cookie for double-submit validation
  const cookieStore = await cookies();
  cookieStore.set(CSRF_COOKIE_NAME, token, {
    httpOnly: true,
    secure: !isDevMode(),
    sameSite: "strict",
    maxAge: CSRF_TOKEN_TTL,
    path: "/",
  });

  return token;
}

/**
 * Reads the existing CSRF token from cookies (read-only).
 *
 * **Safe for Server Components** — this function NEVER sets cookies.
 * If no valid token exists in the cookie, returns an empty string.
 * The token will be regenerated on the next Server Action or API call.
 *
 * @param userId - The user's ID to validate the token against
 * @returns The existing valid CSRF token, or empty string if none
 */
export async function getCSRFToken(userId: string): Promise<string> {
  const cookieStore = await cookies();
  const existingToken = cookieStore.get(CSRF_COOKIE_NAME)?.value;

  if (existingToken && (await validateCSRFToken(existingToken, userId))) {
    return existingToken;
  }

  // No valid token — return empty string.
  // The token will be set on the next Server Action / Route Handler call.
  return "";
}

/**
 * Gets an existing CSRF token from cookies, or generates a new one.
 *
 * **WARNING: NOT safe in Server Components** — may call cookieStore.set().
 * Use `getCSRFToken()` for read-only access in Server Components/layouts.
 * Use this function ONLY in Server Actions or Route Handlers.
 *
 * @param userId - The user's ID to bind the token to
 * @returns The CSRF token
 */
export async function getOrCreateCSRFToken(userId: string): Promise<string> {
  const cookieStore = await cookies();
  const existingToken = cookieStore.get(CSRF_COOKIE_NAME)?.value;

  // Validate existing token is still valid
  if (existingToken && (await validateCSRFToken(existingToken, userId))) {
    return existingToken;
  }

  // Generate new token
  return generateCSRFToken(userId);
}

// =============================================================================
// TOKEN VALIDATION
// =============================================================================

/**
 * Validates a CSRF token against the expected user and checks expiration.
 *
 * @param token - The CSRF token to validate
 * @param userId - The user's ID the token should be bound to
 * @returns True if the token is valid
 */
export async function validateCSRFToken(
  token: string,
  userId: string,
): Promise<boolean> {
  if (!token || !userId) {
    return false;
  }

  try {
    // Parse token
    const parts = token.split(".");
    if (parts.length !== 3) {
      return false;
    }

    const [timestampStr, nonce, providedSignature] = parts;
    const timestamp = parseInt(timestampStr, 10);

    // Check expiration
    const now = Math.floor(Date.now() / 1000);

    // SECURITY: Reject tokens with future timestamps (clock-skew tolerance: 60s)
    // Without this, a crafted far-future timestamp produces a negative diff,
    // bypassing the TTL check below.
    if (timestamp > now + 60) {
      return false;
    }

    if (now - timestamp > CSRF_TOKEN_TTL) {
      return false;
    }

    // Verify signature
    const payload = `${timestamp}.${nonce}.${userId}`;
    const expectedSignature = createHmac("sha256", getCSRFSecret())
      .update(payload)
      .digest("hex");

    // Timing-safe comparison to prevent timing attacks
    const providedBuffer = Buffer.from(providedSignature, "utf-8");
    const expectedBuffer = Buffer.from(expectedSignature, "utf-8");

    if (providedBuffer.length !== expectedBuffer.length) {
      return false;
    }

    return timingSafeEqual(providedBuffer, expectedBuffer);
  } catch {
    return false;
  }
}

/**
 * Validates CSRF token from both request header/body and cookie.
 * Uses double-submit cookie pattern for enhanced security.
 *
 * @param requestToken - Token from request header (X-CSRF-Token) or body
 * @param userId - The user's ID
 * @returns True if tokens match and are valid
 */
export async function validateCSRFDouble(
  requestToken: string,
  userId: string,
): Promise<boolean> {
  const cookieStore = await cookies();
  const cookieToken = cookieStore.get(CSRF_COOKIE_NAME)?.value;

  // Both tokens must exist
  if (!requestToken || !cookieToken) {
    return false;
  }

  // Tokens must match
  if (requestToken !== cookieToken) {
    return false;
  }

  // Token must be valid
  return validateCSRFToken(requestToken, userId);
}

// =============================================================================
// MIDDLEWARE HELPERS
// =============================================================================

/**
 * Express/Next.js-style middleware to check CSRF token.
 * For use in API routes that modify state.
 *
 * @param request - The incoming request
 * @param userId - The authenticated user's ID
 * @returns null if valid, error Response if invalid
 */
export async function checkCSRF(
  request: Request,
  userId: string,
): Promise<Response | null> {
  // Skip CSRF check for GET, HEAD, OPTIONS
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    return null;
  }

  // Get token from header or body
  const headerToken = request.headers.get("X-CSRF-Token");

  // Validate using double-submit pattern
  const isValid = await validateCSRFDouble(headerToken || "", userId);

  if (!isValid) {
    const t = await getTranslations("Common.serverErrors");
    return new Response(
      JSON.stringify({
        error: t("csrfInvalid"),
        message: t("csrfRefresh"),
      }),
      {
        status: 403,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  return null;
}

// =============================================================================
// REACT HOOK HELPERS
// =============================================================================

/**
 * Type for the CSRF context value.
 */
export interface CSRFContextValue {
  token: string | null;
  getHeaders: () => Record<string, string>;
}

/**
 * Creates headers object with CSRF token for fetch requests.
 * For use in client components.
 *
 * @param token - The CSRF token
 * @returns Headers object with X-CSRF-Token
 */
export function createCSRFHeaders(token: string): Record<string, string> {
  return {
    "X-CSRF-Token": token,
  };
}
