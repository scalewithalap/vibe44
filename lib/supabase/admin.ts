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
 * Supports both new secret keys (sb_secret_...) and legacy service_role keys.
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
  // Use new secret key if available, fallback to legacy service_role key
  const secretKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !secretKey) {
    throw new Error(
      "[SupabaseAdmin] Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY/SUPABASE_SERVICE_ROLE_KEY environment variables",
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
