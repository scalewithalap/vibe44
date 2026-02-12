import { getTickets } from "@/app/actions/support-tickets";
import { TicketList } from "@/components/support/ticket-list";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Support Tickets",
  description: "View and manage your support tickets",
};

// Force dynamic rendering since getTickets() uses authentication cookies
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
 * - **Glassmorphism 2.0**: The `TicketList` component (child) implements the visual styling.
 */
export default async function SupportTicketsPage() {
  const result = await getTickets();
  const tickets = result.success && result.data ? result.data : [];

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Support</h2>
        <div className="flex items-center space-x-2">
          {/* Add optional filter actions here if needed later */}
        </div>
      </div>
      <div className="hidden h-full flex-1 flex-col space-y-8 md:flex">
        <TicketList tickets={tickets} />
      </div>
    </div>
  );
}
