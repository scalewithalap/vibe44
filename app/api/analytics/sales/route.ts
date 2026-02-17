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

import { NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { invoices, profiles } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

/**
 * Handles GET requests for analytics sales.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user profile to check if admin
    const profile = await db
      .select()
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
      date: formatRelativeTime(inv.createdAt),
      avatarUrl: inv.userAvatar,
    }));

    return NextResponse.json({ sales });
  } catch (error) {
    console.error("[Analytics Sales] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch sales" },
      { status: 500 },
    );
  }
}

function formatRelativeTime(date: Date | null): string {
  if (!date) return "Unknown";

  const now = new Date();
  const diff = now.getTime() - new Date(date).getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
  return new Date(date).toLocaleDateString();
}
