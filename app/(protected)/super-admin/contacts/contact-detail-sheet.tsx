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
import { Calendar, Mail, User, CheckCircle2 } from "lucide-react";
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
        toast.success("Submission updated");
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
          <SheetHeader className="px-8 py-8 border-b border-white/5 bg-white/2">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <SheetTitle className="text-2xl font-heading tracking-tight">
                  {contact.subject || contact.name}
                </SheetTitle>
                <Badge
                  className="rounded-full px-4 py-1 font-heading text-xs uppercase tracking-wider"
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
              <div className="flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground">
                <Mail className="h-4 w-4" />
                <span className="text-sm font-medium">{contact.email}</span>
              </div>
            </div>
          </SheetHeader>

          <ScrollArea className="flex-1 px-8">
            <div className="space-y-10 py-8 px-2">
              {/* Message Content Crystal Card */}
              <m.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="relative overflow-hidden rounded-2xl border border-white/10 p-8 backdrop-blur-2xl bg-white/3 shadow-2xl shadow-primary/5"
              >
                {/* Iridescent Shine Overlay */}
                <div className="absolute inset-0 bg-linear-to-br from-white/10 via-transparent to-transparent opacity-30 pointer-events-none" />

                <div className="relative z-10 space-y-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <span className="text-sm font-heading font-semibold uppercase tracking-widest text-primary">
                      {contact.name}
                    </span>
                    <span className="flex items-center gap-2 text-xs font-body text-muted-foreground bg-white/5 px-3 py-1 rounded-full">
                      <Calendar className="h-3 w-3" />
                      {contact.createdAt
                        ? new Date(contact.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            },
                          )
                        : "-"}
                    </span>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-lg font-heading font-medium leading-snug">
                      {contact.subject}
                    </h4>
                    <p className="text-base text-muted-foreground leading-relaxed font-body whitespace-pre-wrap">
                      {contact.message}
                    </p>
                  </div>
                </div>
              </m.div>

              {/* Admin Controls Section */}
              <m.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-3 text-sm font-heading font-semibold uppercase tracking-widest text-muted-foreground/60">
                  <User className="h-4 w-4" />
                  {t("sheet.adminControls")}
                </div>

                <div className="rounded-2xl border border-white/5 bg-white/1 p-6">
                  <Form {...form}>
                    <form
                      onSubmit={form.handleSubmit(onSubmit)}
                      className="space-y-4"
                    >
                      <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                          <FormItem className="space-y-3 flex items-center gap-2">
                            <FormLabel className="text-xs font-heading font-medium uppercase tracking-widest text-muted-foreground">
                              {tCommon("Labels.status")}
                            </FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger className="h-12 bg-white/5 border-white/10 hover:bg-white/10 transition-all rounded-xl">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-zinc-800 border-zinc-700 text-zinc-300 cursor-pointer">
                                <SelectItem
                                  value="new"
                                  className="focus:bg-purple-500/20 focus:text-purple-400 dark:focus:bg-primary/20 dark:focus:text-primary cursor-pointer"
                                >
                                  {t("sheet.statuses.new")}
                                </SelectItem>
                                <SelectItem
                                  value="read"
                                  className="focus:bg-purple-500/20 focus:text-purple-400 dark:focus:bg-primary/20 dark:focus:text-primary cursor-pointer"
                                >
                                  {t("sheet.statuses.read")}
                                </SelectItem>
                                <SelectItem
                                  value="replied"
                                  className="focus:bg-purple-500/20 focus:text-purple-400 dark:focus:bg-primary/20 dark:focus:text-primary cursor-pointer"
                                >
                                  {t("sheet.statuses.replied")}
                                </SelectItem>
                                <SelectItem
                                  value="archived"
                                  className="focus:bg-purple-500/20 focus:text-purple-400 dark:focus:bg-primary/20 dark:focus:text-primary cursor-pointer"
                                >
                                  {t("sheet.statuses.archived")}
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          size="lg"
                          className="relative overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-8 h-12 font-heading font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] group"
                        >
                          <span className="relative z-10 flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 transition-transform group-hover:scale-110" />
                            {tCommon("saveChanges")}
                          </span>
                          <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/10 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 shadow-[0_0_20px_rgba(255,255,255,0.3)]" />
                        </Button>
                      </div>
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
