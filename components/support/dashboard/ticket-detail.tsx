/**
 * =============================================================================
 * TICKET DETAIL
 * =============================================================================
 *
 * UI Component. Comprehensive view of a support ticket with action menu.
 *
 * =============================================================================
 */

"use client";

import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  MoreVertical,
  CheckCircle2,
  XCircle,
  Archive,
  ShieldAlert,
  Info,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { TicketReplyForm } from "@/components/support/dashboard/ticket-reply-form";
import Link from "next/link";
import { useTranslations, useFormatter } from "next-intl";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  closeTicket,
  archiveTicket,
  updateTicket,
} from "@/app/actions/support-tickets";

interface TicketDetailProps {
  ticket: {
    id: string;
    subject: string;
    description: string | null;
    status: string | null;
    priority: string | null;
    category: string | null;
    createdAt: Date | null | string;
    user?: {
      email: string;
      fullName: string | null;
    };
  };
  replies: Array<{
    id: string;
    content: string;
    createdAt: Date | null | string;
    user: {
      email: string;
      fullName: string | null;
    } | null;
  }>;
  isAdmin: boolean;
  /** Base path for navigation (back link, post-delete redirect). */
  basePath?: string;
}

/**
 * @component TicketDetail
 * @description Comprehensive view of a support ticket including metadata, reply history, and action menus.
 *
 * - **Dashboard users**: Can mark resolved, close, or archive their own tickets.
 * - **Super-Admin**: Can update status/priority, close, or archive any ticket.
 */
