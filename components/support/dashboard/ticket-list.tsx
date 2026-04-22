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
import { useRouter, useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useState,
  useTransition,
  Suspense,
} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MoreVertical,
  CheckCircle2,
  XCircle,
  Archive,
  ShieldAlert,
  Info,
  Download,
  Search,
  Inbox,
  X,
} from "lucide-react";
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
  unarchiveTicket,
  deleteTicket,
  updateTicket,
} from "@/app/actions/support-tickets";

// =============================================================================
// CONSTANTS
// =============================================================================

const STATUS_OPTIONS = [
  "open",
  "resolved",
  "pending",
  "closed",
  "waiting",
] as const;
const PRIORITY_OPTIONS = ["low", "normal", "high", "urgent"] as const;
const CATEGORY_OPTIONS = [
  "feature_request",
  "bug",
  "billing",
  "technical",
  "general",
] as const;

interface Ticket {
  id: string;
  subject: string;
  status: string | null;
  priority: string | null;
  category: string | null;
  createdAt: Date | string | null;
  updatedAt?: Date | string | null;
  archivedAt?: Date | string | null;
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
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const isAdminView = basePath.includes("super-admin");

  // ─── Filter Logic ──────────────────────────────────────────────────
  const currentStatus = searchParams.get("status") ?? "";
  const currentPriority = searchParams.get("priority") ?? "";
  const currentCategory = searchParams.get("category") ?? "";
  const currentSearch = searchParams.get("search") ?? "";
  const isArchived = searchParams.get("archived") === "true";

