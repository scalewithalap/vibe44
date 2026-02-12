/**
 * =============================================================================
 * ADMIN IMPERSONATION ENGINE
 * =============================================================================
 *
 * Cookie-based context-switching for super-admin impersonation.
 *
 * Architecture:
 * - Admin's real Supabase session stays intact (never swapped)
 * - An httpOnly cookie stores the impersonation context
 * - Server-side helpers detect the cookie and switch data-fetching context
 * - All impersonation events are audited in activity_logs
 *
 * Security constraints:
 * - Only super-admin can initiate impersonation
 * - Cannot impersonate other super-admin users
 * - Sessions auto-expire after 1 hour
 * - Full audit trail in activity_logs
 *
 * NOTE: This file does NOT use a top-level "use server" directive because it
 * exports constants (string/number). Next.js requires "use server" files to
 * only export async functions. Instead, each exported async function uses an
 * inline "use server" directive.
 *
 * @module lib/admin/impersonation
 * =============================================================================
 */

import { cookies } from "next/headers";
import { IMPERSONATION_MAX_AGE_SECONDS } from "@/lib/config";

// =============================================================================
// CONSTANTS
// =============================================================================

/** Cookie name for impersonation context */
export const IMPERSONATION_COOKIE_NAME = "impersonation-context" as const;

/** Maximum duration of an impersonation session (1 hour in milliseconds) */
export const IMPERSONATION_MAX_AGE_MS = IMPERSONATION_MAX_AGE_SECONDS * 1000;

// =============================================================================
// TYPES
// =============================================================================

/**
 * Serialized impersonation context stored in the cookie.
 */
export interface ImpersonationCookiePayload {
  /** UUID of the target user being impersonated */
  targetUserId: string;
  /** Email of the target user (for display in banner) */
  targetEmail: string;
  /** UUID of the admin who initiated impersonation */
  adminUserId: string;
  /** Email of the admin (for audit trail) */
  adminEmail: string;
  /** ISO timestamp when impersonation started */
  startedAt: string;
}

/**
 * Runtime impersonation context with computed fields.
 */
export interface ImpersonationContext {
  /** Whether impersonation is currently active */
  isImpersonating: boolean;
  /** Target user's UUID (only present when impersonating) */
  targetUserId?: string;
  /** Target user's email (only present when impersonating) */
  targetEmail?: string;
  /** Admin user's UUID (only present when impersonating) */
  adminUserId?: string;
  /** Admin user's email (only present when impersonating) */
  adminEmail?: string;
  /** ISO timestamp when impersonation started */
  startedAt?: string;
  /** Remaining time in milliseconds */
  remainingMs?: number;
}

// =============================================================================
// COOKIE OPERATIONS
// =============================================================================

/**
 * Set the impersonation cookie with secure defaults.
 *
 * @param payload - The impersonation context to store
 */
export async function setImpersonationCookie(
  payload: ImpersonationCookiePayload,
): Promise<void> {
  "use server";
  const cookieStore = await cookies();
  cookieStore.set(IMPERSONATION_COOKIE_NAME, JSON.stringify(payload), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: IMPERSONATION_MAX_AGE_SECONDS,
    path: "/",
  });
}

/**
 * Clear the impersonation cookie.
 */
export async function clearImpersonationCookie(): Promise<void> {
  "use server";
  const cookieStore = await cookies();
  cookieStore.delete(IMPERSONATION_COOKIE_NAME);
}

/**
 * Read and validate the impersonation cookie.
 * Returns null if the cookie is absent, malformed, or expired.
 */
export async function readImpersonationCookie(): Promise<ImpersonationCookiePayload | null> {
  "use server";
  const cookieStore = await cookies();
  const raw = cookieStore.get(IMPERSONATION_COOKIE_NAME)?.value;
  if (!raw) return null;

  try {
    const payload = JSON.parse(raw) as ImpersonationCookiePayload;

    // Validate required fields
    if (
      !payload.targetUserId ||
      !payload.adminUserId ||
      !payload.startedAt ||
      !payload.targetEmail ||
      !payload.adminEmail
    ) {
      await clearImpersonationCookie();
      return null;
    }

    // Check expiry
    const elapsed = Date.now() - new Date(payload.startedAt).getTime();
    if (elapsed > IMPERSONATION_MAX_AGE_MS) {
      await clearImpersonationCookie();
      return null;
    }

    return payload;
  } catch {
    // Malformed cookie — clear it
    await clearImpersonationCookie();
    return null;
  }
}

// =============================================================================
// CONTEXT HELPERS
// =============================================================================

/**
 * Get the current impersonation context.
 * Call from server components, server actions, or API routes.
 *
 * @returns ImpersonationContext object with active state and metadata
 */
export async function getImpersonationContext(): Promise<ImpersonationContext> {
  "use server";
  const payload = await readImpersonationCookie();

  if (!payload) {
    return { isImpersonating: false };
  }

  const elapsed = Date.now() - new Date(payload.startedAt).getTime();
  const remainingMs = Math.max(0, IMPERSONATION_MAX_AGE_MS - elapsed);

  return {
    isImpersonating: true,
    targetUserId: payload.targetUserId,
    targetEmail: payload.targetEmail,
    adminUserId: payload.adminUserId,
    adminEmail: payload.adminEmail,
    startedAt: payload.startedAt,
    remainingMs,
  };
}

/**
 * Get the effective user ID for data fetching.
 *
 * If impersonation is active, returns the target user's ID.
 * Otherwise, returns the authenticated user's real ID.
 *
 * @param realUserId - The authenticated user's actual UUID
 * @returns The user ID to use for data queries
 */
export async function getEffectiveUserId(realUserId: string): Promise<string> {
  "use server";
  const context = await getImpersonationContext();
  if (context.isImpersonating && context.targetUserId) {
    return context.targetUserId;
  }
  return realUserId;
}
