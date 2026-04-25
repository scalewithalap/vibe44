/**
 * =============================================================================
 * AUTH CALLBACK ROUTE
 * =============================================================================
 *
 * Handles server-side auth code exchange for OAuth flows.
 * This is where providers like Google/Github redirect back to.
 *
 * Also handles Supabase error redirects (e.g., expired magic links) by
 * forwarding the specific error_code to /login for user-facing display.
 *
 * WAITLIST GATING:
 * When config.features.waitlist is enabled, this route checks if the
 * authenticated user's email has been approved on the waitlist.
 * If NOT approved, the newly-created auth user is deleted (via service_role)
 * and the user is redirected to /login?error=waitlist_not_approved.
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { config, isWaitlistEnabled } from "@/lib/config/app";
import { checkWaitlistApproval } from "@/app/actions/waitlist";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

/**
 * G E T.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = config.app.url;
  const code = searchParams.get("code");
  // Sanitize redirect target to prevent open redirect attacks.
  const rawNext = searchParams.get("next") ?? "/dashboard";
  let next = "/dashboard";
  try {
    const resolved = new URL(rawNext, origin);
    if (resolved.origin === origin) {
      next = resolved.pathname + resolved.search + resolved.hash;
    }
  } catch {
    // Malformed URL — fall back to dashboard
  }

  // ─── Handle Supabase error redirects (e.g., expired magic links) ──────
  // Supabase redirects here with ?error=access_denied&error_code=otp_expired
  // when a magic link or OTP has expired. Forward the specific code to /login.
  const errorCode = searchParams.get("error_code");
  const error = searchParams.get("error");

  if (error || errorCode) {
    const code = errorCode || error || "auth_callback_error";
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(code)}`,
    );
  }

  // ─── Exchange auth code for session ───────────────────────────────────
  if (code) {
    const supabase = await createClient();
    const { error: exchangeError } =
      await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      log.error("[auth/callback] Error exchanging code for session");
      captureError(exchangeError, "auth_callback_exchange");

      return NextResponse.redirect(
        new URL("/login?error=auth_code_error", request.url),
      );
    }

    // ─── OAuth email verification ────────────────────────────────────
    // OAuth providers (Google, GitHub, Discord, etc.) verify the user's
    // email on their end. However, Supabase may not always set
    // email_confirmed_at for OAuth signups. We mark it explicitly here
    // so the user is treated as fully verified from the start.
    try {
      const {
        data: { user: oauthUser },
      } = await supabase.auth.getUser();

      if (oauthUser) {
        const provider = oauthUser.app_metadata?.provider;
        const isOAuth = provider && provider !== "email";

        if (isOAuth && !oauthUser.email_confirmed_at) {
          const admin = createServiceRoleClient();
          await admin.auth.admin.updateUserById(oauthUser.id, {
            email_confirm: true,
          });
        }
      }
    } catch (verifyError) {
      // Non-fatal — log and continue. The user can still use the app;
      // email confirmation is a metadata concern, not a blocker.
      log.error("[auth/callback] Failed to mark OAuth email as verified");
      captureError(verifyError, "auth_callback_verify_oauth");
    }

    // ─── Waitlist gating ────────────────────────────────────────────
    // When waitlist is enabled, check if this user's email is approved.
    // If NOT approved, delete the auth user and redirect with error.
    if (isWaitlistEnabled()) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user?.email) {
        const { approved, fullName } = await checkWaitlistApproval(user.email);

        if (!approved) {
          // Delete the newly-created user via service_role client
          // (Supabase creates the auth.user BEFORE our callback runs)
          try {
            const { createClient: createAdminClient } =
              await import("@supabase/supabase-js");
            const adminClient = createAdminClient(
              process.env.NEXT_PUBLIC_SUPABASE_URL!,
              process.env.SUPABASE_SECRET_KEY!,
            );
            await adminClient.auth.admin.deleteUser(user.id);
          } catch (deleteError) {
            log.error("[auth/callback] Failed to delete unapproved user");
            captureError(deleteError, "auth_callback_delete_user");
          }

          // Sign out the current session so no stale session remains
          await supabase.auth.signOut();

          return NextResponse.redirect(
            `${origin}/signup?error=waitlist_not_approved`,
          );
        }

        // ─── Sync Name from Waitlist ────────────────────────────────────
        // If approved and the profile is missing a full name, sync it.
        // This handles cases where the user metadata was updated but the
        // profiles table wasn't (e.g. Magic Link signups).
        if (fullName) {
          try {
            await db
              .update(profiles)
              .set({ fullName, updatedAt: new Date() })
              .where(eq(profiles.id, user.id));

            // Also sync to auth.user metadata for consistency
            if (!user.user_metadata?.full_name) {
              const admin = createServiceRoleClient();
              await admin.auth.admin.updateUserById(user.id, {
                user_metadata: {
                  ...user.user_metadata,
                  full_name: fullName,
                },
              });
            }
          } catch (syncError) {
            log.error("[auth/callback] Failed to sync name from waitlist");
            captureError(syncError, "auth_callback_sync_name");
          }
        }
      }
    }

    // ─── Link guest purchases to new user ──────────────────────────────
    // When a guest purchases a digital product or lifetime plan and
    // later registers with the same email, link those orphaned purchase
    // records to their new profile and apply the highest entitled tier.
    try {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();

      if (currentUser?.email) {
        const { purchases: purchasesTable } = await import("@/lib/db/schema");
        const { isNull, and: andOp } = await import("drizzle-orm");

        // Find all guest purchases matching this email
        const guestPurchases = await db
          .select({
            id: purchasesTable.id,
            tierGranted: purchasesTable.tierGranted,
          })
          .from(purchasesTable)
          .where(
            andOp(
              eq(purchasesTable.buyerEmail, currentUser.email),
              isNull(purchasesTable.userId),
            ),
          );

        if (guestPurchases.length > 0) {
          // Link all guest purchases to this user
          await db
            .update(purchasesTable)
            .set({ userId: currentUser.id })
            .where(
              andOp(
                eq(purchasesTable.buyerEmail, currentUser.email),
                isNull(purchasesTable.userId),
              ),
            );

          // Apply the highest entitled tier from linked purchases.
          // Only consider TIER-GRANTING purchases (those without a productId).
          // Digital product purchases have tierGranted = null and must be skipped.
          const { updateProfileSubscription } =
            await import("@/lib/payments/db-sync");
          const { getTierRank } = await import("@/lib/config/pricing");

          // Find the highest-ranked tier among tier-granting guest purchases
          let highestTier = "";
          let highestRank = -1;
          for (const p of guestPurchases) {
            // Skip digital products (tierGranted is null for digital purchases)
            if (!p.tierGranted) continue;
            const rank = getTierRank(p.tierGranted);
            if (rank > highestRank) {
              highestRank = rank;
              highestTier = p.tierGranted;
            }
          }

          if (highestTier) {
            await updateProfileSubscription({
              userId: currentUser.id,
              subscriptionTier: highestTier,
              subscriptionId: "",
              customerId: "",
              subscriptionStatus: "active",
            });
          }

          log.debug(
            `[auth/callback] Linked ${guestPurchases.length} guest purchase(s) to user ${currentUser.id}`,
          );
        }
      }
    } catch (linkError) {
      // Non-fatal: guest purchase linking failure should never block login
      log.error("[auth/callback] Failed to link guest purchases");
      captureError(linkError, "auth_callback_link_purchases");
    }

    return NextResponse.redirect(`${origin}${next}`);
  }

  // Code exchange failed or no code provided.
  // If the user was heading to a page with its own error handling (e.g. /reset-password),
  // redirect there so the page's session check can show a proper error UI.
  // Otherwise, send them to login with an error indicator.
  const errorPages = ["/reset-password"];
  if (errorPages.includes(next)) {
    return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/login?error=auth_code_error`);
}
