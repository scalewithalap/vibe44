/**
 * =============================================================================
 * SUPABASE SERVER CLIENT
 * =============================================================================
 *
 * Creates a Supabase client for use in Server Components, Server Actions,
 * and Route Handlers. Uses @supabase/ssr with Next.js cookies() API.
 *
 * USAGE:
 * ```tsx
 * // In Server Component
 * import { createClient } from '@/lib/auth/server';
 *
 * export default async function Page() {
 *   const supabase = await createClient();
 *   const { data: { user } } = await supabase.auth.getUser();
 *   // ...
 * }
 * ```
 *
 * ```ts
 * // In Server Action
 * 'use server';
 * import { createClient } from '@/lib/auth/server';
 *
 * // Update Profile.
 * export async function updateProfile(formData: FormData) {
 *   const supabase = await createClient();
 *   // ...
 * }
 * ```
 *
 * REQUIRED ENV VARS:
 * - NEXT_PUBLIC_SUPABASE_URL
 * - NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
 * =============================================================================
 */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/**
 * Creates a Supabase client for server-side usage.
 * Handles cookie reading/writing for auth session management.
 *
 * IMPORTANT: This function is async because cookies() is async in Next.js 15+.
 *
 * @returns Supabase client instance
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    supabaseKey!,
    {
      cookies: {
        /**
         * Gets all cookies from the request.
         */
        getAll() {
          return cookieStore.getAll();
        },
        /**
         * Sets cookies on the response.
         * Note: This may fail in certain contexts (e.g., after response started).
         */
        setAll(
          cookiesToSet: Array<{
            name: string;
            value: string;
            options?: Record<string, unknown>;
          }>,
        ) {
          cookiesToSet.forEach(({ name, value, options }) => {
            // Sanitize options to remove Date objects (Next.js 16 compat)
            const safeOptions: Record<string, unknown> = {};
            if (options) {
              for (const [key, val] of Object.entries(options)) {
                if (val instanceof Date) {
                  if (key === "expires") {
                    // Convert expires Date to maxAge in seconds
                    const maxAgeSeconds = Math.floor(
                      (val.getTime() - Date.now()) / 1000,
                    );
                    safeOptions.maxAge = maxAgeSeconds > 0 ? maxAgeSeconds : 0;
                  }
                  // Skip other Date fields
                } else if (
                  typeof val === "string" ||
                  typeof val === "number" ||
                  typeof val === "boolean"
                ) {
                  safeOptions[key] = val;
                }
              }
            }
            const stringValue =
              typeof value === "string" ? value : String(value);
            cookieStore.set(name, stringValue, safeOptions);
          });
        },
      },
    },
  );
}

/**
 * Gets the currently authenticated user.
 * Returns null if not authenticated.
 *
 * @returns User object or null
 */
export async function getUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

/**
 * Gets the current session.
 * Returns null if no active session.
 *
 * @deprecated Use `getUser()` instead — `getSession()` reads from local
 * cookies only and does NOT validate the JWT against the Auth server.
 * Session data can be spoofed by a malicious client.
 *
 * @returns Session object or null
 */
export async function getSession() {
  if (process.env.NODE_ENV === "development") {
    console.warn(
      "[AUTH] getSession() is deprecated. Use getUser() instead — getSession() does not validate the JWT.",
    );
  }
  const supabase = await createClient();
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session) {
    return null;
  }

  return session;
}

/**
 * Requires authentication. Throws if not authenticated.
 * Use in Server Actions that require a logged-in user.
 *
 * @returns User object
 * @throws Error if not authenticated
 */
export async function requireUser() {
  const user = await getUser();

  if (!user) {
    throw new Error("Authentication required");
  }

  return user;
}
