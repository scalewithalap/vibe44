/**
 * =============================================================================
 * TICKETS
 * =============================================================================
 *
 * Page component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { getTickets } from "@/app/actions/support-tickets";
import { TicketList } from "@/components/support/ticket-list";
import { Metadata } from "next";
import { AdminPageShell } from "@/components/super-admin/page-shell";
import { getTranslations } from "next-intl/server";
import { generatePageMetadata } from "@/lib/seo";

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
export default async function AdminTicketsPage() {
  const t = await getTranslations("SuperAdmin.tickets");
  // Fetch tickets. Admin sees all tickets due to RLS/Action logic.
  const result = await getTickets();
  const tickets = result.success && result.data ? result.data : [];

  return (
    <AdminPageShell title={t("title")} description={t("description")}>
      <TicketList tickets={tickets} />
    </AdminPageShell>
  );
}