export function TicketDetail({
  ticket,
  replies,
  isAdmin,
  basePath = "/dashboard/tickets",
}: TicketDetailProps) {
  const t = useTranslations("Support.tickets");
  const tCommon = useTranslations("Common");
  const format = useFormatter();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Confirmation dialogs
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [showArchiveDialog, setShowArchiveDialog] = useState(false);

  const ticketStatus = ticket.status?.toLowerCase() ?? "open";
  const isClosed = ticketStatus === "closed" || ticketStatus === "resolved";

  // ─── Handlers ────────────────────────────────────────────────────────
  type TicketStatus =
    | "open"
    | "in_progress"
    | "waiting"
    | "resolved"
    | "closed";
  type TicketPriority = "low" | "normal" | "high" | "urgent";

  const handleClose = () => {
    startTransition(async () => {
      const result = await closeTicket(ticket.id);
      if (result.success) {
        toast.success(t("detail.ticketClosed"));
        router.refresh();
      } else {
        toast.error(result.error || t("detail.closeError"));
      }
      setShowCloseDialog(false);
    });
  };

  const handleArchive = () => {
    startTransition(async () => {
      const result = await archiveTicket(ticket.id);
      if (result.success) {
        toast.success(t("detail.ticketArchived"));
        router.push(basePath);
      } else {
        toast.error(result.error || t("detail.archiveError"));
      }
      setShowArchiveDialog(false);
    });
  };

  const handleStatusChange = (status: TicketStatus) => {
    startTransition(async () => {
      const result = await updateTicket({ id: ticket.id, status });
      if (result.success) {
        toast.success(t("detail.statusUpdated"));
        router.refresh();
      } else {
        toast.error(result.error || t("detail.updateError"));
      }
    });
  };

  const handlePriorityChange = (priority: TicketPriority) => {
    startTransition(async () => {
      const result = await updateTicket({ id: ticket.id, priority });
      if (result.success) {
        toast.success(t("detail.priorityUpdated"));
        router.refresh();
      } else {
        toast.error(result.error || t("detail.updateError"));
      }
    });
  };

  // ─── Status / Priority Configs ───────────────────────────────────────
  const allStatuses = ["open", "in_progress", "waiting", "resolved", "closed"];
  const allPriorities = ["low", "normal", "high", "urgent"];

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={basePath}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold font-heading truncate">
            {ticket.subject}
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-muted-foreground text-sm">
              {ticket.createdAt
                ? t("detail.opened", {
                    date: format.dateTime(new Date(ticket.createdAt), {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    }),
                  })
                : t("statusLabel.unknown")}
            </span>
            <span className="text-muted-foreground text-sm">•</span>
            <Badge variant="outline" className="font-mono">
              {ticket.id}
            </Badge>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Badge variant={isClosed ? "secondary" : "default"}>
            {ticket.status
              ? t(`statusLabel.${ticketStatus}`)
              : tCommon("Status.open")}
          </Badge>
          <Badge
            variant="outline"
            className={
              ticket.priority === "High" || ticket.priority === "high"
                ? "border-red-500/50 text-red-500"
                : ticket.priority === "Medium" || ticket.priority === "medium"
                  ? "border-amber-500/50 text-amber-500"
                  : ticket.priority === "urgent"
                    ? "border-red-500/50 text-red-500"
                    : "border-blue-500/50 text-blue-500"
            }
          >
            {ticket.priority
              ? t(`priorityLabel.${ticket.priority.toLowerCase()}`)
              : t("priorityLabel.normal")}
          </Badge>

          {/* ── Actions Dropdown ──────────────────────────────────────── */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                disabled={isPending}
                aria-label={t("detail.actions")}
              >
                {isPending ? (
                  <span className="h-4 w-4 animate-spin flex items-center justify-center">
                    ⏳
                  </span>
                ) : (
                  <MoreVertical className="h-4 w-4" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {/* Admin: Status submenu */}
              {isAdmin && (
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="cursor-pointer">
                    <Info className="mr-1 h-4 w-4" />
                    {t("detail.updateStatus")}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    {allStatuses.map((s) => (
                      <DropdownMenuItem
                        className="cursor-pointer"
                        key={s}
                        disabled={s === ticketStatus}
                        onClick={() => handleStatusChange(s as TicketStatus)}
                      >
                        {s === ticketStatus && (
                          <CheckCircle2 className="mr-1 h-4 w-4 text-green-500" />
                        )}
                        {t(`statusLabel.${s}`)}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              )}

              {/* Admin: Priority submenu */}
              {isAdmin && (
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="cursor-pointer">
                    <ShieldAlert className="mr-1 h-4 w-4" />
                    {t("detail.updatePriority")}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    {allPriorities.map((p) => (
                      <DropdownMenuItem
                        className="cursor-pointer"
                        key={p}
                        disabled={p === ticket.priority?.toLowerCase()}
                        onClick={() =>
                          handlePriorityChange(p as TicketPriority)
                        }
                      >
                        {p === ticket.priority?.toLowerCase() && (
                          <CheckCircle2 className="mr-1 h-4 w-4 text-green-500" />
                        )}
                        {t(`priorityLabel.${p}`)}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              )}

              {/* User: Mark Resolved (only if not already resolved/closed) */}
              {!isAdmin && !isClosed && (
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => handleStatusChange("resolved")}
                >
                  <CheckCircle2 className="mr-1 h-4 w-4" />
                  {t("detail.markResolved")}
                </DropdownMenuItem>
              )}

              {isAdmin && <DropdownMenuSeparator />}

              {/* Close (both roles, if not already closed) */}
              {!isClosed && (
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => setShowCloseDialog(true)}
                >
                  <XCircle className="mr-1 h-4 w-4" />
                  {t("detail.closeTicket")}
                </DropdownMenuItem>
              )}

              <DropdownMenuSeparator />

              {/* Archive (both roles) */}
              <DropdownMenuItem
                className="text-destructive focus:text-destructive cursor-pointer"
                onClick={() => setShowArchiveDialog(true)}
              >
                <Archive className="mr-1 focus:text-destructive text-destructive h-4 w-4" />
                {t("detail.archiveTicket")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* ── Content Grid ───────────────────────────────────────────────── */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          {/* Original Ticket */}
          <Card className="border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm">
            <CardHeader className="pb-4 gap-0">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>
                      {ticket.user?.fullName?.[0] ||
                        ticket.user?.email?.[0] ||
                        "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">
                      {ticket.user?.fullName || tCommon("Labels.user")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {ticket.user?.email}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">
                  {ticket.createdAt
                    ? format.dateTime(new Date(ticket.createdAt), {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "numeric",
                      })
                    : ""}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {ticket.description}
              </p>
            </CardContent>
          </Card>

          {/* Replies */}
          {replies.map((reply) => {
            const isSupport = reply.user?.email !== ticket.user?.email;

            return (
              <Card
                key={reply.id}
                className={
                  isSupport
                    ? "border-indigo-500/20 bg-indigo-500/5"
                    : "border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm"
                }
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar
                        className={
                          isSupport ? "border-2 border-indigo-500" : ""
                        }
                      >
                        <AvatarFallback
                          className={
                            isSupport ? "bg-indigo-600 text-white" : ""
                          }
                        >
                          {reply.user?.fullName?.[0] ||
                            reply.user?.email?.[0] ||
                            "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">
                          {reply.user?.fullName || tCommon("Labels.user")}
                        </p>
                        <p
                          className={
                            isSupport
                              ? "text-xs text-indigo-400"
                              : "text-xs text-muted-foreground"
                          }
                        >
                          {isSupport
                            ? t("detail.supportAgent")
                            : t("detail.customer")}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {reply.createdAt
                        ? format.dateTime(new Date(reply.createdAt), {
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "numeric",
                          })
                        : ""}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {reply.content}
                  </p>
                </CardContent>
              </Card>
            );
          })}

          {/* Reply form — hide if ticket is closed/resolved */}
          {!isClosed && <TicketReplyForm ticketId={ticket.id} />}
          {isClosed && (
            <div className="text-center py-6 text-muted-foreground text-sm border border-dashed border-white/20 rounded-lg">
              {t("detail.ticketClosedMessage")}
            </div>
          )}
        </div>

        {/* ── Sidebar ──────────────────────────────────────────────────── */}
        <div className="space-y-6">
          <Card className="border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm">
            <CardHeader className="gap-0">
              <CardTitle className="text-base">{t("detail.title")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Separator className="bg-white/10" />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("priority")}</span>
                <span
                  className={
                    ticket.priority?.toLowerCase() === "high" ||
                    ticket.priority?.toLowerCase() === "urgent"
                      ? "text-red-500 font-medium"
                      : "text-foreground font-medium"
                  }
                >
                  {ticket.priority
                    ? t(`priorityLabel.${ticket.priority.toLowerCase()}`)
                    : t("priorityLabel.normal")}
                </span>
              </div>
              <Separator className="bg-white/10" />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {tCommon("select")}
                </span>
                <span>
                  {ticket.category
                    ? t(`categoryLabels.${ticket.category}`)
                    : t("categoryLabels.general")}
                </span>
              </div>
              <Separator className="bg-white/10" />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {tCommon("Labels.status")}
                </span>
                <Badge
                  variant={isClosed ? "secondary" : "default"}
                  className="text-xs"
                >
                  {ticket.status
                    ? t(`statusLabel.${ticketStatus}`)
                    : t("statusLabel.open")}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── Confirmation Dialogs ─────────────────────────────────────── */}
      <AlertDialog open={showCloseDialog} onOpenChange={setShowCloseDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("detail.confirmCloseTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("detail.confirmClose")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>
              {tCommon("cancel")}
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleClose} disabled={isPending}>
              {isPending ? (
                <span className="animate-spin mr-2">⏳</span>
              ) : (
                <XCircle className="mr-2 h-4 w-4" />
              )}
              {t("detail.closeTicket")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showArchiveDialog} onOpenChange={setShowArchiveDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("detail.confirmArchiveTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("detail.confirmArchive")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>
              {tCommon("cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleArchive}
              disabled={isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isPending ? (
                <span className="animate-spin mr-2">⏳</span>
              ) : (
                <Archive className="mr-2 h-4 w-4" />
              )}
              {t("detail.archiveTicket")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
