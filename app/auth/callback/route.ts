/**
 * =============================================================================
 * AUTH CALLBACK ROUTE
 * =============================================================================
 *
 * Handles server-side auth code exchange for OAuth flows.
 * This is where providers like Google/Github redirect back to.
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { isDevMode } from "@/lib/config";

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

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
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
