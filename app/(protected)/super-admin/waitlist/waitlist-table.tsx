/**
 * =============================================================================
 * WAITLIST TABLE
 * =============================================================================
 *
 * Utility module.
 *
 * =============================================================================
 */

"use client";

/**
 * =============================================================================
 * WAITLIST TABLE
 * =============================================================================
 *
 * Interactive table for admin waitlist management.
 * Supports approving, rejecting, copying emails, and removing entries.
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Copy, Trash2, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
  removeFromWaitlist,
  approveWaitlistEntry,
  rejectWaitlistEntry,
  WaitlistEntry,
} from "@/app/actions/waitlist";
import { useTranslations } from "next-intl";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

interface WaitlistTableProps {
  initialEntries: WaitlistEntry[];
}

/**
 * Waitlist Table component.
 */
export function WaitlistTable({ initialEntries }: WaitlistTableProps) {
  const t = useTranslations("SuperAdmin.waitlist.table");
  const tCommon = useTranslations("Common");
  const [entries, setEntries] = useState(initialEntries);
  const [activeTab, setActiveTab] = useState<string>("all");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const filteredEntries = entries.filter((entry) => {
    if (activeTab === "all") return true;
    return entry.status === activeTab;
  });

  const formatDate = (date: Date | null) => {
    if (!date) return "-";
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  const handleCopyEmail = async (email: string) => {
    await navigator.clipboard.writeText(email);
    toast.success(t("copySuccess"));
  };

  const handleCopyAll = async () => {
    const emails = filteredEntries.map((e) => e.email).join("\n");
    await navigator.clipboard.writeText(emails);
    toast.success(t("copyAllSuccess", { count: filteredEntries.length }));
  };

  const handleDelete = async (id: string) => {
    setLoadingId(id);
    try {
      const result = await removeFromWaitlist(id);
      if (result.success) {
        setEntries(entries.filter((e) => e.id !== id));
        toast.success(
          t("removedSuccess", { fallback: "Removed from waitlist" }),
        );
      } else {
        toast.error(result.error || t("removeError"));
      }
    } catch {
      toast.error(t("removeError"));
    } finally {
      setLoadingId(null);
    }
  };

  const handleApprove = async (id: string) => {
    setLoadingId(id);
    try {
      const result = await approveWaitlistEntry(id);
      if (result.success) {
        setEntries(
          entries.map((e) =>
            e.id === id
              ? { ...e, status: "approved", approvedAt: new Date() }
              : e,
          ),
        );
        toast.success(t("approveSuccess", { fallback: "Entry approved!" }));
      } else {
        toast.error(
          result.error || t("genericError", { fallback: "Failed to approve" }),
        );
      }
    } catch {
      toast.error(t("genericError", { fallback: "Failed to approve" }));
    } finally {
      setLoadingId(null);
    }
  };

  const handleReject = async (id: string) => {
    setLoadingId(id);
    try {
      const result = await rejectWaitlistEntry(id);
      if (result.success) {
        setEntries(
          entries.map((e) => (e.id === id ? { ...e, status: "rejected" } : e)),
        );
        toast.success(t("rejectSuccess", { fallback: "Entry rejected" }));
      } else {
        toast.error(
          result.error || t("genericError", { fallback: "Failed to reject" }),
        );
      }
    } catch {
      toast.error(t("genericError", { fallback: "Failed to reject" }));
    } finally {
      setLoadingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <Badge
            variant="default"
            className="bg-green-500/10 text-green-500 hover:bg-green-500/20 shadow-none border-transparent"
          >
            {t("statusApproved", { fallback: "Approved" })}
          </Badge>
        );
      case "rejected":
        return (
          <Badge
            variant="destructive"
            className="bg-destructive/10 text-destructive hover:bg-destructive/20 shadow-none border-transparent"
          >
            {t("statusRejected", { fallback: "Rejected" })}
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" className="shadow-none">
            {t("statusPending", { fallback: "Pending" })}
          </Badge>
        );
    }
  };

  const formatSource = (source: string | null) => {
    if (!source) return "Website";
    const sourceMap: Record<string, string> = {
      waitlist_page: "Signup Page",
      magic_link: "Magic Link",
      oauth: "OAuth Login",
    };
    return (
      sourceMap[source] ??
      source.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    );
  };

  return (
      <div className="rounded-xl border border-border bg-background/50 backdrop-blur-xl shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border-b border-border/50 bg-muted/30 gap-4">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="bg-background/50 border border-border">
              <TabsTrigger value="all">
                {t("filterAll", { fallback: "All" })}
              </TabsTrigger>
              <TabsTrigger value="pending">
                {t("filterPending", { fallback: "Pending" })}
              </TabsTrigger>
              <TabsTrigger value="approved">
                {t("filterApproved", { fallback: "Approved" })}
              </TabsTrigger>
              <TabsTrigger value="rejected">
                {t("filterRejected", { fallback: "Rejected" })}
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyAll}
            disabled={filteredEntries.length === 0}
          >
            <Copy className="h-4 w-4 mr-2" />
            {t("copyAllEmail", { fallback: "Copy Emails" })}
          </Button>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground bg-background/20">
            <p>{t("empty")}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-border/50 bg-muted/10">
                  <TableHead>{t("email")}</TableHead>
                  <TableHead>{t("name", { fallback: "Name" })}</TableHead>
                  <TableHead>{t("status", { fallback: "Status" })}</TableHead>
                  <TableHead>{t("source")}</TableHead>
                  <TableHead>{t("signedUp")}</TableHead>
                  <TableHead className="w-[120px] text-right">
                    {tCommon("Labels.actions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
            <TableBody>
              {filteredEntries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-medium text-foreground">
                    {entry.email}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {entry.fullName || "-"}
                  </TableCell>
                  <TableCell>{getStatusBadge(entry.status)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatSource(entry.source)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(entry.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {entry.status === "pending" && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-green-500 hover:text-green-600 hover:bg-green-500/10"
                            onClick={() => handleApprove(entry.id)}
                            disabled={loadingId === entry.id}
                            title={t("approve", { fallback: "Approve" })}
                          >
                            {loadingId === entry.id ? (
                              <span className="animate-spin text-muted-foreground">
                                ⏳
                              </span>
                            ) : (
                              <CheckCircle className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-orange-500 hover:text-orange-600 hover:bg-orange-500/10"
                            onClick={() => handleReject(entry.id)}
                            disabled={loadingId === entry.id}
                            title={t("reject", { fallback: "Reject" })}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </>
                      )}

                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleCopyEmail(entry.email)}
                        title={t("copy")}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleDelete(entry.id)}
                        disabled={loadingId === entry.id}
                        title={t("remove")}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
