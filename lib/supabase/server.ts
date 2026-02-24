/**
 * =============================================================================
 * SUPABASE SERVER CLIENT
 * =============================================================================
 *
 * Creates a Supabase client for use in Server Components and API Routes.
 * Uses cookies for session management.
 * =============================================================================
 */

import {
  createServerClient as createSSRClient,
  type CookieOptions,
} from "@supabase/ssr";
import { cookies } from "next/headers";

const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/**
 * Create Server Client.
 */
export async function createServerClient() {
  const cookieStore = await cookies();

  return createSSRClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, supabaseKey!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(
        cookiesToSet: {
          name: string;
          value: string;
          options: CookieOptions;
        }[],
      ) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // The `setAll` method was called from a Server Component.
          // This can be ignored if you have middleware refreshing sessions.
        }
      },
    },
  });
}

/**
 * Creates a Supabase client with service role key.
 * Use this for admin operations that need to bypass RLS.
 * WARNING: Only use in server-side code, never expose to client.
 */
export async function createServiceRoleClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) {
    throw new Error(
      "SUPABASE_SECRET_KEY is required for admin operations. " +
        "Get it from: Supabase Dashboard > Settings > API > Secret key",
    );
  }

  const cookieStore = await cookies();

  return createSSRClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, secretKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(
        cookiesToSet: {
          name: string;
          value: string;
          options: CookieOptions;
        }[],
      ) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Ignore
        }
      },
    },
  });
}
