/**
 * Activity Logging Service
 *
 * Utility for logging user activities/audit events.
 */

import { db } from "@/lib/db";
import { activityLogs } from "@/lib/db/schema";
import { log } from "@/lib/system/logger";
import { desc, eq } from "drizzle-orm";

/**
 * Activity Action type definition.
 */
export type ActivityAction =
  | "login"
  | "logout"
  | "signup"
  | "password_change"
  | "password_reset_request"
  | "profile_update"
  | "avatar_upload"
  | "subscription_created"
  | "subscription_updated"
  | "subscription_cancelled"
  | "invoice_generated"
  | "api_key_created"
  | "api_key_updated"
  | "api_key_deleted"
  | "api_key_revoked"
  | "security_update"
  | "account_deleted"
  | "organization_created"
  | "organization_deleted"
  | "invitation_sent"
  | "onboarding_completed"
  | "onboarding_skipped"
  | "onboarding_preferences_saved"
  | "guest_checkout_initiated"
  | "product_checkout_initiated"
  | "project_created"
  | "project_updated"
  | "project_deleted"
  | "ticket_created"
  | "ticket_updated"
  | "ticket_closed"
  | "ticket_archived"
  | "ticket_unarchived"
  | "ticket_deleted_permanent"
  | "ticket_escalated"
  | "widget_chat_started"
  | "impersonation_start"
  | "impersonation_stop"
  | "affiliate_application_submitted"
  | "affiliate_payout_requested"
  | "affiliate_approved"
  | "usage_reset_triggered"
  | "email_verified";

interface LogActivityParams {
  userId: string;
  action: ActivityAction;
  description?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Log a user activity.
 */
export async function logActivity(params: LogActivityParams) {
  try {
    await db.insert(activityLogs).values({
      userId: params.userId,
      action: params.action,
      description: params.description,
      metadata: params.metadata ? JSON.stringify(params.metadata) : null,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    });
  } catch (error) {
    // Don't throw - logging should not break main flow
    log.error("[ActivityLog] Failed to log activity:", error);
  }
}

/**
 * Get user's activity logs.
 */
export async function getUserActivityLogs(userId: string, limit = 50) {
  return db
    .select({
      id: activityLogs.id,
      userId: activityLogs.userId,
      action: activityLogs.action,
      description: activityLogs.description,
      metadata: activityLogs.metadata,
      ipAddress: activityLogs.ipAddress,
      userAgent: activityLogs.userAgent,
      createdAt: activityLogs.createdAt,
    })
    .from(activityLogs)
    .where(eq(activityLogs.userId, userId))
    .orderBy(desc(activityLogs.createdAt))
    .limit(limit);
}
