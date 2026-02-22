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
 * Supports copying emails and removing entries.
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
import { Copy, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { removeFromWaitlist, WaitlistEntry } from "@/app/actions/waitlist";
import { useTranslations } from "next-intl";

interface WaitlistTableProps {
  initialEntries: WaitlistEntry[];
}

/**
 * Waitlist Table component.
 */
export function WaitlistTable({ initialEntries }: WaitlistTableProps) {
  const t = useTranslations("SuperAdmin.waitlist.table");
  const tCommon = useTranslations("Common.Labels");
  const [entries, setEntries] = useState(initialEntries);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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
    const emails = entries.map((e) => e.email).join("\n");
    await navigator.clipboard.writeText(emails);
    toast.success(t("copyAllSuccess", { count: entries.length }));
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const result = await removeFromWaitlist(id);
      if (result.success) {
        setEntries(entries.filter((e) => e.id !== id));
        toast.success(t("removedSuccess"));
      } else {
        toast.error(result.error || t("removeError"));
      }
    } catch {
      toast.error(t("removeError"));
    } finally {
      setDeletingId(null);
    }
  };

  if (entries.length === 0) {
    return (
      <div className="p-12 text-center text-muted-foreground">
        <p>{t("empty")}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-end p-4 border-b border-white/10">
        <Button variant="outline" size="sm" onClick={handleCopyAll}>
          <Copy className="h-4 w-4 mr-2" />
          {t("copyAll")}
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("email")}</TableHead>
            <TableHead>{t("source")}</TableHead>
            <TableHead>{t("signedUp")}</TableHead>
            <TableHead className="w-[100px]">
              {tCommon("Labels.actions")}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={entry.id}>
              <TableCell className="font-medium">{entry.email}</TableCell>
              <TableCell className="text-muted-foreground">
                {entry.source || "website"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(entry.createdAt)}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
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
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => handleDelete(entry.id)}
                    disabled={deletingId === entry.id}
                    title={t("remove")}
                  >
                    {deletingId === entry.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
