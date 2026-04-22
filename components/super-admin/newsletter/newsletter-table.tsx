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

interface NewsletterTableProps {
  subscribers: NewsletterSubscriberEntry[];
}

export function NewsletterTable({ subscribers }: NewsletterTableProps) {
  const t = useTranslations("SuperAdmin.newsletter.table");
  const tCommon = useTranslations("Common");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const copyToClipboard = (text: string, message: string) => {
    navigator.clipboard.writeText(text);
    toast.success(message);
  };

  const copyAllEmails = () => {
    const emails = subscribers.map((s) => s.email).join(", ");
    navigator.clipboard.writeText(emails);
    toast.success(t("copiedEmails", { count: subscribers.length }));
  };

  const handleDelete = async (id: string) => {
    setIsDeleting(id);
    try {
      const result = await deleteNewsletterSubscriber(id);
      if (result.success) {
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

  if (subscribers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center border rounded-xl border-border bg-background/50 backdrop-blur-xl shadow-sm">
        <Mail className="w-12 h-12 text-muted-foreground/30 mb-4" />
        <h3 className="text-lg font-medium text-foreground mb-1">
          {t("empty.title")}
        </h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          {t("empty.description")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          className="h-8"
          onClick={copyAllEmails}
        >
          <Copy className="h-4 w-4 mr-0.5" />
          {t("copyAll")}
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-background/50 backdrop-blur-xl shadow-sm overflow-hidden">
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
      </div>
    </div>
  );
}
