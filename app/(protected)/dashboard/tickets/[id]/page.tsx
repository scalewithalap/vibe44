/**
 * =============================================================================
 * [ID]
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

import { getTicketById } from "@/app/actions/support-tickets";
import { TicketDetail } from "@/components/support/dashboard/ticket-detail";
import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { isSupportTicketsEnabled } from "@/lib/config/app";

interface TicketPageProps {
  params: Promise<{
    id: string;
  }>;
}

/**
 * =============================================================================
 * TICKET DETAILS PAGE
 * =============================================================================
 *
 * The conversation view for a specific support ticket.
 *
 * ARCHITECTURE:
 * - **Dynamic Routing**: Uses `[id]` param to fetch specific ticket data.
 * - **Access Control**: Resolves user role to determine if "Internal Notes" should be visible.
 * - **Component Composition**: Wraps `TicketDetail` which handles the real-time chat UI.
 */
export default async function TicketPage({ params }: TicketPageProps) {
  if (!isSupportTicketsEnabled()) redirect("/dashboard");

  const { id } = await params;
  const result = await getTicketById(id);
  const user = await getUser();

  if (!result.success || !result.data) {
    notFound();
  }

  const { ticket, replies } = result.data;

  // Check if viewer is admin using Drizzle (respects ORM patterns)
  const profileResult = user
    ? await db
        .select({ role: profiles.role })
        .from(profiles)
        .where(eq(profiles.id, user.id))
        .limit(1)
    : [];

  const isViewerAdmin = profileResult[0]?.role === "super-admin";

  return (
    <div className="px-4 pt-3 md:px-6 md:pt-6">
      <TicketDetail
        ticket={ticket}
        replies={replies}
        isAdmin={isViewerAdmin}
        basePath="/dashboard/tickets"
      />
    </div>
  );
}
