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
import { Metadata } from "next";
import { AdminPageShell } from "@/components/super-admin/common/page-shell";
import { getTranslations } from "next-intl/server";
import { generatePageMetadata } from "@/lib/seo";
import { redirect } from "next/navigation";
import { isSupportTicketsEnabled } from "@/lib/config/app";

/**
 * Generate Metadata.
 */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SuperAdmin.tickets");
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
 * ADMIN SUPPORT TICKETS
 * =============================================================================
 *
 * The interface for managing support tickets.
 *
 * ARCHITECTURE:
 * - **Server-Side Rendering**: Fetches tickets via `force-dynamic` to ensure freshness.
 * - **Glassmorphism 2.0**: Updated cards to use `bg-white/50` and `backdrop-blur-2xl`.
 */

export default async function AdminTicketsPage({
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
  if (!isSupportTicketsEnabled()) redirect("/super-admin");

  const params = await searchParams;
  const t = await getTranslations("SuperAdmin.tickets");

  // Fetch tickets with filters. Admin sees all tickets due to RLS/Action logic.
  const result = await getTickets({
    status: params.status,
    priority: params.priority,
    category: params.category,
    search: params.search,
    archived: params.archived === "true",
  });
  const tickets = result.success && result.data ? result.data : [];

  return (
    <AdminPageShell title={t("title")} description={t("description")}>
      <TicketList tickets={tickets} basePath="/super-admin/tickets" />
    </AdminPageShell>
  );
}
