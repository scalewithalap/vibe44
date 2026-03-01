/**
 * =============================================================================
 * SUPABASE SERVER CLIENT
 * =============================================================================
 *
 * Creates a Supabase client for use in Server Components and API Routes.
 * Uses cookies for session management.
 * =============================================================================
 */

import { createServerClient as createSSRClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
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
          options: Record<string, unknown>;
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
 *
 * WARNING: Only use in server-side code, never expose to client.
 *
 * NOTE: This client does NOT use cookies. It authenticates solely via
 * the service role key and is safe to call from background jobs,
 * cron handlers, and other non-request contexts.
 */
export function createServiceRoleClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) {
    throw new Error(
      "SUPABASE_SECRET_KEY is required for admin operations. " +
        "Get it from: Supabase Dashboard > Settings > API > Secret key",
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL is required. " +
        "Get it from: Supabase Dashboard > Settings > API > Project URL",
    );
  }

  return createClient(supabaseUrl, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
