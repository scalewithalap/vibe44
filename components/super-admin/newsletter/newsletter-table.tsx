"use client";

import { useTranslations } from "next-intl";
import { type NewsletterSubscriberEntry } from "@/app/actions/newsletter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { deleteNewsletterSubscriber } from "@/app/actions/newsletter";
import { MoreHorizontal, Mail, Copy, Trash } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Download } from "lucide-react";
import { exportToCsv } from "@/lib/utils";

interface NewsletterTableProps {
  subscribers: NewsletterSubscriberEntry[];
}

export function NewsletterTable({ subscribers: initialSubscribers }: NewsletterTableProps) {
  const t = useTranslations("SuperAdmin.newsletter.table");
  const tCommon = useTranslations("Common");
  const [subscribers, setSubscribers] = useState(initialSubscribers);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState("");

  const filteredSubscribers = subscribers.filter((subscriber) =>
    subscriber.email.toLowerCase().includes(searchValue.toLowerCase())
  );

  const copyToClipboard = (text: string, message: string) => {
    navigator.clipboard.writeText(text);
    toast.success(message);
  };

  const copyAllEmails = () => {
    if (filteredSubscribers.length === 0) return;
    const emails = filteredSubscribers.map((s) => s.email).join(", ");
    navigator.clipboard.writeText(emails);
    toast.success(t("copiedEmails", { count: filteredSubscribers.length }));
  };

  const handleExportCSV = () => {
    if (filteredSubscribers.length === 0) {
      toast.error(tCommon("noDataToExport") || "No data to export");
      return;
    }
    const headers = ["Email", "Source", "Date"];

    const rows = filteredSubscribers.map((subscriber) => [
      subscriber.email,
      subscriber.source || "Website",
      subscriber.createdAt ? new Date(subscriber.createdAt).toISOString() : "Unknown",
    ]);

    exportToCsv(
      `newsletter-export-${new Date().toISOString().split("T")[0]}.csv`,
      headers,
      rows,
    );
    toast.success("Export successful");
  };

  const handleDelete = async (id: string) => {
    setIsDeleting(id);
    try {
      const result = await deleteNewsletterSubscriber(id);
      if (result.success) {
        setSubscribers((prev) => prev.filter((s) => s.id !== id));
        toast.success(t("deleteSuccess"));
      } else {
        toast.error(result.error || t("deleteError"));
      }
    } catch {
      toast.error(t("deleteError"));
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <Card className="border-border bg-background/50 backdrop-blur-2xl shadow-sm overflow-hidden">
      <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 space-y-0">
        <div className="relative w-full md:w-[300px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("searchPlaceholder") || "Search by email..."}
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="pl-9 bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background w-full"
          />
        </div>

        <div className="flex gap-2">
          <Button
            className="bg-background/80 hover:bg-background h-10 rounded-lg shrink-0"
            variant="outline"
            size="sm"
            onClick={copyAllEmails}
          >
            <Copy className="h-4 w-4 mr-2" />
            {t("copyAll") || "Copy All"}
          </Button>
          <Button
            className="bg-background/80 hover:bg-background h-10 rounded-lg shrink-0"
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        {filteredSubscribers.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Mail className="w-12 h-12 text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-1">
              {t("empty.title")}
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              {t("empty.description") || "No subscribers found."}
            </p>
          </div>
        ) : (
          <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/50 bg-muted/30">
              <TableHead>Email</TableHead>
              <TableHead>{t("source")}</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {subscribers.map((subscriber) => (
              <TableRow
                key={subscriber.id}
                className="hover:bg-muted/50 border-border/50 transition-colors"
                style={
                  isDeleting === subscriber.id
                    ? { opacity: 0.5, pointerEvents: "none" }
                    : {}
                }
              >
                <TableCell className="font-medium">
                  {subscriber.email}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="capitalize text-xs">
                    {subscriber.source || "Website"}
                  </Badge>
                </TableCell>
                <TableCell className="text-slate-500 text-sm">
                  {subscriber.createdAt
                    ? formatDistanceToNow(new Date(subscriber.createdAt), {
                        addSuffix: true,
                      })
                    : "Unknown"}
                </TableCell>
                <TableCell>
                  <AlertDialog>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">
                            {tCommon("actions.openMenu")}
                          </span>
                          <MoreHorizontal className="h-4 w-4 text-slate-500" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() =>
                            copyToClipboard(subscriber.email, t("emailCopied"))
                          }
                        >
                          <Copy className="mr-0.5 h-4 w-4 text-slate-400" />
                          <span>{tCommon("actions.copyEmail")}</span>
                        </DropdownMenuItem>
                        <AlertDialogTrigger asChild>
                          <DropdownMenuItem
                            variant="destructive"
                            className="cursor-pointer"
                          >
                            <Trash className="mr-0.5 h-4 w-4" />
                            <span>{tCommon("actions.delete")}</span>
                          </DropdownMenuItem>
                        </AlertDialogTrigger>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          {tCommon("actions.deleteConfirm")}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          {t("deleteConfirm")}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>
                          {tCommon("actions.cancel")}
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={(e) => {
                            e.preventDefault();
                            handleDelete(subscriber.id);
                          }}
                          className="border-red-600 text-red-600 dark:text-red-500 dark:border-red-500 hover:text-red-700 dark:hover:text-red-500 hover:bg-background dark:hover:bg-background hover:scale-105 cursor-pointer transition-all font-semibold font-heading rounded-xl"
                        >
                          {tCommon("actions.delete")}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        )}
      </CardContent>
    </Card>
  );
}
