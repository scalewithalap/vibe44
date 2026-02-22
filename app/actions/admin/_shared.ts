"use server";

/**
 * Shared admin utilities used across all admin domain files.
 * @internal — Not re-exported via the barrel.
 */

import { verifyAdmin } from "@/lib/admin";
import { getTranslations } from "next-intl/server";

/** QStash API endpoint for message publishing. */
export const QSTASH_PUBLISH_URL = "https://qstash.upstash.io/v2/publish";

/**
 * Thin wrapper that adapts the shared verifyAdmin (returns null)
 * to the ActionResult pattern used by admin server actions.
 */
export async function requireAdmin(): Promise<
  { success: true; userId: string } | { success: false; error: string }
> {
  const t = await getTranslations("Admin.serverActions");
  const admin = await verifyAdmin();
  if (!admin) {
    return { success: false, error: t("adminRequired") };
  }
  return { success: true, userId: admin.userId };
}
