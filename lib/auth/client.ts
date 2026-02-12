/**
 * =============================================================================
 * SUPABASE BROWSER CLIENT
 * =============================================================================
 *
 * Creates a Supabase client for use in Client Components (browser).
 * Uses @supabase/ssr for proper cookie handling.
 *
 * USAGE:
 * ```tsx
 * 'use client';
 * import { createClient } from '@/lib/auth/client';
 *
 * const supabase = createClient();
 * const { data: { user } } = await supabase.auth.getUser();
 * ```
 *
 * REQUIRED ENV VARS:
 * - NEXT_PUBLIC_SUPABASE_URL
 * - NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (new) or NEXT_PUBLIC_SUPABASE_ANON_KEY (legacy)
 * =============================================================================
 */

import { createBrowserClient as createBrowserClientInternal } from "@supabase/ssr";

// Use new publishable key if available, fallback to legacy anon key
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Creates a Supabase client for browser/client-side usage.
 * This client automatically handles auth token refresh via cookies.
 *
 * @returns Supabase client instance
 */
export function createBrowserClient() {
  return createBrowserClientInternal(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    supabaseKey!,
  );
}
