/**
 * =============================================================================
 * CONTACT DETAIL SHEET
 * =============================================================================
 *
 * Utility module for viewing and managing contact submissions.
 * FEATURE: Glassmorphism 2.0 implementation with motion and advanced surfaces.
 *
 * =============================================================================
 */

"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { m } from "motion/react";
import {
  contactUpdateStatusSchema,
  UpdateContactStatusInput,
} from "@/lib/validations";
import { updateContactSubmission } from "@/app/actions/contact";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Mail,
  User,
  CheckCircle2,
  Reply,
  Copy,
  ArrowRight,
  Clock,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

/** Narrow type for dynamic translation keys. */
type DynamicT = (key: string) => string;

interface ContactDetailSheetProps {
  contact: {
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    status: string;
    createdAt: Date | null;
    adminNotes?: string | null;
  } | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate?: (id: string, status: string) => void;
}

/**
 * Contact Detail Sheet component.
 *
 * DESIGN: Glassmorphism 2.0 — High-fidelity layout with iridescent surfaces.
 * Client Component for interactive sheet state and motion.
 */
export function ContactDetailSheet({
  contact,
  open,
  onOpenChange,
  onUpdate,
}: ContactDetailSheetProps) {
  const router = useRouter();
  const t = useTranslations("SuperAdmin.contacts");
  const tCommon = useTranslations("Common");

  const form = useForm<UpdateContactStatusInput>({
    resolver: zodResolver(contactUpdateStatusSchema),
    defaultValues: {
      id: "",
      status: "read",
      adminNotes: "",
    },
  });

  // Reset form when contact changes
  useEffect(() => {
    if (contact) {
      form.reset({
        id: contact.id,
        status: contact.status as UpdateContactStatusInput["status"],
        adminNotes: contact.adminNotes || "",
      });
    }
  }, [contact, form]);

  async function onSubmit(data: UpdateContactStatusInput) {
    try {
      const result = await updateContactSubmission(data);
      if (result.success) {
        toast.success(tCommon("success"));
        onOpenChange(false);
        onUpdate?.(data.id, data.status);
        router.refresh();
      } else {
        toast.error(t("sheet.updateError"));
      }
    } catch {
      toast.error(t("sheet.updateError"));
    }
  }

  const handleCopyContent = () => {
    if (!contact) return;
    navigator.clipboard.writeText(contact.message);
    toast.success(t("sheet.copyContentSuccess"));
  };

  const handleReply = () => {
    if (!contact) return;
    window.location.href = `mailto:${contact.email}?subject=Re: ${contact.subject}`;
  };

  if (!contact) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl md:max-w-2xl bg-background/95 backdrop-blur-3xl border-l border-white/5 p-0">
        <m.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="flex h-full flex-col"
        >
          {/* Header Section */}
          <SheetHeader className="px-8 py-8 border-b border-white/5 bg-white/2 relative overflow-hidden">
            {/* Iridescent Background Effect */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] -mr-32 -mt-32 rounded-full animate-pulse" />

            <div className="relative z-10 flex flex-col gap-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <SheetTitle className="text-2xl font-heading font-bold tracking-tight bg-clip-text text-transparent bg-linear-to-b from-foreground to-foreground/70">
                    {contact.subject || contact.name}
                  </SheetTitle>
                  <div className="flex items-center gap-2 text-muted-foreground/80">
                    <span className="text-sm font-medium">{contact.name}</span>
                    <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                    <div className="flex items-center gap-1.5 transition-colors hover:text-primary">
                      <Mail className="h-3.5 w-3.5" />
                      <span className="text-xs font-mono">{contact.email}</span>
                    </div>
                  </div>
                </div>
                <Badge
                  className="rounded-full px-4 py-1 font-heading text-[10px] uppercase tracking-[0.1em] border-white/10 backdrop-blur-md shadow-lg"
                  variant={
                    contact.status === "new"
                      ? "default"
                      : contact.status === "replied"
                        ? "outline"
                        : "secondary"
                  }
                >
                  {(t as DynamicT)(`sheet.statuses.${contact.status}`)}
                </Badge>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-9 rounded-full px-4 bg-white/5 border border-white/10 hover:bg-white/10 transition-all group"
                  onClick={handleReply}
                >
                  <Reply className="mr-2 h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                  {t("sheet.replyToSender")}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-9 rounded-full px-4 text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all"
                  onClick={handleCopyContent}
                >
                  <Copy className="mr-2 h-3.5 w-3.5" />
                  {t("sheet.copyContent")}
                </Button>
              </div>
            </div>
          </SheetHeader>

          <ScrollArea className="flex-1 px-8">
            <div className="space-y-10 py-8 px-2">
              {/* Message Content Crystal Card */}
              <m.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.5 }}
                className="relative overflow-hidden rounded-4xl border border-white/10 p-10 backdrop-blur-2xl bg-linear-to-b from-white/5 to-transparent shadow-2xl shadow-primary/5 group"
              >
                {/* Glass Glow effect */}
                <div className="absolute inset-0 bg-linear-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />

                <div className="relative z-10 space-y-8">
                  <div className="flex items-center justify-between pb-6 border-b border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-2xl bg-primary/10 border border-primary/20">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-heading font-bold uppercase tracking-[0.2em] text-foreground/90">
                          {contact.name}
                        </span>
                        <span className="text-[10px] font-mono text-muted-foreground/60">
                          ID: {contact.id.split("-")[0]}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="flex items-center gap-2 text-[10px] font-heading font-semibold uppercase tracking-widest text-muted-foreground/70 bg-white/3 border border-white/5 px-3 py-1.5 rounded-full">
                        <Clock className="h-3 w-3" />
                        {contact.createdAt
                          ? new Date(contact.createdAt).toLocaleTimeString(
                              "en-US",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )
                          : "-"}
                      </span>
                      <span className="text-[10px] text-muted-foreground/40 font-mono">
                        {contact.createdAt
                          ? new Date(contact.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )
                          : "-"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h4 className="text-xl font-heading font-semibold leading-tight text-foreground/90">
                      {contact.subject}
                    </h4>
                    <div className="relative">
                      <div className="absolute -left-6 top-0 bottom-0 w-[2px] bg-linear-to-b from-primary/50 to-transparent" />
                      <p className="text-lg text-muted-foreground/90 leading-relaxed font-body whitespace-pre-wrap selection:bg-primary/30 selection:text-foreground">
                        {contact.message}
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 flex justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground/50 hover:text-primary transition-colors"
                      onClick={handleCopyContent}
                    >
                      <Copy className="mr-2 h-3 w-3" />
                      {tCommon("copy")}
                    </Button>
                  </div>
                </div>
              </m.div>

              {/* Admin Controls Section */}
              <m.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="space-y-8 pb-12"
              >
                <div className="flex items-center gap-4 text-xs font-heading font-bold uppercase tracking-[0.2em] text-muted-foreground/40">
                  <div className="h-px flex-1 bg-white/5" />
                  <span className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5" />
                    {t("sheet.adminControls")}
                  </span>
                  <div className="h-px flex-1 bg-white/5" />
                </div>

                <div className="relative overflow-hidden rounded-4xl border border-white/5 bg-white/1 p-10 backdrop-blur-md">
                  <Form {...form}>
                    <form
                      onSubmit={form.handleSubmit(onSubmit)}
                      className="space-y-8"
                    >
                      <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                          <FormItem className="space-y-4">
                            <FormLabel className="text-xs font-heading font-bold uppercase tracking-[0.1em] text-muted-foreground/80 flex items-center gap-2">
                              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                              {tCommon("Labels.status")}
                            </FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger className="h-14 bg-white/3 border-white/10 hover:bg-white/6 transition-all rounded-2xl text-base font-medium focus:ring-primary/20">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-zinc-900/95 backdrop-blur-2xl border-white/10 text-zinc-300">
                                <SelectItem
                                  value="new"
                                  className="h-11 focus:bg-primary/20 focus:text-primary cursor-pointer rounded-lg mx-1"
                                >
                                  {t("sheet.statuses.new")}
                                </SelectItem>
                                <SelectItem
                                  value="read"
                                  className="h-11 focus:bg-primary/20 focus:text-primary cursor-pointer rounded-lg mx-1"
                                >
                                  {t("sheet.statuses.read")}
                                </SelectItem>
                                <SelectItem
                                  value="replied"
                                  className="h-11 focus:bg-primary/20 focus:text-primary cursor-pointer rounded-lg mx-1"
                                >
                                  {t("sheet.statuses.replied")}
                                </SelectItem>
                                <SelectItem
                                  value="archived"
                                  className="h-11 focus:bg-primary/20 focus:text-primary cursor-pointer rounded-lg mx-1"
                                >
                                  {t("sheet.statuses.archived")}
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage className="text-[10px] font-medium" />
                          </FormItem>
                        )}
                      />

                      <Button
                        type="submit"
                        className="w-full relative overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl h-14 text-base font-heading font-bold tracking-tight transition-all hover:scale-[1.01] active:scale-[0.99] group shadow-xl shadow-primary/20"
                      >
                        <span className="relative z-10 flex items-center justify-center gap-3">
                          <CheckCircle2 className="h-5 w-5 transition-transform group-hover:scale-110" />
                          {tCommon("saveChanges")}
                          <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                        </span>
                        <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/15 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                      </Button>
                    </form>
                  </Form>
                </div>
              </m.div>
            </div>
          </ScrollArea>
        </m.div>
      </SheetContent>
    </Sheet>
  );
}
