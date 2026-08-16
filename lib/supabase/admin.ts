/**
 * =============================================================================
 * SUPABASE ADMIN CLIENT
 * =============================================================================
 *
 * Creates a Supabase Admin client with service role key.
 * USE WITH CAUTION: This has full access to your database!
 *
 * Only use in server-side code for admin operations like:
 * - Deleting users from auth.users
 * - Managing user data across RLS boundaries
 * - Admin dashboard operations
 *
 * Uses the new secret key format (sb_secret_...).
 * =============================================================================
 */

import { createClient } from "@supabase/supabase-js";

let adminClient: ReturnType<typeof createClient> | null = null;

/**
 * Gets the Supabase Admin client with service role permissions.
 * This bypasses Row Level Security - use with caution!
 */
export function getSupabaseAdmin() {
  if (adminClient) {
    return adminClient;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !secretKey) {
    throw new Error(
      "[SupabaseAdmin] Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY environment variables",
    );
  }

  adminClient = createClient(supabaseUrl, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return adminClient;
}
