/**
 * =============================================================================
 * ADMIN: WAITLIST PAGE
 * =============================================================================
 *
 * Displays all waitlist signups for admin review.
 * Uses server actions to fetch data.
 */

import { getWaitlist } from "@/app/actions/waitlist";
import { AdminPageShell } from "@/components/super-admin/common/page-shell";
import { WaitlistTable } from "@/components/super-admin/waitlist/waitlist-table";
import { getTranslations } from "next-intl/server";

/**
 * Dynamic.
 */
export const dynamic = "force-dynamic";

export default async function WaitlistPage() {
  const [result, t] = await Promise.all([
    getWaitlist(),
    getTranslations("SuperAdmin.waitlist"),
  ]);

  if (!result.success || !result.data) {
    return (
      <AdminPageShell title={t("title")} description={t("description")}>
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-destructive">
          <span>{t("fetchError")}</span>
        </div>
      </AdminPageShell>
    );
  }

  return (
    <AdminPageShell
      title={t("title")}
      description={t("descriptionWithCount", {
        count: result.data.entries.length,
      })}
    >
      <WaitlistTable initialEntries={result.data.entries} />
    </AdminPageShell>
  );
}
