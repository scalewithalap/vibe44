/**
 * =============================================================================
 * [ID]
 * =============================================================================
 *
 * Page component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { getTicketById } from "@/app/actions/support-tickets";
import { TicketDetail } from "@/components/support/ticket-detail";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getUser } from "@/lib/auth/server";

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
  const { id } = await params;
  const result = await getTicketById(id);
  const user = await getUser();

  if (!result.success || !result.data) {
    notFound();
  }

  const { ticket, replies } = result.data;

  // Determine if current user is admin to pass to Client Component
  // In a real app, this might come from the user object directly or a session
  // Using the role from the profile attached to the user creation logic,
  // but for now we'll check the current user's role if available in the ticket response
  // OR fetch the user profile separately.
  // simpler for now: pass isAdmin check.
  // Note: getTicketById checks access control, so if we got here, we have access.

  // We need to know if the viewing user is an admin for the "Internal Note" feature

  // Need to fetch user profile to be sure about role, but getTicketById likely verified it.
  // Let's rely on getUser() metadata or similar.
  // Actually, let's re-fetch profile if we want to be 100% sure, but the Supabase user object
  // often has metadata. However, our schema uses a 'profiles' table.

  // For this implementation, I'll pass a boolean flag.
  // I will check the profile role using a direct DB call or simpler,
  // just check if the user is NOT the ticket owner, they are likely an admin (or we wouldn't see it due to RLS/logic).
  // BUT a user sees their own ticket. An admin sees all.
  // So if user.id !== ticket.user_id, they are an admin viewing it.
  // OR if they are the owner but also an admin.

  // A safer check:
  // We can just query the profile role from the server action if we update it to return 'isViewerAdmin'
  // But let's imply it for now:

  // For the sake of this component, I will create a small helper or just assume the profile role logic
  // exists in the user object or we fetch it.
  // I'll update the getTicketById to return `isViewerAdmin` or similar if needed,
  // or just fetch user role here.

  // Actually, `getUser` returns the Supabase Auth user. The role is in `profiles`.
  // Let's assume standard role management. I will check logic in `getTicketById`.

  // To keep it simple and performant, I will fetch the current user's profile role here.
  const { createClient } = await import("@/lib/auth/server");
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user?.id || "")
    .single();

  const isViewerAdmin = profile?.role === "super-admin";

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center space-x-4">
        <Link
          href="/dashboard/tickets"
          className={cn(buttonVariants({ variant: "outline" }), "rounded-full")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h2 className="text-3xl font-bold tracking-tight">Ticket Details</h2>
      </div>
      <div className="hidden h-full flex-1 flex-col space-y-8 md:flex">
        <TicketDetail
          ticket={ticket}
          replies={replies}
          isAdmin={isViewerAdmin}
        />
      </div>
    </div>
  );
}
