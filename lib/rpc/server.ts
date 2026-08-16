/**
 * =============================================================================
 * oRPC SERVER BUILDER + MIDDLEWARE
 * =============================================================================
 *
 * Creates the base oRPC server instance (`os`) and reusable middleware.
 *
 * Middleware chain:
 *   publicProcedure  → no auth required
 *   protectedProcedure → Supabase JWT validated, user injected
 *   adminProcedure   → protectedProcedure + role === "super-admin"
 * =============================================================================
 */

import { os, ORPCError } from "@orpc/server";
import { createServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { getDefaultTierId } from "@/lib/config/pricing";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
import { eq } from "drizzle-orm";

// -----------------------------------------------------------------------------
// CONTEXT TYPES
// -----------------------------------------------------------------------------

/**
 * Base Context interface definition.
 */
export interface BaseContext {
  /** Raw request (for auth extraction) */
  request?: Request;
}

/**
 * Authenticated User interface definition.
 */
export interface AuthenticatedUser {
  id: string;
  effectiveUserId: string;
  email: string;
  role: string;
  subscriptionTier: string;
}

// -----------------------------------------------------------------------------
// BASE BUILDER
// -----------------------------------------------------------------------------

/** oRPC base server builder */
const base = os.$context<BaseContext>();

// -----------------------------------------------------------------------------
// PUBLIC PROCEDURE (no auth)
// -----------------------------------------------------------------------------

/**
 * Public Procedure.
 */
export const publicProcedure = base;

// -----------------------------------------------------------------------------
// AUTH MIDDLEWARE
// -----------------------------------------------------------------------------

import { getTranslations } from "next-intl/server";

const authMiddleware = base.middleware(async ({ next }) => {
  const t = await getTranslations("Common.serverErrors");
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new ORPCError("UNAUTHORIZED", {
      message: t("unauthorized"),
    });
  }

  // Fetch profile for role + tier
  const effectiveUserId = await getEffectiveUserId(user.id);
  const [profile] = await db
    .select({
      role: profiles.role,
      subscriptionTier: profiles.subscriptionTier,
    })
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);

  return next({
    context: {
      user: {
        id: user.id,
        effectiveUserId,
        email: user.email ?? "",
        role: profile?.role ?? "user",
        subscriptionTier: profile?.subscriptionTier ?? getDefaultTierId(),
      },
    },
  });
});

/** Procedure requiring authenticated user */
export const protectedProcedure = base.use(authMiddleware);

// -----------------------------------------------------------------------------
// SUPER-ADMIN MIDDLEWARE
// -----------------------------------------------------------------------------

const superAdminMiddleware = base.middleware(async ({ context, next }) => {
  const t = await getTranslations("Common.serverErrors");
  // Auth middleware already ran → context.user is guaranteed
  const ctx = context as { user: AuthenticatedUser };

  if (ctx.user.role !== "super-admin") {
    throw new ORPCError("FORBIDDEN", {
      message: t("adminRequired"),
    });
  }

  return next({ context });
});

/** Procedure requiring admin role */
export const superAdminProcedure = base.use(authMiddleware).use(superAdminMiddleware);
