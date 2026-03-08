/**
 * =============================================================================
 * TICKETS
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

import { Suspense } from "react";
import { getTickets } from "@/app/actions/support-tickets";
import { TicketList } from "@/components/support/dashboard/ticket-list";
import { TicketFilters } from "@/components/support/dashboard/ticket-filters";
import { generatePageMetadata } from "@/lib/seo";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { isSupportTicketsEnabled } from "@/lib/config/app";

/**
 * Metadata.
 */
export async function generateMetadata() {
  const t = await getTranslations("Support.tickets");
  return generatePageMetadata({
    title: t("title"),
    description: t("description"),
    noIndex: true,
  });
}

// Force dynamic rendering since getTickets() uses authentication cookies
/**
 * Dynamic.
 */
export const dynamic = "force-dynamic";

/**
 * =============================================================================
 * SUPPORT TICKETS PAGE
 * =============================================================================
 *
 * Server Component that lists support tickets for the user.
 *
 * ARCHITECTURE:
 * - **Server-Side Rendering**: Fetches tickets securely on the server (`force-dynamic`).
 * - **Client-Side Filtering**: Status/priority filters applied via URL search params.
 * - **Glassmorphism 2.0**: The `TicketList` component (child) implements the visual styling.
 */
export default async function SupportTicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; priority?: string }>;
}) {
  if (!isSupportTicketsEnabled()) redirect("/dashboard");

  const result = await getTickets();
  const allTickets = result.success && result.data ? result.data : [];
  const t = await getTranslations("Support.tickets");

  // Apply server-side filtering from URL search params
  const params = await searchParams;
  const statusFilter = params.status;
  const priorityFilter = params.priority;

  const tickets = allTickets.filter((ticket) => {
    if (statusFilter && ticket.status?.toLowerCase() !== statusFilter) {
      return false;
    }
    if (priorityFilter && ticket.priority?.toLowerCase() !== priorityFilter) {
      return false;
    }
    return true;
  });

  return (
    <div className="flex-1 space-y-6 px-4 pt-4 pb-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-heading">
            {t("title")}
          </h1>
          <p className="text-muted-foreground mt-1">{t("description")}</p>
        </div>
        <Suspense fallback={null}>
          <TicketFilters />
        </Suspense>
      </div>
      <div className="hidden h-full flex-1 flex-col space-y-8 md:flex">
        <TicketList tickets={tickets} />
      </div>
    </div>
  );
}
