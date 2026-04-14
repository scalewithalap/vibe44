/**
 * =============================================================================
 * TICKET REPLY FORM
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Paperclip, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { replyToTicket } from "@/app/actions/support-tickets";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { m } from "motion/react";

interface TicketReplyFormProps {
  ticketId: string;
}

/**
 * @component TicketReplyForm
 * @description Text area for responding to a specific support ticket. Includes support for file attachments.
 *
 * @prop {string} ticketId - ID of the ticket to reply to
 */
export function TicketReplyForm({ ticketId }: TicketReplyFormProps) {
  const t = useTranslations("Support.tickets");
  const router = useRouter();
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = () => {
    const trimmed = content.trim();
    if (!trimmed) {
      toast.error(t("validation.replyRequired"));
      return;
    }
    if (trimmed.length > 5000) {
      toast.error(t("validation.replyTooLong"));
      return;
    }

    startTransition(async () => {
      const result = await replyToTicket({
        ticketId,
        content: trimmed,
        isInternal: false,
      });

      if (result.success) {
        toast.success(t("detail.replySent"));
        setContent("");
        router.refresh();
      } else {
        toast.error(result.error || t("detail.replyError"));
      }
    });
  };

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative space-y-4 overflow-hidden rounded-3xl border border-primary/20 p-6 backdrop-blur-2xl bg-white/40 dark:bg-white/5 transition-all duration-500 shadow-xl shadow-primary/5"
    >
      <div className="relative group">
        <Textarea
          placeholder={t("detail.replyPlaceholder")}
          className="min-h-[150px] text-[17px] font-body bg-white/5 dark:bg-black/20 border-foreground/20 focus:border-primary/40 focus:ring-primary/20 transition-all duration-300 resize-y rounded-2xl leading-relaxed"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          disabled={isPending}
          maxLength={5000}
        />
      </div>
      <div className="flex justify-between items-center pt-2">
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-primary hover:bg-transparent transition-colors rounded-xl font-heading"
          disabled={isPending}
        >
          <Paperclip className="mr-1 h-4 w-4" />
          {t("detail.attach")}
        </Button>
        <Button
          className="gap-2 px-6 h-11 rounded-xl shadow-lg shadow-primary/20 font-heading font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
          onClick={handleSubmit}
          disabled={isPending || !content.trim()}
        >
          {isPending ? (
            <span className="h-4 w-4 animate-spin flex justify-center items-center">
              ⏳
            </span>
          ) : (
            <Send className="h-4 w-4" />
          )}
          {t("detail.sendReply")}
        </Button>
      </div>
    </m.div>
  );
}
