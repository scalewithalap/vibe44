/**
 * =============================================================================
 * SUPABASE MIDDLEWARE CLIENT
 * =============================================================================
 *
 * Creates a Supabase client for use in Next.js middleware.
 * Handles session refresh on every request to keep auth tokens fresh.
 *
 * This is used by the root middleware (proxy.ts) to:
 * 1. Refresh the auth session on every request
 * 2. Protect routes that require authentication
 *
 * @see proxy.ts for the actual middleware implementation
 * =============================================================================
 */

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Use new publishable key if available, fallback to legacy anon key
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Updates the Supabase session by refreshing tokens via cookies.
 * Called on every request to ensure sessions stay fresh.
 *
 * @param request - The incoming request
 * @returns Response with updated cookies
 */
export async function updateSession(request: NextRequest) {
  // Start with a fresh response that passes through the request
  let supabaseResponse = NextResponse.next({
    request,
  });

  // Create Supabase client with cookie handling
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    supabaseKey!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(
          cookiesToSet: Array<{
            name: string;
            value: string;
            options?: Record<string, unknown>;
          }>,
        ) {
          // First, set cookies on the request (for downstream use)
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );

          // Create new response with updated request
          supabaseResponse = NextResponse.next({
            request,
          });

          // Set cookies on the response using safe method
          cookiesToSet.forEach(({ name, value, options }) => {
            // Sanitize value - ensure it's always a string
            const stringValue =
              typeof value === "string" ? value : String(value);

            // Next.js 16 ResponseCookies has issues with Date objects in options.
            // Aggressively sanitize ALL cookie options to remove ANY Date objects.
            const safeOptions: Record<string, unknown> = {};
            if (options) {
              for (const [key, val] of Object.entries(options)) {
                if (val instanceof Date) {
                  // Convert expires Date to maxAge in seconds
                  if (key === "expires") {
                    const maxAgeSeconds = Math.floor(
                      (val.getTime() - Date.now()) / 1000,
                    );
                    safeOptions.maxAge = maxAgeSeconds > 0 ? maxAgeSeconds : 0;
                  }
                  // Skip other Date fields entirely
                } else if (
                  typeof val === "string" ||
                  typeof val === "number" ||
                  typeof val === "boolean"
                ) {
                  // Only keep primitive values
                  safeOptions[key] = val;
                }
              }
            }

            supabaseResponse.cookies.set(name, stringValue, safeOptions);
          });
        },
      },
    },
  );

  // IMPORTANT: Do not use getSession() here.
  // getUser() validates the token with the Supabase Auth server.
  // getSession() just reads from local storage and can be spoofed.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { supabaseResponse, user };
}
