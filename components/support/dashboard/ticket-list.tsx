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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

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
    <Card className="border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="font-heading">{t("title")}</CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </div>
        {!isAdminView && <CreateTicketDialog />}
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-white/5">
              <TableHead className="w-[100px]">{t("id")}</TableHead>
              <TableHead>{tCommon("Labels.subject")}</TableHead>
              {isAdminView && <TableHead>{tCommon("Labels.user")}</TableHead>}
              <TableHead>{tCommon("Labels.status")}</TableHead>
              <TableHead>{t("priority")}</TableHead>
              <TableHead className="text-right">{t("lastUpdated")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={isAdminView ? 6 : 5}
                  className="h-24 text-center"
                >
                  {t("empty")}
                </TableCell>
              </TableRow>
            ) : (
              tickets.map((ticket) => (
                <TableRow
                  key={ticket.id}
                  className="border-white/10 hover:bg-white/5 cursor-pointer transition-colors"
                  onClick={() => router.push(`${basePath}/${ticket.id}`)}
                >
                  <TableCell className="font-medium font-mono text-muted-foreground">
                    {ticket.id.substring(0, 8)}...
                  </TableCell>
                  <TableCell className="font-medium">
                    {ticket.subject}
                  </TableCell>
                  {isAdminView && (
                    <TableCell className="text-sm text-muted-foreground">
                      {ticket.user?.fullName || ticket.user?.email || "—"}
                    </TableCell>
                  )}
                  <TableCell>
                    <Badge
                      variant={
                        ticket.status?.toLowerCase() === "open"
                          ? "default"
                          : ticket.status?.toLowerCase() === "closed" ||
                              ticket.status?.toLowerCase() === "resolved"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {ticket.status
                        ? t(`statusLabel.${ticket.status.toLowerCase()}`)
                        : t("statusLabel.unknown")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        ticket.priority?.toLowerCase() === "high" ||
                        ticket.priority?.toLowerCase() === "urgent"
                          ? "border-red-500/50 text-red-500"
                          : ticket.priority?.toLowerCase() === "medium"
                            ? "border-amber-500/50 text-amber-500"
                            : "border-blue-500/50 text-blue-500"
                      }
                    >
                      {ticket.priority
                        ? t(`priorityLabel.${ticket.priority.toLowerCase()}`)
                        : t("priorityLabel.normal")}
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
      </CardContent>
    </Card>
  );
}
