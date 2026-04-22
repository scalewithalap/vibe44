/**
 * =============================================================================
 * CONTACT DETAIL VIEW
 * =============================================================================
 *
 * This component provides a comprehensive view of a contact form submission,
 * following the "Glassmorphism 2.0" design system and the layout of the
 * support ticket detail view.
 *
 * @module app/(protected)/super-admin/contacts/contact-detail-view
 * =============================================================================
 */

"use client";

import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  contactUpdateStatusSchema,
  UpdateContactStatusInput,
} from "@/lib/validations";
import {
  updateContactSubmission,
  deleteContactSubmission,
} from "@/app/actions/contact";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { m } from "motion/react";
import {
  User,
  CheckCircle2,
  Reply,
  Copy,
  ArrowLeft,
  MoreVertical,
  Trash2,
  ExternalLink,
  Info,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations, useFormatter } from "next-intl";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ContactDetailViewProps {
  contact: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    subject: string;
    message: string;
    status: string;
    createdAt: Date | null;
    adminNotes?: string | null;
    browser?: string | null;
    os?: string | null;
    user?: {
      fullName: string | null;
      avatarUrl: string | null;
    } | null;
  };
}

export function ContactDetailView({ contact }: ContactDetailViewProps) {
  const router = useRouter();
  const t = useTranslations("SuperAdmin.contacts");
  const tCommon = useTranslations("Common");
  const format = useFormatter();
  const [isPending, startTransition] = useTransition();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const form = useForm<UpdateContactStatusInput>({
    resolver: zodResolver(contactUpdateStatusSchema),
    defaultValues: {
      id: contact.id,
      status: contact.status as UpdateContactStatusInput["status"],
      adminNotes: contact.adminNotes || "",
    },
  });

  const status = useWatch({
    control: form.control,
    name: "status",
  });

  async function onSubmit(data: UpdateContactStatusInput) {
    startTransition(async () => {
      try {
        const result = await updateContactSubmission(data);
        if (result.success) {
          toast.success(tCommon("success"));
          router.refresh();
        } else {
          toast.error(t("sheet.updateError"));
        }
      } catch {
        toast.error(t("sheet.updateError"));
      }
    });
  }

  async function handleStatusUpdate(
    newStatus: UpdateContactStatusInput["status"],
  ) {
    startTransition(async () => {
      try {
        const result = await updateContactSubmission({
          id: contact.id,
          status: newStatus,
          adminNotes: form.getValues("adminNotes"),
        });
        if (result.success) {
          form.setValue("status", newStatus);
          toast.success(tCommon("success"));
          router.refresh();
        } else {
          toast.error(t("sheet.updateError"));
        }
      } catch {
        toast.error(t("sheet.updateError"));
      }
    });
  }

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteContactSubmission(contact.id);
      if (result.success) {
        toast.success(t("table.deleteSuccess"));
        router.push("/super-admin/contacts");
      } else {
        toast.error(result.error || tCommon("serverErrors.generic"));
      }
      setShowDeleteDialog(false);
    });
  };

  const handleCopyContent = () => {
    navigator.clipboard.writeText(contact.message);
    toast.success(t("sheet.copyContentSuccess"));
  };

  const handleReply = () => {
    window.location.href = `mailto:${contact.email}?subject=Re: ${contact.subject}`;
  };

  const statusColors: Record<string, string> = {
    new: "bg-primary text-primary-foreground",
    read: "bg-muted text-muted-foreground border-muted-foreground/20",
    replied:
      "bg-green-500/5 text-green-600 dark:text-green-500 border-green-500/20",
  };

  const allStatuses = ["new", "read", "replied"] as const;

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/super-admin/contacts">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold font-heading truncate">
            {contact.subject}
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-muted-foreground text-sm">
              {contact.createdAt
                ? t("detail.opened", {
                    date: format.dateTime(new Date(contact.createdAt), {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    }),
                  })
                : "-"}
            </span>
            <span className="text-muted-foreground text-sm">•</span>
            <Badge variant="outline" className="font-mono text-[10px]">
              {contact.id}
            </Badge>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" disabled={isPending}>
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
              <DropdownMenuItem
                onClick={handleReply}
                className="cursor-pointer"
              >
                <Reply className="mr-2 h-4 w-4" />
                {t("sheet.replyToSender")}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleCopyContent}
                className="cursor-pointer"
              >
                <Copy className="mr-2 h-4 w-4" />
                {tCommon("copy")}
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuSub>
                <DropdownMenuSubTrigger className="cursor-pointer">
                  <Info className="mr-1 h-4 w-4 text-muted-foreground" />
                  <span>{t("detail.updateStatus")}</span>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {allStatuses.map((s) => (
                    <DropdownMenuItem
                      key={s}
                      className="cursor-pointer flex items-center"
                      disabled={s === status || isPending}
                      onClick={() => handleStatusUpdate(s)}
                    >
                      {s === status && (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      )}
                      <span>{t(`sheet.statuses.${s}`)}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="text-destructive focus:text-destructive cursor-pointer"
                onClick={() => setShowDeleteDialog(true)}
              >
                <Trash2 className="mr-2 h-4 w-4 text-destructive" />
                {tCommon("delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* ── Content Grid ───────────────────────────────────────────────── */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          {/* Main Submission Card */}
          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="relative overflow-hidden rounded-3xl border border-primary/20 p-6 backdrop-blur-2xl bg-white/40 dark:bg-white/5 transition-all duration-500 shadow-xl shadow-primary/5"
          >
            <div className="relative z-10 space-y-3 pb-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10 ring-1 ring-foreground ring-offset-1 ring-offset-background">
                    {contact.user?.avatarUrl && (
                      <AvatarImage
                        src={contact.user.avatarUrl}
                        alt={contact.user.fullName || contact.name}
                      />
                    )}
                    <AvatarFallback className="bg-muted text-muted-foreground font-heading">
                      {contact.user?.fullName?.[0] ||
                        contact.name[0]?.toUpperCase() ||
                        "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-md font-heading font-semibold flex items-center gap-2">
                      {contact.name}
                      <Badge
                        variant="outline"
                        className="text-[10px] uppercase tracking-widest font-bold px-2 py-0.5"
                      >
                        {t("sheet.sender")}
                      </Badge>
                      {contact.user && (
                        <Badge
                          variant="secondary"
                          className="text-[10px] uppercase tracking-widest font-bold px-2 py-0.5 bg-primary/10 text-primary border-none"
                        >
                          {tCommon("Labels.user")}
                        </Badge>
                      )}
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground/70 font-semibold">
                        {contact.email}
                      </span>
                    </div>
                  </div>
                </div>
                <span className="text-sm text-muted-foreground">
                  {contact.createdAt
                    ? format.dateTime(new Date(contact.createdAt), {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "numeric",
                      })
                    : ""}
                </span>
              </div>

              <div className="pl-14 space-y-4">
                <div className="h-px bg-primary/10 my-4" />
                <p className="text-md leading-relaxed text-foreground/90 whitespace-pre-wrap">
                  {contact.message}
                </p>
              </div>
            </div>
          </m.div>

          {/* Admin Notes Form */}
          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
            className="relative overflow-hidden rounded-3xl border border-primary/20 p-8 backdrop-blur-2xl bg-white/40 dark:bg-white/5 transition-all duration-500 shadow-xl shadow-primary/5"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <User className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-heading font-bold uppercase tracking-widest">
                {tCommon("Labels.adminNotes")}
              </h3>
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <FormField
                  control={form.control}
                  name="adminNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <textarea
                          {...field}
                          value={field.value || ""}
                          className="w-full min-h-[150px] bg-background/50 border border-primary/20 rounded-2xl p-6 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none text-foreground shadow-inner shadow-primary/5"
                          placeholder={tCommon("Placeholders.adminNotes")}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  disabled={isPending}
                  className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-heading font-bold shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-all"
                >
                  {isPending ? (
                    <span className="animate-spin">⏳</span>
                  ) : (
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5" />
                      {tCommon("saveChanges")}
                    </div>
                  )}
                </Button>
              </form>
            </Form>
          </m.div>
        </div>

        {/* ── Sidebar ──────────────────────────────────────────────────── */}
        <m.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
          className="space-y-6"
        >
          <Card className="relative gap-3 overflow-hidden rounded-3xl border border-primary/20 backdrop-blur-2xl bg-white/40 dark:bg-white/5 transition-all duration-500 shadow-xl shadow-primary/5">
            <CardHeader className="gap-2">
              <CardTitle className="text-base font-heading font-bold uppercase tracking-widest">
                {t("sheet.details")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">
                  {tCommon("Labels.status")}
                </span>
                <Badge
                  className={`rounded-full px-3 py-1 text-xs uppercase tracking-widest font-bold ${statusColors[status]}`}
                >
                  {t(`sheet.statuses.${status}`)}
                </Badge>
              </div>

              <div className="h-px bg-primary/10" />

              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">{t("table.date")}</span>
                <span className="font-semibold">
                  {contact.createdAt
                    ? format.dateTime(new Date(contact.createdAt), {
                        dateStyle: "medium",
                      })
                    : "-"}
                </span>
              </div>

              <div className="h-px bg-primary/10" />

              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">{t("table.name")}</span>
                <span className="font-semibold">{contact.name}</span>
              </div>

              <div className="h-px bg-primary/10" />

              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">
                  {t("table.email")}
                </span>
                <Link target="_blank" href={`mailto:${contact.email}`}>
                  <span className="font-semibold flex items-center gap-1">
                    {contact.email} <ExternalLink className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </div>

              {contact.phone && (
                <>
                  <div className="h-px bg-primary/10" />
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">
                      {t("table.phone")}
                    </span>
                    <span className="font-semibold">{contact.phone}</span>
                  </div>
                </>
              )}

              <div className="h-px bg-primary/10" />
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">
                  {t("sheet.browserOs")}
                </span>
                <span className="font-semibold text-right">
                  {contact.browser || tCommon("unknown")} /{" "}
                  {contact.os || tCommon("unknown")}
                </span>
              </div>
            </CardContent>
          </Card>
        </m.div>
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="rounded-3xl border-primary/20 backdrop-blur-2xl bg-background/95">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading font-bold">
              {tCommon("confirmAction")}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {t("table.deleteConfirm")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">
              {tCommon("cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl"
            >
              {tCommon("delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
