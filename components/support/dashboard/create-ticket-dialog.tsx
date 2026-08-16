/**
 * =============================================================================
 * CREATE TICKET DIALOG
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useState } from "react";
import { m } from "motion/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, CornerDownLeft } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { createTicket } from "@/app/actions/support-tickets";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

/**
 * @component CreateTicketDialog
 * @description Modal form for submitting a new support ticket. Calls createTicket server action on submit.
 */
export function CreateTicketDialog() {
  const router = useRouter();
  const t = useTranslations("Support.tickets");
  const tCommon = useTranslations("Common");

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form state
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("general");
  const [priority, setPriority] = useState<string>("normal");

  const ticketFormSchema = z.object({
    subject: z.string().min(1, "Subject is required").max(200),
    description: z.string().min(1, "Description is required").max(5000),
    category: z.enum([
      "general",
      "billing",
      "technical",
      "feature_request",
      "bug",
    ]),
    priority: z.enum(["low", "normal", "high", "urgent"]),
  });

  const handleSubmit = async () => {
    const parsed = ticketFormSchema.safeParse({
      subject: subject.trim(),
      description: description.trim(),
      category,
      priority,
    });

    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      toast.error(firstError?.message || t("validation.subjectRequired"));
      return;
    }

    setLoading(true);
    try {
      const result = await createTicket(parsed.data);

      if (result.success) {
        toast.success(t("success"));
        setOpen(false);
        // Reset form
        setSubject("");
        setDescription("");
        setCategory("general");
        setPriority("normal");
        // Refresh the ticket list
        router.refresh();
      } else {
        toast.error(result.error || t("createError"));
      }
    } catch {
      toast.error(t("genericError"));
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="font-semibold">
          <Plus className="h-4 w-4" />
          {t("create")}
        </Button>
      </DialogTrigger>
      <DialogContent
        className="sm:max-w-[500px] border-white/10 bg-white/60 dark:bg-black/80 backdrop-blur-xl"
        onKeyDown={(e) => {
          if (e.key === "Enter" && !(e.target instanceof HTMLTextAreaElement)) {
            e.preventDefault();
            handleSubmit();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>{t("createTitle")}</DialogTitle>
          <DialogDescription>{t("createDesc")}</DialogDescription>
        </DialogHeader>
        <m.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid gap-4 py-4"
        >
          <m.div variants={itemVariants} className="grid gap-2">
            <FloatingLabelInput
              id="subject"
              label={t("subject")}
              placeholder={t("subjectPlaceholder")}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="bg-white/5 border-white/10 hover:bg-white/10 transition-colors h-12"
              disabled={loading}
            />
          </m.div>
          <m.div variants={itemVariants} className="grid sm:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="category">{tCommon("select")}</Label>
              <Select
                value={category}
                onValueChange={setCategory}
                disabled={loading}
              >
                <SelectTrigger className="bg-white/5 border-white/10 hover:bg-white/10 transition-colors w-full">
                  <SelectValue placeholder={tCommon("select")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">
                    {t("categoryLabels.general")}
                  </SelectItem>
                  <SelectItem value="billing">
                    {t("categoryLabels.billing")}
                  </SelectItem>
                  <SelectItem value="technical">
                    {t("categoryLabels.technical")}
                  </SelectItem>
                  <SelectItem value="feature_request">
                    {t("categoryLabels.feature_request")}
                  </SelectItem>
                  <SelectItem value="bug">{t("categoryLabels.bug")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="priority">{t("priority")}</Label>
              <Select
                value={priority}
                onValueChange={setPriority}
                disabled={loading}
              >
                <SelectTrigger className="bg-white/5 border-white/10 hover:bg-white/10 transition-colors w-full">
                  <SelectValue placeholder={t("priorityLabel.select")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">{t("priorityLabel.low")}</SelectItem>
                  <SelectItem value="normal">
                    {t("priorityLabel.normal")}
                  </SelectItem>
                  <SelectItem value="high">
                    {t("priorityLabel.high")}
                  </SelectItem>
                  <SelectItem value="urgent">
                    {t("priorityLabel.urgent")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </m.div>
          <m.div variants={itemVariants} className="grid gap-2">
            <Label htmlFor="description">{tCommon("Labels.message")}</Label>
            <Textarea
              id="description"
              placeholder={t("messagePlaceholder")}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[100px] bg-white/5 border-white/10 hover:bg-white/10 transition-colors"
              disabled={loading}
            />
          </m.div>
        </m.div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={loading}
          >
            {t("cancel")}
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <>
                {tCommon("saving")}
                <span className="ml-0.5 animate-spin">⏳</span>
              </>
            ) : (
              <>
                {t("submit")}
                <CornerDownLeft strokeWidth={3} />
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
