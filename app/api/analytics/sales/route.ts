/**
 * =============================================================================
 * ANALYTICS: RECENT SALES/TRANSACTIONS API
 * =============================================================================
 *
 * Returns recent invoices/transactions for the dashboard sales list.
 * Joins with profiles to get user info.
 *
 * @returns {SaleItem[]} Array of recent sales with user details
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { invoices, profiles } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

/**
 * Handles GET requests for analytics sales.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(request: NextRequest) {
  const t = await getTranslations("Common.serverErrors");
  const tTime = await getTranslations("Common.Time");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    // Get user profile to check if admin
    const profile = await db
      .select({ role: profiles.role })
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    const isAdmin = profile[0]?.role === "super-admin";

    // Fetch recent invoices (admin sees all, user sees own)
    const recentInvoices = await db
      .select({
        id: invoices.id,
        amount: invoices.amount,
        currency: invoices.currency,
        status: invoices.status,
        description: invoices.description,
        createdAt: invoices.createdAt,
        userEmail: profiles.email,
        userName: profiles.fullName,
        userAvatar: profiles.avatarUrl,
      })
      .from(invoices)
      .leftJoin(profiles, eq(invoices.userId, profiles.id))
      .where(isAdmin ? undefined : eq(invoices.userId, user.id))
      .orderBy(desc(invoices.createdAt))
      .limit(10);

    const sales = recentInvoices.map((inv) => ({
      name: inv.userName || inv.userEmail?.split("@")[0] || "Unknown",
      email: inv.userEmail || "",
      product: inv.description || "Subscription",
      amount: `${inv.amount && inv.amount > 0 ? "+" : ""}$${Math.abs(inv.amount || 0).toFixed(2)}`,
      status:
        inv.status === "paid"
          ? "Success"
          : inv.status === "pending"
            ? "Processing"
            : "Failed",
      date: formatRelativeTime(inv.createdAt, tTime),
      avatarUrl: inv.userAvatar,
    }));

    return NextResponse.json({ sales });
  } catch (error) {
    log.error("[Analytics Sales] Error:", error);
    captureError(error, "analytics_sales_fetch_failed");
    return NextResponse.json({ error: t("fetchFailed") }, { status: 500 });
  }
}

function formatRelativeTime(
  date: Date | null,
  t: (key: string, values?: { count: number }) => string,
): string {
  if (!date) return t("unknown");

  const now = new Date();
  const diff = now.getTime() - new Date(date).getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return t("justNow");
  if (minutes < 60) return t("minutesAgo", { count: minutes });
  if (hours < 24) return t("hoursAgo", { count: hours });
  if (days < 7) return t("daysAgo", { count: days });
  return new Date(date).toLocaleDateString();
}
