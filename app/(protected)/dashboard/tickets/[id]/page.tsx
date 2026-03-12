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
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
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
  const t = await getTranslations("Support.tickets.detail");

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
    <div className="flex-1 space-y-4 px-2 pt-3 pb-4 md:p-8 md:pt-6">
      <div className="flex items-center space-x-4">
        <Link
          href="/dashboard/tickets"
          className={cn(buttonVariants({ variant: "outline" }), "rounded-full")}
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h2 className="text-3xl font-bold tracking-tight">{t("title")}</h2>
      </div>
      <div className="flex h-full flex-1 flex-col space-y-4 md:space-y-8">
        <TicketDetail
          ticket={ticket}
          replies={replies}
          isAdmin={isViewerAdmin}
        />
      </div>
    </div>
  );
}
