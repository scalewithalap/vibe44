/**
 * =============================================================================
 * SUPABASE BROWSER CLIENT
 * =============================================================================
 *
 * Creates a Supabase client for use in Client Components.
 * Supports both new publishable keys and legacy anon keys with fallback.
 * =============================================================================
 */

import { createBrowserClient } from "@supabase/ssr";

// Use new publishable key if available, fallback to legacy anon key
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Create Client.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    supabaseKey!,
  );
}
