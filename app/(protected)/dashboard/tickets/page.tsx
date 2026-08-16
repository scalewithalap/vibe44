/**
 * =============================================================================
 * TICKETS
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

import { getTickets } from "@/app/actions/support-tickets";
import { TicketList } from "@/components/support/dashboard/ticket-list";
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
  searchParams: Promise<{
    status?: string;
    priority?: string;
    category?: string;
    search?: string;
    archived?: string;
  }>;
}) {
  if (!isSupportTicketsEnabled()) redirect("/dashboard");

  const params = await searchParams;
  const result = await getTickets({
    status: params.status,
    priority: params.priority,
    category: params.category,
    search: params.search,
    archived: params.archived === "true",
  });

  const tickets = result.success && result.data ? result.data : [];
  const t = await getTranslations("Support.tickets");

  return (
    <div className="flex-1 space-y-4 px-2 pt-4 pb-4 md:space-y-6 md:px-6 md:py-6">
      <div className="flex flex-col items-start mb-2 md:mb-4">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight font-heading leading-tighter">
          {t("title")}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm md:text-base">
          {t("description")}
        </p>
      </div>
      <div className="flex h-full flex-1 flex-col space-y-4 md:space-y-8">
        <TicketList tickets={tickets} />
      </div>
    </div>
  );
}
