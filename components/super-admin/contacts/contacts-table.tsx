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

import { Copy, Eye, Trash2, Mail, Download, Search } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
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

import { useTranslations } from "next-intl";

interface ContactsTableProps {
  entries: ContactSubmissionEntry[];
}

/**
 * Contacts Table component.
 */
import { exportToCsv } from "@/lib/utils";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X } from "lucide-react";

export function ContactsTable({ entries: initialEntries }: ContactsTableProps) {
  const t = useTranslations("SuperAdmin.contacts.table");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const [entries, setEntries] = useState(initialEntries);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const formatDate = (date: Date | null) => {
    if (!date) return "-";
    return new Intl.DateTimeFormat("en-US", {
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

  const handleExportCSV = () => {
    if (entries.length === 0) {
      toast.error(tCommon("noDataToExport") || "No data to export");
      return;
    }
    const headers = ["Name", "Email", "Subject", "Message", "Status", "Date"];

    const rows = entries.map((entry) => [
      entry.name,
      entry.email,
      entry.subject,
      entry.message,
      entry.status,
      entry.createdAt ? new Date(entry.createdAt).toISOString() : "",
    ]);

    exportToCsv(
      `contacts-export-${new Date().toISOString().split("T")[0]}.csv`,
      headers,
      rows,
    );
    toast.success(t("exportSuccess"));
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);

    try {
      const result = await deleteContactSubmission(deleteId);
      if (result.success) {
        setEntries((prev) => prev.filter((item) => item.id !== deleteId));
        toast.success(t("deleteSuccess"));
        setDeleteId(null);
      } else {
        toast.error(t("deleteError"));
      }
    } catch {
      toast.error(t("deleteError"));
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "new":
        return "default";
      case "replied":
        return "destructive";
      case "read":
        return "outline";
      default:
        return "secondary";
    }
  };

  const filteredEntries = entries.filter((entry) => {
    const search = searchValue.toLowerCase();
    const matchesSearch =
      entry.name.toLowerCase().includes(search) ||
      entry.email.toLowerCase().includes(search) ||
      entry.subject.toLowerCase().includes(search) ||
      entry.message.toLowerCase().includes(search);
    
    const matchesStatus =
      statusFilter === "all" || entry.status === statusFilter;
      
    return matchesSearch && matchesStatus;
  });

  const hasActiveFilters = searchValue.length > 0 || statusFilter !== "all";

  const clearFilters = () => {
    setSearchValue("");
    setStatusFilter("all");
  };

  return (
    <>
      <Card className="border-border bg-background/50 backdrop-blur-2xl shadow-sm overflow-hidden">
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 space-y-0">
          <div className="flex flex-col md:flex-row gap-4 items-center flex-1">
            <div className="relative w-full md:w-[300px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("searchPlaceholder") || "Search contacts..."}
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="pl-9 bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background w-full"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px] h-10 bg-background/80 border-muted-foreground/20 font-medium">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="read">Read</SelectItem>
                <SelectItem value="replied">Replied</SelectItem>
              </SelectContent>
            </Select>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-muted-foreground hover:text-foreground h-10 px-3"
              >
                <X className="mr-2 h-4 w-4" />
                Clear
              </Button>
            )}
          </div>

          <Button
            className="bg-background/80 hover:bg-background h-10 rounded-lg shrink-0"
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
          >
            <Download className="h-4 w-4 mr-2" />
            {t("exportCSV") || "Export CSV"}
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {filteredEntries.length === 0 ? (
            <div className="flex min-h-[400px] flex-col items-center justify-center p-12 text-center animate-in fade-in-50">
              <Mail className="h-12 w-12 text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-semibold">{t("empty.title")}</h3>
              <p className="mb-4 mt-2 text-sm text-muted-foreground max-w-sm">
                {t("empty.description")}
              </p>
            </div>
          ) : (

        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/50 bg-muted/30">
              <TableHead className="w-[100px]">
                {tCommon("Labels.status")}
              </TableHead>
              <TableHead>{t("sender")}</TableHead>
              <TableHead>{tCommon("Labels.subject")}</TableHead>
              <TableHead>{tCommon("Labels.date")}</TableHead>
              <TableHead className="text-right">
                {tCommon("Labels.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEntries.map((entry) => (
              <TableRow
                key={entry.id}
                className="cursor-pointer hover:bg-muted/50 border-border/50 transition-colors"
                onClick={() => router.push(`/super-admin/contacts/${entry.id}`)}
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
                        router.push(`/super-admin/contacts/${entry.id}`);
                      }}
                      title={t("viewDetails")}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructiveOutline"
                      size="icon"
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteId(entry.id);
                      }}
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
      )}
      </CardContent>
    </Card>

      <AlertDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && !isDeleting && setDeleteId(null)}
      >
        <AlertDialogContent className="bg-background/80 backdrop-blur-2xl border-border/50">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("deleteConfirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteConfirmDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>
              {tCommon("cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "..." : tCommon("delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
