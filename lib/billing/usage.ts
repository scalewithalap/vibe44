/**
 * =============================================================================
 * USAGE TRACKING UTILITIES
 * =============================================================================
 *
 * ACID-compliant usage tracking for usage-based billing.
 * Uses Postgres RPC functions with row-level locking to prevent race conditions.
 *
 * ARCHITECTURAL DECISION:
 * We use supabase.rpc('deduct_credits') instead of standard UPDATE queries
 * because:
 *
 * 1. **Atomicity**: The RPC function uses SELECT ... FOR UPDATE to acquire
 *    an exclusive lock on the user's row before checking and deducting.
 *    This prevents the "double-spend" vulnerability where concurrent requests
 *    could both pass the balance check before either deducts.
 *
 * 2. **Consistency**: The entire check-and-deduct operation happens in a
 *    single database transaction. Either the full operation succeeds or
 *    it rolls back completely.
 *
 * 3. **Audit Trail**: The RPC function writes to activity_logs within the
 *    same transaction, ensuring that credit deductions are always logged.
 *
 * USAGE:
 * ```ts
 * import { deductCredits, getUsageStats } from '@/lib/billing/usage';
 *
 * // Before a metered action - atomically check AND deduct
 * const result = await deductCredits(userId, 1, 'api_call');
 * if (!result.success) {
 *   return { error: result.error };
 * }
 * // Proceed with the action...
 * ```
 * =============================================================================
 */

import { config } from "@/lib/config";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { createClient } from "@supabase/supabase-js";

// =============================================================================
// TYPES
// =============================================================================

/**
 * Result of an atomic credit deduction operation.
 */
export interface DeductCreditsResult {
  success: boolean;
  error?: "USER_NOT_FOUND" | "INSUFFICIENT_CREDITS" | "RPC_ERROR";
  message?: string;
  creditsUsed?: number;
  creditsRemaining?: number;
  creditsLimit?: number;
  tier?: string;
  amountDeducted?: number;
}

/**
 * Usage statistics for a user.
 */
export interface UsageStats {
  used: number;
  limit: number;
  remaining: number;
  percentUsed: number;
  tier: string;
}

// =============================================================================
// SUPABASE CLIENT (for RPC calls)
// =============================================================================

/**
 * Get Supabase client for RPC calls.
 * Uses service role for atomic operations that bypass RLS.
 */
function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;

  if (!url || !key) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set for atomic billing operations",
    );
  }

  return createClient(url, key);
}

// =============================================================================
// CORE FUNCTIONS
// =============================================================================

/**
 * Check if usage-based billing is enabled.
 */
export function isUsageBasedBillingEnabled(): boolean {
  return config.billing.usageBased;
}

/**
 * Get credits limit for a user's tier.
 */
export function getCreditsForTier(tier: string): number {
  const tierId = tier as keyof typeof config.billing.creditsPerTier;
  return (
    config.billing.creditsPerTier[tierId] ?? config.billing.creditsPerTier.free
  );
}

/**
 * Atomically deduct credits from a user's account.
 *
 * This function uses a Postgres RPC that implements row-level locking
 * to prevent race conditions. The entire check-and-deduct operation
 * is atomic and ACID-compliant.
 *
 * **WHY RPC INSTEAD OF UPDATE?**
 * A standard `UPDATE profiles SET credits_used = credits_used + 1` is
 * vulnerable to a Time-of-Check-to-Time-of-Use (TOCTOU) attack. Between
 * checking the balance and performing the update, another request could
 * complete its own deduction. The RPC uses `SELECT ... FOR UPDATE` to
 * serialize access.
 *
 * @param userId - User ID to deduct from
 * @param amount - Number of credits to deduct (default: 1)
 * @param action - Description of the action for audit logging
 * @returns Result with success status and updated balance
 *
 * @example
 * ```ts
 * const result = await deductCredits(userId, 5, 'image_generation');
 * if (!result.success) {
 *   if (result.error === 'INSUFFICIENT_CREDITS') {
 *     return { error: 'You have run out of credits. Please upgrade.' };
 *   }
 *   return { error: 'Billing error. Please try again.' };
 * }
 * // Credits have been atomically deducted, proceed with action
 * ```
 */
