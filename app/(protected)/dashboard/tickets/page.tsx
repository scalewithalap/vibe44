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
import { generatePageMetadata } from "@/lib/seo";

/**
 * Metadata.
 */
export const metadata = generatePageMetadata({
  title: "Support Tickets",
  description: "View and manage your support tickets",
  noIndex: true,
});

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
 * - **Glassmorphism 2.0**: The `TicketList` component (child) implements the visual styling.
 */
export default async function SupportTicketsPage() {
  const result = await getTickets();
  const tickets = result.success && result.data ? result.data : [];

  return (
    <div className="flex-1 space-y-6 px-4 pt-4 pb-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-heading">
            Support
          </h1>
          <p className="text-muted-foreground mt-1">
            View and manage your support tickets
          </p>
        </div>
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
