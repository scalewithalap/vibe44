/**
 * =============================================================================
 * TICKET LIST
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CreateTicketDialog } from "./create-ticket-dialog";
import { Card, CardHeader } from "@/components/ui/card";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Suspense } from "react";
import { TicketFilters } from "@/components/support/dashboard/ticket-filters";

interface Ticket {
  id: string;
  subject: string;
  status: string | null;
  priority: string | null;
  category: string | null;
  createdAt: Date | string | null;
  updatedAt?: Date | string | null;
  user?: { email: string; fullName: string | null };
}

interface TicketListProps {
  tickets?: Ticket[];
  /** Base path for ticket detail links. Defaults to "/dashboard/tickets". */
  basePath?: string;
}

/**
 * @component TicketList
 * @description Table view of support tickets with status and priority filtering. Displays key ticket information in a responsive layout.
 *
 * @prop {Ticket[]} [tickets] - List of tickets to display
 * @prop {string} [basePath] - Base path for detail links
 */
export function TicketList({
  tickets = [],
  basePath = "/dashboard/tickets",
}: TicketListProps) {
  const t = useTranslations("Support.tickets");
  const tCommon = useTranslations("Common");
  const router = useRouter();

  const isAdminView = basePath.includes("super-admin");

  return (
    <Card className="border-border bg-background/50 backdrop-blur-2xl shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <Suspense fallback={null}>
          <TicketFilters />
        </Suspense>
        {!isAdminView && <CreateTicketDialog />}
      </CardHeader>
      <div className="relative z-10">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/50">
              <TableHead className="w-fit">{t("id")}</TableHead>
              <TableHead>{tCommon("Labels.subject")}</TableHead>
              {isAdminView && <TableHead>{tCommon("Labels.user")}</TableHead>}
              <TableHead>{tCommon("Labels.status")}</TableHead>
              <TableHead>{t("priority")}</TableHead>
              <TableHead>{t("category")}</TableHead>
              <TableHead className="text-right">{t("lastUpdated")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={isAdminView ? 7 : 6}
                  className="h-24 text-center"
                >
                  {t("empty")}
                </TableCell>
              </TableRow>
            ) : (
              tickets.map((ticket) => (
                <TableRow
                  key={ticket.id}
                  className="hover:bg-muted/50 border-border/50 transition-colors cursor-pointer"
                  onClick={() => router.push(`${basePath}/${ticket.id}`)}
                >
                  <TableCell className="font-medium font-mono text-muted-foreground">
                    {ticket.id}
                  </TableCell>
                  <TableCell className="font-medium">
                    {ticket.subject}
                  </TableCell>
                  {isAdminView && (
                    <TableCell className="text-sm text-muted-foreground">
                      {ticket.user?.fullName || ticket.user?.email}
                    </TableCell>
                  )}
                  <TableCell>
                    <Badge
                      variant={
                        ticket.status?.toLowerCase() === "open"
                          ? "default"
                          : ticket.status?.toLowerCase() === "closed" ||
                              ticket.status?.toLowerCase() === "resolved"
                            ? "outline"
                            : "secondary"
                      }
                    >
                      {ticket.status
                        ? t(`statusLabel.${ticket.status.toLowerCase()}`)
                        : t("statusLabel.unknown")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="default"
                      className={
                        ticket.priority?.toLowerCase() === "high" ||
                        ticket.priority?.toLowerCase() === "urgent"
                          ? "border-red-600/50 bg-red-600 text-white"
                          : ticket.priority?.toLowerCase() === "normal"
                            ? "border-blue-400/50 bg-blue-400 text-black"
                            : "border-amber-400/50 bg-amber-400 text-black"
                      }
                    >
                      {ticket.priority
                        ? t(`priorityLabel.${ticket.priority.toLowerCase()}`)
                        : t("priorityLabel.normal")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className="text-foreground text-sm"
                    >
                      {ticket.category
                        ? t(`categoryLabels.${ticket.category.toLowerCase()}`)
                        : t("categoryLabels.general")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    <span suppressHydrationWarning>
                      {ticket.updatedAt
                        ? new Date(ticket.updatedAt).toLocaleDateString()
                        : ticket.createdAt
                          ? new Date(ticket.createdAt).toLocaleDateString()
                          : t("notAvailable")}
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
