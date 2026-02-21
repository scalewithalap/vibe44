/**
 * =============================================================================
 * CONTACTS TABLE
 * =============================================================================
 *
 * Utility module.
 *
 * =============================================================================
 */

"use client";

import { useState } from "react";
import {
  ContactSubmissionEntry,
  deleteContactSubmission,
} from "@/app/actions/contact";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { ContactDetailSheet } from "./contact-detail-sheet";
import { Copy, Eye, Trash2, Mail } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { useTranslations } from "next-intl";

interface ContactsTableProps {
  entries: ContactSubmissionEntry[];
}

/**
 * Contacts Table component.
 */
export function ContactsTable({ entries: initialEntries }: ContactsTableProps) {
  const t = useTranslations("SuperAdmin.contacts.table");
    const tCommon = useTranslations("Common");
  const router = useRouter();
  const [entries, setEntries] = useState(initialEntries);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const formatDate = (date: Date | null) => {
    if (!date) return "-";
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  const handleCopyEmail = (email: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(email);
    toast.success(t("emailCopied"));
  };

  const handleCopyAll = () => {
    const emails = entries.map((e) => e.email).join("\n");
    navigator.clipboard.writeText(emails);
    toast.success(t("copiedEmails", { count: entries.length }));
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(t("deleteConfirm"))) return;

    try {
      const result = await deleteContactSubmission(id);
      if (result.success) {
        setEntries((prev) => prev.filter((item) => item.id !== id));
        toast.success(t("deleteSuccess"));
        // In a real app we'd revalidate or update local state
        window.location.reload();
      } else {
        toast.error(t("deleteError"));
      }
    } catch {
      toast.error(t("deleteError"));
    }
  };

  const handleUpdateLocal = (id: string, newStatus: string) => {
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, status: newStatus } : entry,
      ),
    );
    router.refresh();
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "new":
        return "default";
      case "replied":
        return "outline";
      case "read":
        return "secondary";
      case "archived":
        return "outline";
      default:
        return "secondary";
    }
  };

  if (entries.length === 0) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-white/5 p-12 text-center animate-in fade-in-50">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
          <Mail className="h-12 w-12 text-muted-foreground mb-4" />
        </div>
        <h3 className="mt-4 text-lg font-semibold">{t("empty.title")}</h3>
        <p className="mb-4 mt-2 text-sm text-muted-foreground max-w-sm">
          {t("empty.description")}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button variant="outline" size="sm" onClick={handleCopyAll}>
          <Copy className="mr-2 h-4 w-4" />
          {t("copyAll")}
        </Button>
      </div>

      <div className="rounded-xl border border-white/20 bg-white/50 dark:bg-black/50 backdrop-blur-2xl shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-white/5">
              <TableHead className="w-[100px]">{tCommon("Labels.status")}</TableHead>
              <TableHead>{t("sender")}</TableHead>
              <TableHead>{tCommon("Labels.subject")}</TableHead>
              <TableHead>{tCommon("Labels.date")}</TableHead>
              <TableHead className="text-right">{tCommon("Labels.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.map((entry) => (
              <TableRow
                key={entry.id}
                className="cursor-pointer hover:bg-white/10 transition-colors"
                onClick={() => setSelectedId(entry.id)}
              >
                <TableCell>
                  <Badge variant={getStatusVariant(entry.status)}>
                    {entry.status.toUpperCase()}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">{entry.name}</span>
                    <span
                      className="text-xs text-muted-foreground hover:text-primary hover:underline flex items-center gap-1 cursor-copy w-fit"
                      onClick={(e) => handleCopyEmail(entry.email, e)}
                    >
                      {entry.email}
                      <Copy className="h-3 w-3 opacity-50" />
                    </span>
                  </div>
                </TableCell>
                <TableCell
                  className="max-w-[200px] truncate"
                  title={entry.subject}
                >
                  {entry.subject}
                </TableCell>
                <TableCell className="text-muted-foreground whitespace-nowrap">
                  {formatDate(
                    entry.createdAt ? new Date(entry.createdAt) : null,
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(entry.id);
                      }}
                      title={t("viewDetails")}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={(e) => handleDelete(entry.id, e)}
                      title={tCommon("delete")}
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

      <ContactDetailSheet
        contact={entries.find((e) => e.id === selectedId) || null}
        open={!!selectedId}
        onOpenChange={(open) => !open && setSelectedId(null)}
        onUpdate={handleUpdateLocal}
      />
    </>
  );
}
