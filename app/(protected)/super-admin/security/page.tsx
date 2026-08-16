import { getTranslations } from "next-intl/server";
import { AdminPageShell } from "@/components/super-admin/common/page-shell";
import {
  getSecurityOverview,
  getSecurityEvents,
} from "@/app/actions/super-admin/security";
import { SecurityStats } from "@/components/super-admin/security/security-stats";
import { SecurityEventsTable } from "@/components/super-admin/security/security-events-table";
import { TimeRangeFilter } from "@/components/super-admin/security/time-range-filter";

export const dynamic = "force-dynamic";

export default async function SecurityDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const t = await getTranslations("SuperAdmin.security");
  const resolvedSearchParams = await searchParams;

  // Read timeRange from search params, default to "24h"
  const rangeParam =
    typeof resolvedSearchParams?.range === "string"
      ? resolvedSearchParams.range
      : "24h";
  const validRange = ["24h", "7d", "30d"].includes(rangeParam)
    ? (rangeParam as "24h" | "7d" | "30d")
    : "24h";

  // Fetch security data in parallel from the backend server actions
  const [overviewResult, eventsResult] = await Promise.all([
    getSecurityOverview(validRange),
    getSecurityEvents({ limit: 20, timeRange: validRange }),
  ]);

  return (
    <AdminPageShell
      title={t("title")}
      description={t("description")}
      headerAction={<TimeRangeFilter />}
    >
      <div className="flex flex-col gap-6">
        {/* Pass fetched server data cleanly down to client components */}
        <SecurityStats overview={overviewResult.data} />

        <SecurityEventsTable
          events={eventsResult.data?.events ?? []}
          total={eventsResult.data?.total ?? 0}
        />
      </div>
    </AdminPageShell>
  );
}