export async function deductCredits(
  userId: string,
  amount: number = 1,
  action: string = "api_call",
): Promise<DeductCreditsResult> {
  // If usage-based billing is disabled, always succeed
  if (!isUsageBasedBillingEnabled()) {
    return {
      success: true,
      creditsRemaining: Infinity,
      tier: "unlimited",
      amountDeducted: 0,
    };
  }

  try {
    const supabase = getSupabaseClient();

    // Call the atomic RPC function
    const { data, error } = await supabase.rpc("deduct_credits", {
      p_user_id: userId,
      p_amount: amount,
      p_action: action,
    });

    if (error) {
      console.error("[BILLING] RPC error:", error);
      return {
        success: false,
        error: "RPC_ERROR",
        message: error.message,
      };
    }

    // Parse the JSONB response from Postgres
    const result = data as {
      success: boolean;
      error?: string;
      message?: string;
      credits_used?: number;
      credits_remaining?: number;
      credits_limit?: number;
      tier?: string;
      amount_deducted?: number;
    };

    if (!result.success) {
      return {
        success: false,
        error: result.error as DeductCreditsResult["error"],
        message: result.message,
        tier: result.tier,
      };
    }

    return {
      success: true,
      creditsUsed: result.credits_used,
      creditsRemaining: result.credits_remaining,
      creditsLimit: result.credits_limit,
      tier: result.tier,
      amountDeducted: result.amount_deducted,
    };
  } catch (err) {
    console.error("[BILLING] Unexpected error in deductCredits:", err);
    return {
      success: false,
      error: "RPC_ERROR",
      message: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

/**
 * Check if user has enough credits for an action WITHOUT deducting.
 * Use this for quota displays and pre-flight checks.
 *
 * NOTE: This is NOT atomic. For actual usage, use `deductCredits()` which
 * atomically checks AND deducts in one operation.
 *
 * @param userId - User ID to check
 * @param creditsNeeded - Number of credits this action requires
 * @returns Promise resolving to { allowed: boolean; remaining: number }
 */
export async function checkUsageLimit(
  userId: string,
  creditsNeeded: number = 1,
): Promise<{ allowed: boolean; remaining: number; tier: string }> {
  // If usage-based billing is disabled, always allow
  if (!isUsageBasedBillingEnabled()) {
    return { allowed: true, remaining: Infinity, tier: "unlimited" };
  }

  // Get user's current tier and usage
  const user = await db
    .select({
      subscriptionTier: profiles.subscriptionTier,
      creditsUsed: profiles.creditsUsed,
    })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);

  if (!user.length) {
    return { allowed: false, remaining: 0, tier: "unknown" };
  }

  const tier = user[0].subscriptionTier ?? "free";
  const creditsUsed = user[0].creditsUsed ?? 0;
  const creditsLimit = getCreditsForTier(tier);
  const remaining = creditsLimit - creditsUsed;

  return {
    allowed: remaining >= creditsNeeded,
    remaining: Math.max(0, remaining),
    tier,
  };
}

/**
 * @deprecated Use `deductCredits()` instead for atomic operations.
 *
 * This function is kept for backwards compatibility but is NOT safe
 * for production use due to race conditions.
 */
export async function recordUsage(
  userId: string,
  credits: number = 1,
  action: string = "api_call",
): Promise<void> {
  console.warn(
    "[BILLING] recordUsage() is deprecated. Use deductCredits() for atomic operations.",
  );

  const result = await deductCredits(userId, credits, action);
  if (!result.success) {
    console.error("[BILLING] recordUsage failed:", result.error);
  }
}

/**
 * Get usage statistics for a user.
 */
export async function getUsageStats(userId: string): Promise<UsageStats> {
  if (!isUsageBasedBillingEnabled()) {
    return {
      used: 0,
      limit: Infinity,
      remaining: Infinity,
      percentUsed: 0,
      tier: "unlimited",
    };
  }

  const user = await db
    .select({
      subscriptionTier: profiles.subscriptionTier,
      creditsUsed: profiles.creditsUsed,
    })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);

  if (!user.length) {
    return {
      used: 0,
      limit: 0,
      remaining: 0,
      percentUsed: 100,
      tier: "unknown",
    };
  }

  const tier = user[0].subscriptionTier ?? "free";
  const used = user[0].creditsUsed ?? 0;
  const limit = getCreditsForTier(tier);
  const remaining = Math.max(0, limit - used);
  const percentUsed = limit > 0 ? Math.round((used / limit) * 100) : 100;

  return { used, limit, remaining, percentUsed, tier };
}

/**
 * Reset usage for a user (typically called at billing period start).
 */
export async function resetUsage(userId: string): Promise<void> {
  if (!isUsageBasedBillingEnabled()) {
    return;
  }

  await db
    .update(profiles)
    .set({ creditsUsed: 0 })
    .where(eq(profiles.id, userId));
}
