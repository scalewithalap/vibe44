/**
 * =============================================================================
 * SUPABASE BROWSER CLIENT
 * =============================================================================
 *
 * Creates a Supabase client for use in Client Components.
 * =============================================================================
 */

import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/**
 * Create Client.
 */
export function createClient() {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "[SupabaseBrowser] Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY environment variables",
    );
  }

  return createBrowserClient(supabaseUrl, supabaseKey);
}
