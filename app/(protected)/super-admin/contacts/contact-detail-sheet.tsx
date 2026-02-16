/**
 * =============================================================================
 * CONTACT DETAIL SHEET
 * =============================================================================
 *
 * Utility module.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
  SheetDescription,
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
import { toast } from "sonner";
import { Calendar, Mail, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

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
 */
export function ContactDetailSheet({
  contact,
  open,
  onOpenChange,
  onUpdate,
}: ContactDetailSheetProps) {
  const router = useRouter();
  const t = useTranslations("SuperAdmin.contacts");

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
        status: contact.status as any,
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
      <SheetContent className="w-full sm:max-w-xl md:max-w-2xl bg-background/95 backdrop-blur-xl border-l border-white/10 p-0">
        <div className="flex h-full flex-col">
          <SheetHeader className="px-6 py-6 border-b border-white/10">
            <div className="flex items-start justify-between">
              <div>
                <SheetTitle className="text-xl font-heading">
                  {contact.name}
                </SheetTitle>
                <SheetDescription className="mt-1 flex items-center gap-2">
                  <Mail className="h-3 w-3" /> {contact.email}
                </SheetDescription>
              </div>
              <Badge
                variant={
                  contact.status === "new"
                    ? "default"
                    : contact.status === "replied"
                      ? "outline"
                      : "secondary"
                }
              >
                {contact.status.toUpperCase()}
              </Badge>
            </div>
          </SheetHeader>

          <ScrollArea className="flex-1 px-6">
            <div className="space-y-6 py-6">
              {/* Message Content */}
              <div className="rounded-lg border border-white/10 bg-white/5 p-4 space-y-2">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {contact.subject}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {contact.createdAt
                      ? new Date(contact.createdAt).toLocaleDateString()
                      : "-"}
                  </span>
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {contact.message}
                </p>
              </div>

              {/* Admin Status Form */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <User className="h-4 w-4" />
                  Admin Controls
                </div>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Status</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="new">
                                  {t("sheet.statuses.new")}
                                </SelectItem>
                                <SelectItem value="read">
                                  {t("sheet.statuses.read")}
                                </SelectItem>
                                <SelectItem value="replied">
                                  {t("sheet.statuses.replied")}
                                </SelectItem>
                                <SelectItem value="archived">
                                  {t("sheet.statuses.archived")}
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit" // Use native button styled as UI button to avoid import loops if needed, or import Button
                        className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
                      >
                        Update Status
                      </button>
                    </div>
                  </form>
                </Form>
              </div>
            </div>
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}
