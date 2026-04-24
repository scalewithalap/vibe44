/**
 * =============================================================================
 * USER CONTEXT AGGREGATOR
 * =============================================================================
 *
 * Aggregates user data from Supabase to provide context for AI responses.
 * =============================================================================
 */

import { createServerClient } from "@/lib/supabase/server";
import { getDefaultTierId } from "@/lib/config/pricing";
import { log } from "@/lib/system/logger";

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

/**
 * User Context interface definition.
 */
export interface UserContext {
  userId: string;
  email: string;
  name: string | null;
  plan: string;
  createdAt: string;
  subscriptionStatus?: string;
  recentActivity?: string[];
}

// -----------------------------------------------------------------------------
// CONTEXT FETCHING
// -----------------------------------------------------------------------------

/**
 * Fetch user context from Supabase for personalized AI responses.
 */
export async function getUserContext(
  userId: string,
): Promise<UserContext | null> {
  try {
    const supabase = await createServerClient();

    // Fetch user profile
    const { data: user, error: userError } = await supabase
      .from("profiles")
      .select("id, email, full_name, subscription_tier, created_at")
      .eq("id", userId)
      .single();

    if (userError || !user) {
      log.error("[Context] Failed to fetch user:", userError);
      return null;
    }

    // Fetch subscription status if exists
    let subscriptionStatus: string | undefined;
    const { data: subscription } = await supabase
      .from("subscriptions")
      .select("status, plan_id")
      .eq("user_id", userId)
      .single();

    if (subscription) {
      subscriptionStatus = subscription.status;
    }

    return {
      userId: user.id,
      email: user.email || "",
      name: user.full_name,
      plan: user.subscription_tier || getDefaultTierId(),
      createdAt: user.created_at,
      subscriptionStatus,
    };
  } catch (error) {
    log.error("[Context] Error fetching user context:", error);
    return null;
  }
}

/**
 * Format user context into a string for the AI system prompt.
 *
 * NOTE: userId and email are intentionally excluded from the AI prompt
 * to prevent PII leakage to third-party AI providers. The AI only needs
 * the user's name, plan, and activity for personalization.
 */
export function formatContextForAI(context: UserContext): string {
  const lines: string[] = [
    `Name: ${context.name || "User"}`,
    `Plan: ${context.plan}`,
    `Account Created: ${new Date(context.createdAt).toLocaleDateString()}`,
  ];

  if (context.subscriptionStatus) {
    lines.push(`Subscription Status: ${context.subscriptionStatus}`);
  }

  if (context.recentActivity && context.recentActivity.length > 0) {
    lines.push(`Recent Activity: ${context.recentActivity.join(", ")}`);
  }

  return lines.join("\n");
}

/**
 * Convenience function to get formatted context string.
 */
export async function getFormattedUserContext(
  userId: string,
): Promise<string | null> {
  const context = await getUserContext(userId);
  if (!context) return null;
  return formatContextForAI(context);
}