  const hasActiveFilters =
    currentStatus ||
    currentPriority ||
    currentCategory ||
    currentSearch ||
    isArchived;

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value && value !== "all") {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`?${params.toString()}`);
    },
    [router, searchParams],
  );

  const clearFilters = useCallback(() => {
    router.push("?");
  }, [router]);

  // Local state for the search input to support AJAX/debounced search
  const [searchValue, setSearchValue] = useState(currentSearch);

  // Sync local state when URL params change externally (e.g. Clear Filters)
  useEffect(() => {
    setSearchValue(currentSearch);
  }, [currentSearch]);

  // Handle debounced search update
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== currentSearch) {
        updateFilter("search", searchValue);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [searchValue, currentSearch, updateFilter]);

  // Confirmation dialogs
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [pendingTicketId, setPendingTicketId] = useState<string | null>(null);
  const [showCloseDialog, setShowCloseDialog] = useState(false);
  const [showArchiveDialog, setShowArchiveDialog] = useState(false);
  const [showUnarchiveDialog, setShowUnarchiveDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // ─── Handlers ────────────────────────────────────────────────────────
  type TicketStatus =
    | "open"
    | "in_progress"
    | "waiting"
    | "resolved"
    | "closed";
  type TicketPriority = "low" | "normal" | "high" | "urgent";

  const handleClose = () => {
    if (!selectedTicket) return;
    setPendingTicketId(selectedTicket.id);
    startTransition(async () => {
      const result = await closeTicket(selectedTicket.id);
      if (result.success) {
        toast.success(t("detail.ticketClosed"));
        router.refresh();
      } else {
        toast.error(result.error || t("detail.closeError"));
      }
      setShowCloseDialog(false);
      setSelectedTicket(null);
      setPendingTicketId(null);
    });
  };

  const handleArchive = () => {
    if (!selectedTicket) return;
    setPendingTicketId(selectedTicket.id);
    startTransition(async () => {
      const result = await archiveTicket(selectedTicket.id);
      if (result.success) {
        toast.success(t("detail.ticketArchived"));
        router.refresh();
      } else {
        toast.error(result.error || t("detail.archiveError"));
      }
      setShowArchiveDialog(false);
      setSelectedTicket(null);
      setPendingTicketId(null);
    });
  };

  const handleUnarchive = () => {
    if (!selectedTicket) return;
    setPendingTicketId(selectedTicket.id);
    startTransition(async () => {
      const result = await unarchiveTicket(selectedTicket.id);
      if (result.success) {
        toast.success(t("detail.ticketUnarchived"));
        router.refresh();
      } else {
        toast.error(result.error || t("detail.unarchiveError"));
      }
      setShowUnarchiveDialog(false);
      setSelectedTicket(null);
      setPendingTicketId(null);
    });
  };

  const handleDelete = () => {
    if (!selectedTicket) return;
    setPendingTicketId(selectedTicket.id);
    startTransition(async () => {
      const result = await deleteTicket(selectedTicket.id);
      if (result.success) {
        toast.success(t("detail.ticketDeleted"));
        router.refresh();
      } else {
        toast.error(result.error || t("detail.deleteError"));
      }
      setShowDeleteDialog(false);
      setSelectedTicket(null);
      setPendingTicketId(null);
    });
  };

  const handleStatusChange = (ticketId: string, status: TicketStatus) => {
    setPendingTicketId(ticketId);
    startTransition(async () => {
      const result = await updateTicket({ id: ticketId, status });
      if (result.success) {
        toast.success(t("detail.statusUpdated"));
        router.refresh();
      } else {
        toast.error(result.error || t("detail.updateError"));
      }
      setPendingTicketId(null);
    });
  };

  const handlePriorityChange = (ticketId: string, priority: TicketPriority) => {
    setPendingTicketId(ticketId);
    startTransition(async () => {
      const result = await updateTicket({ id: ticketId, priority });
      if (result.success) {
        toast.success(t("detail.priorityUpdated"));
        router.refresh();
      } else {
        toast.error(result.error || t("detail.updateError"));
      }
      setPendingTicketId(null);
    });
  };

  const handleExportCSV = () => {
    if (!tickets.length) return;

    const headers = [
      "ID",
      "Subject",
      "Status",
      "Priority",
      "Category",
      "Last Updated",
    ];
    const csvContent = [
      headers.join(","),
      ...tickets.map((t) =>
        [
          t.id,
          `"${t.subject.replace(/"/g, '""')}"`,
          t.status || "",
          t.priority || "",
          t.category || "",
          t.updatedAt || t.createdAt || "",
        ].join(","),
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `tickets_export_${new Date().toISOString().split("T")[0]}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(t("exportSuccess") || "CSV export started");
  };

  // ─── Status / Priority Configs ───────────────────────────────────────
  const allStatuses = ["open", "in_progress", "waiting", "resolved", "closed"];
  const allPriorities = ["low", "normal", "high", "urgent"];

  return (
    <Card className="border-border bg-background/50 backdrop-blur-2xl shadow-sm overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <Suspense fallback={null}>
          <div className="flex flex-wrap items-center gap-4 w-full">
            {/* Search Bar */}
            <div className="relative md:w-[250px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("searchPlaceholder")}
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="pl-9 bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Status filter */}
              <div className="flex flex-col gap-1.5">
                <Select
                  value={currentStatus || "all"}
                  onValueChange={(v) => updateFilter("status", v)}
                >
                  <SelectTrigger className="w-[130px] bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background">
                    <SelectValue placeholder={t("filterStatus")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      value="all"
                      className="cursor-pointer font-medium"
                    >
                      {t("filterStatus")} ({t("filterAll")})
                    </SelectItem>
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem
                        key={s}
                        value={s}
                        className="cursor-pointer font-medium"
                      >
                        {t(`statusLabel.${s}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Priority filter */}
              <div className="flex flex-col gap-1.5">
                <Select
                  value={currentPriority || "all"}
                  onValueChange={(v) => updateFilter("priority", v)}
                >
                  <SelectTrigger className="w-[130px] bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background">
                    <SelectValue placeholder={t("filterPriority")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      value="all"
                      className="cursor-pointer font-medium"
                    >
                      {t("filterPriority")} ({t("filterAll")})
                    </SelectItem>
                    {PRIORITY_OPTIONS.map((p) => (
                      <SelectItem
                        key={p}
                        value={p}
                        className="cursor-pointer font-medium"
                      >
                        {t(`priorityLabel.${p}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Category filter */}
              <div className="flex flex-col gap-1.5">
                <Select
                  value={currentCategory || "all"}
                  onValueChange={(v) => updateFilter("category", v)}
                >
                  <SelectTrigger className="w-[140px] bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background">
                    <SelectValue placeholder={t("filterCategory")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      value="all"
                      className="cursor-pointer font-medium"
                    >
                      {t("filterCategory")} ({t("filterAll")})
                    </SelectItem>
                    {CATEGORY_OPTIONS.map((c) => (
                      <SelectItem
                        key={c}
                        value={c}
                        className="cursor-pointer font-medium"
                      >
                        {t(`categoryLabels.${c}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Archived Toggle */}
              <div className="flex flex-col gap-1.5">
                <Button
                  variant="outline"
                  onClick={() =>
                    updateFilter("archived", isArchived ? "" : "true")
                  }
                  className={`h-10 bg-background/80 border  cursor-pointer focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background ${
                    isArchived
                      ? "bg-amber-500/10 text-amber-700 border-amber-700/70 dark:text-amber-500 dark:border-amber-500/70 hover:bg-amber-500/10"
                      : "bg-white/5 hover:bg-white/10 border-muted-foreground/20"
                  }`}
                >
                  {isArchived ? (
                    <>
                      <Inbox className="h-4 w-4" />
                      {t("hideArchived")}
                    </>
                  ) : (
                    <>
                      <Archive className="h-4 w-4" />
                      {t("showArchived")}
                    </>
                  )}
                </Button>
              </div>

              {/* Clear filters button */}
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  onClick={clearFilters}
                  className="h-9 px-3 text-muted-foreground hover:text-foreground cursor-pointer transition-all hover:bg-white/5 font-medium"
                >
                  <X className="h-4 w-4" />
                  {t("filterClear")}
                </Button>
              )}
            </div>
          </div>
        </Suspense>

        {isAdminView && (
          <Button
            className="bg-background/80 hover:bg-background h-10 rounded-lg"
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
          >
            <Download className="h-4 w-4" />
            {t("exportCSV")}
          </Button>
        )}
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
              <TableHead className="w-[80px] text-right">
                {t("detail.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={isAdminView ? 8 : 7}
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
                      className={
                        ticket.status?.toLowerCase() === "in_progress"
                          ? "border border-foreground/50"
                          : ""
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
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={isPending}
                          className="h-8 w-8 p-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {isPending && pendingTicketId === ticket.id ? (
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
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedTicket(ticket);
                                setShowUnarchiveDialog(true);
                              }}
                            >
                              <Archive className="mr-1 h-4 w-4" />
                              {t("detail.unarchiveTicket")}
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive cursor-pointer"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedTicket(ticket);
                                setShowDeleteDialog(true);
                              }}
                            >
                              <XCircle className="mr-1 focus:text-destructive text-destructive h-4 w-4" />
                              {t("detail.deleteTicket")}
                            </DropdownMenuItem>
                          </>
                        ) : (
                          <>
                            {/* Actions for ACTIVE tickets */}
                            {/* Admin: Status submenu */}
                            {isAdminView &&
                              ticket.status?.toLowerCase() !== "closed" &&
                              ticket.status?.toLowerCase() !== "resolved" && (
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
                                        disabled={
                                          s === ticket.status?.toLowerCase()
                                        }
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleStatusChange(
                                            ticket.id,
                                            s as TicketStatus,
                                          );
                                        }}
                                      >
                                        {s === ticket.status?.toLowerCase() && (
                                          <CheckCircle2 className="mr-1 h-4 w-4 text-green-500" />
                                        )}
                                        {t(`statusLabel.${s}`)}
                                      </DropdownMenuItem>
                                    ))}
                                  </DropdownMenuSubContent>
                                </DropdownMenuSub>
                              )}

                            {/* Admin: Priority submenu */}
                            {isAdminView &&
                              ticket.status?.toLowerCase() !== "closed" &&
                              ticket.status?.toLowerCase() !== "resolved" && (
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
                                        disabled={
                                          p === ticket.priority?.toLowerCase()
                                        }
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handlePriorityChange(
                                            ticket.id,
                                            p as TicketPriority,
                                          );
                                        }}
                                      >
                                        {p ===
                                          ticket.priority?.toLowerCase() && (
                                          <CheckCircle2 className="mr-1 h-4 w-4 text-green-500" />
                                        )}
                                        {t(`priorityLabel.${p}`)}
                                      </DropdownMenuItem>
                                    ))}
                                  </DropdownMenuSubContent>
                                </DropdownMenuSub>
                              )}

                            {/* User: Mark Resolved (only if not already resolved/closed) */}
                            {!isAdminView &&
                              ticket.status?.toLowerCase() !== "closed" &&
                              ticket.status?.toLowerCase() !== "resolved" && (
                                <DropdownMenuItem
                                  className="cursor-pointer"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStatusChange(ticket.id, "resolved");
                                  }}
                                >
                                  <CheckCircle2 className="mr-1 h-4 w-4" />
                                  {t("detail.markResolved")}
                                </DropdownMenuItem>
                              )}

                            {isAdminView &&
                              ticket.status?.toLowerCase() !== "closed" &&
                              ticket.status?.toLowerCase() !== "resolved" && (
                                <DropdownMenuSeparator />
                              )}

                            {/* Close (both roles, if not already closed) */}
                            {ticket.status?.toLowerCase() !== "closed" &&
                              ticket.status?.toLowerCase() !== "resolved" && (
                                <DropdownMenuItem
                                  className="cursor-pointer"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedTicket(ticket);
                                    setShowCloseDialog(true);
                                  }}
                                >
                                  <XCircle className="mr-1 h-4 w-4" />
                                  {t("detail.closeTicket")}
                                </DropdownMenuItem>
                              )}

                            {ticket.status?.toLowerCase() !== "closed" &&
                              ticket.status?.toLowerCase() !== "resolved" && (
                                <DropdownMenuSeparator />
                              )}

                            {/* Archive (both roles) */}
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive cursor-pointer"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedTicket(ticket);
                                setShowArchiveDialog(true);
                              }}
                            >
                              <Archive className="mr-1 focus:text-destructive text-destructive h-4 w-4" />
                              {t("detail.archiveTicket")}
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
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
                <XCircle className="h-4 w-4" />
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
                <Archive className="h-4 w-4" />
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
                <Archive className="h-4 w-4" />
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
                <XCircle className="h-4 w-4" />
              )}
              {t("detail.deleteTicket")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
