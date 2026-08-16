/**
 * =============================================================================
 * SUPER-ADMIN TICKET DETAIL
 * =============================================================================
 *
 * Page component for viewing and managing a single support ticket.
 *
 * =============================================================================
 */

import { getTicketById } from "@/app/actions/support-tickets";
import { TicketDetail } from "@/components/support/dashboard/ticket-detail";
import { notFound, redirect } from "next/navigation";
import { isSupportTicketsEnabled } from "@/lib/config/app";

interface AdminTicketPageProps {
  params: Promise<{
    id: string;
  }>;
}

/**
 * =============================================================================
 * ADMIN TICKET DETAILS PAGE
 * =============================================================================
 *
 * Server Component for super-admin ticket management.
 *
 * ARCHITECTURE:
 * - **Dynamic Routing**: Uses `[id]` param to fetch specific ticket data.
 * - **Full Admin Access**: Always passes `isAdmin={true}` for full action set.
 */
export default async function AdminTicketPage({
  params,
}: AdminTicketPageProps) {
  if (!isSupportTicketsEnabled()) redirect("/super-admin");

  const { id } = await params;
  const result = await getTicketById(id);

  if (!result.success || !result.data) {
    notFound();
  }

  const { ticket, replies } = result.data;

  return (
    <div className="px-4 pt-3 md:px-6 md:pt-6">
      <TicketDetail
        ticket={ticket}
        replies={replies}
        isAdmin={true}
        basePath="/super-admin/tickets"
      />
    </div>
  );
}
