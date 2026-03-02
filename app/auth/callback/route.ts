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
import { isDevMode } from "@/lib/config";
import { isWaitlistEnabled } from "@/lib/config/app";
import { checkWaitlistApproval } from "@/app/actions/waitlist";

/**
 * G E T.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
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

    if (!exchangeError) {
      // ─── Waitlist gating ────────────────────────────────────────────
      // When waitlist is enabled, check if this user's email is approved.
      // If NOT approved, delete the auth user and redirect with error.
      if (isWaitlistEnabled()) {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user?.email) {
          const { approved } = await checkWaitlistApproval(user.email);

          if (!approved) {
            // Delete the newly-created user via service_role client
            // (Supabase creates the auth.user BEFORE our callback runs)
            try {
              const { createClient: createAdminClient } =
                await import("@supabase/supabase-js");
              const adminClient = createAdminClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                process.env.SUPABASE_SERVICE_ROLE_KEY!,
              );
              await adminClient.auth.admin.deleteUser(user.id);
            } catch (deleteError) {
              console.error(
                "[auth/callback] Failed to delete unapproved user:",
                deleteError,
              );
            }

            // Sign out the current session so no stale session remains
            await supabase.auth.signOut();

            return NextResponse.redirect(
              `${origin}/signup?error=waitlist_not_approved`,
            );
          }
        }
      }

      const forwardedHost = request.headers.get("x-forwarded-host");
      const isLocalEnv = isDevMode();

      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`);
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      } else {
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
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
