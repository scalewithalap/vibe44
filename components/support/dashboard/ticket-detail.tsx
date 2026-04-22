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
import {
  ArrowLeft,
  MoreVertical,
  CheckCircle2,
  XCircle,
  Archive,
  ShieldAlert,
  Info,
  FileText,
  Download,
  Loader2,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { config } from "@/lib/config";
import { TicketReplyForm } from "@/components/support/dashboard/ticket-reply-form";
import Link from "next/link";
import { useTranslations, useFormatter } from "next-intl";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getAttachmentSignedUrl } from "@/app/actions/support-tickets";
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
  unarchiveTicket,
  deleteTicket,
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
    archivedAt?: Date | null | string;
    user?: {
      email: string;
      fullName: string | null;
      role: string;
      avatarUrl?: string | null;
    };
    attachments?: Array<{
      name: string;
      url: string;
      path?: string;
      size: number;
      type: string;
    }> | null;
  };
  replies: Array<{
    id: string;
    content: string;
    createdAt: Date | null | string;
    user: {
      email: string;
      fullName: string | null;
      role: string;
      avatarUrl?: string | null;
    } | null;
    attachments?: Array<{
      name: string;
      url: string;
      path?: string;
      size: number;
      type: string;
    }> | null;
  }>;
  isAdmin: boolean;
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
  const [showUnarchiveDialog, setShowUnarchiveDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [downloadingPath, setDownloadingPath] = useState<string | null>(null);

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

  const handleDownload = async (file: {
    path?: string;
    url: string;
    name: string;
  }) => {
    if (downloadingPath) return;

    // Extraction logic for legacy attachments missing the 'path' field
    let storagePath = file.path;
    if (!storagePath && file.url) {
      // Extract everything after /support-attachments/
      const match = file.url.match(/\/support-attachments\/(.+)$/);
      if (match && match[1]) {
        // Decode and strip any query parameters
        storagePath = decodeURIComponent(match[1].split("?")[0]);
      }
    }

    if (!storagePath) {
      window.open(file.url, "_blank");
      return;
    }

    setDownloadingPath(storagePath);
    try {
      const result = await getAttachmentSignedUrl(ticket.id, storagePath);
      if (result.success && result.data?.url) {
        window.open(result.data.url, "_blank");
      } else {
        toast.error(result.error || "Failed to get download link");
      }
    } catch {
      toast.error("An error occurred while fetching the download link!");
    } finally {
      setDownloadingPath(null);
    }
  };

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

  const handleUnarchive = () => {
    startTransition(async () => {
      const result = await unarchiveTicket(ticket.id);
      if (result.success) {
        toast.success(t("detail.ticketUnarchived"));
        router.refresh();
      } else {
        toast.error(result.error || t("detail.unarchiveError"));
      }
      setShowUnarchiveDialog(false);
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteTicket(ticket.id);
      if (result.success) {
        toast.success(t("detail.ticketDeleted"));
        router.push(basePath);
      } else {
        toast.error(result.error || t("detail.deleteError"));
      }
      setShowDeleteDialog(false);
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
          {/* Badge Priority and Badge Status
          <Badge variant={isClosed ? "secondary" : "default"}>
            {ticket.status
              ? t(`statusLabel.${ticketStatus}`)
              : tCommon("Status.open")}
          </Badge>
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
          */}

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
              {ticket.archivedAt ? (
                <>
                  {/* Actions for ARCHIVED tickets */}
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => setShowUnarchiveDialog(true)}
                  >
                    <Archive className="mr-1 h-4 w-4" />
                    {t("detail.unarchiveTicket")}
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive cursor-pointer"
                    onClick={() => setShowDeleteDialog(true)}
                  >
                    <XCircle className="mr-1 focus:text-destructive text-destructive h-4 w-4" />
                    {t("detail.deleteTicket")}
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  {/* Actions for ACTIVE tickets */}
                  {/* Admin: Status submenu */}
                  {isAdmin && !isClosed && (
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
                  {isAdmin && !isClosed && (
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

                  {isAdmin && !isClosed && <DropdownMenuSeparator />}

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

                  {!isClosed && <DropdownMenuSeparator />}

                  {/* Archive (both roles) */}
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive cursor-pointer"
                    onClick={() => setShowArchiveDialog(true)}
                  >
                    <Archive className="mr-1 focus:text-destructive text-destructive h-4 w-4" />
                    {t("detail.archiveTicket")}
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* ── Content Grid ───────────────────────────────────────────────── */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          {/* Original Ticket */}
          <div className="relative overflow-hidden rounded-3xl border border-primary/20 p-6 backdrop-blur-2xl bg-white/40 dark:bg-white/5 transition-all duration-500 shadow-xl shadow-primary/5">
            <div className="relative z-10 space-y-3 pb-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10 ring-1 ring-foreground ring-offset-1 ring-offset-background">
                    {ticket.user?.avatarUrl && (
                      <AvatarImage
                        src={ticket.user.avatarUrl}
                        alt={ticket.user.fullName || ""}
                      />
                    )}
                    <AvatarFallback className="bg-muted text-muted-foreground font-heading">
                      {ticket.user?.fullName?.[0] ||
                        ticket.user?.email?.[0] ||
                        "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-md font-heading font-semibold flex items-center gap-1">
                      {ticket.user?.fullName || tCommon("Labels.user")}
                      <span className="text-xs capitalize font-bold px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
                        {t("detail.customer")}
                      </span>
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground/70 font-semibold">
                        {ticket.user?.email}
                      </span>
                    </div>
                  </div>
                </div>
                <span className="text-sm text-muted-foreground">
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

              <div className="pl-14">
                <p className="text-md leading-relaxed text-foreground/90 whitespace-pre-wrap">
                  {ticket.description}
                </p>

                {/* Ticket Attachments */}
                {ticket.attachments && ticket.attachments.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-3">
                    {ticket.attachments.map((file) => (
                      <button
                        key={file.url}
                        onClick={() => handleDownload(file)}
                        disabled={!!downloadingPath}
                        className="group flex items-center gap-3 px-4 py-3 rounded-2xl bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary/10 text-primary">
                          {downloadingPath === file.path ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <FileText className="h-4 w-4" />
                          )}
                        </div>
                        <div className="flex flex-col text-left">
                          <span className="text-sm font-semibold text-foreground/80 truncate max-w-[150px]">
                            {file.name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {(file.size / 1024).toFixed(1)} KB
                          </span>
                        </div>
                        <Download className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors ml-2" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Replies */}
            {replies.map((reply) => {
              const isSupport = reply.user?.role === "super-admin";
              return (
                <div
                  key={reply.id}
                  className="space-y-6 pt-5 pb-4 border-t border-primary/20"
                >
                  <div className="relative z-10 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <Avatar
                          className={`h-10 w-10 ${
                            isSupport
                              ? "ring-1 ring-primary ring-offset-1 ring-offset-background"
                              : "ring-1 ring-foreground ring-offset-1 ring-offset-background"
                          }`}
                        >
                          {reply.user?.avatarUrl && (
                            <AvatarImage
                              src={reply.user.avatarUrl}
                              alt={reply.user.fullName || ""}
                            />
                          )}
                          <AvatarFallback
                            className={
                              isSupport
                                ? "bg-linear-to-br from-primary to-primary/80 text-primary-foreground font-heading"
                                : "bg-muted text-muted-foreground font-heading"
                            }
                          >
                            {reply.user?.fullName?.[0] ||
                              reply.user?.email?.[0] ||
                              "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-md font-heading font-semibold flex items-center gap-1">
                            {reply.user?.fullName || tCommon("Labels.user")}
                            <span
                              className={`text-xs capitalize font-bold px-2 py-0.5 rounded-md ${
                                isSupport
                                  ? "bg-primary/5 text-primary"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {isSupport
                                ? t("detail.supportAgent")
                                : t("detail.customer")}
                            </span>
                          </p>
                          <div className="flex items-center gap-2">
                            {(isSupport
                              ? config.app.supportEmail
                              : reply.user?.email) && (
                              <span className="text-sm text-muted-foreground/70 font-semibold">
                                {isSupport
                                  ? config.app.supportEmail
                                  : reply.user?.email}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className="text-sm text-muted-foreground">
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

                    <p className="text-md leading-relaxed text-foreground/90 whitespace-pre-wrap pl-14">
                      {reply.content}
                    </p>

                    {/* Reply Attachments */}
                    {reply.attachments && reply.attachments.length > 0 && (
                      <div className="ml-14 mt-4 flex flex-wrap gap-3">
                        {reply.attachments.map((file) => (
                          <button
                            key={file.url}
                            onClick={() => handleDownload(file)}
                            disabled={!!downloadingPath}
                            className="group flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {downloadingPath === file.path ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                            ) : (
                              <FileText className="h-3.5 w-3.5 text-primary" />
                            )}
                            <div className="flex flex-col text-left">
                              <span className="text-xs font-semibold text-foreground/80 truncate max-w-[120px]">
                                {file.name}
                              </span>
                            </div>
                            <Download className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors ml-1" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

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
          <Card className="relative gap-3 overflow-hidden rounded-3xl border border-primary/20 backdrop-blur-2xl bg-white/40 dark:bg-white/5 transition-all duration-500 shadow-xl shadow-primary/5">
            <CardHeader className="gap-2">
              <CardTitle className="text-base">{t("detail.title")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("category")}</span>
                <span>
                  {ticket.category
                    ? t(`categoryLabels.${ticket.category}`)
                    : t("categoryLabels.general")}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("priority")}</span>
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
              </div>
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

      <AlertDialog
        open={showUnarchiveDialog}
        onOpenChange={setShowUnarchiveDialog}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("detail.confirmUnarchiveTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("detail.confirmUnarchive")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>
              {tCommon("cancel")}
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleUnarchive} disabled={isPending}>
              {isPending ? (
                <span className="animate-spin mr-2">⏳</span>
              ) : (
                <Archive className="mr-2 h-4 w-4" />
              )}
              {t("detail.unarchiveTicket")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("detail.confirmDeleteTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("detail.confirmDelete")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>
              {tCommon("cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isPending ? (
                <span className="animate-spin mr-2">⏳</span>
              ) : (
                <XCircle className="mr-2 h-4 w-4" />
              )}
              {t("detail.deleteTicket")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
