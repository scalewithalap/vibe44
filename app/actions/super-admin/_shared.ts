"use server";

/**
 * Shared admin utilities used across all admin domain files.
 * @internal — Not re-exported via the barrel.
 */

import { verifyAdmin } from "@/lib/super-admin";
import { getTranslations } from "next-intl/server";

/**
 * Thin wrapper that adapts the shared verifyAdmin (returns null)
 * to the ActionResult pattern used by admin server actions.
 */
export async function requireAdmin(): Promise<
  { success: true; userId: string } | { success: false; error: string }
> {
  const t = await getTranslations("SuperAdmin.serverActions");
  const admin = await verifyAdmin();
  if (!admin) {
    return { success: false, error: t("adminRequired") };
  }
  return { success: true, userId: admin.userId };
}
