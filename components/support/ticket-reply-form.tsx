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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Paperclip, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { replyToTicket } from "@/app/actions/support-tickets";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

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
    <div className="space-y-4 rounded-lg border border-white/10 bg-white/5 p-4">
      <Label>{t("detail.replyLabel")}</Label>
      <Textarea
        placeholder={t("detail.replyPlaceholder")}
        className="min-h-[120px] bg-transparent resize-y"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        disabled={isPending}
        maxLength={5000}
      />
      <div className="flex justify-between items-center">
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
          disabled={isPending}
        >
          <Paperclip className="mr-2 h-4 w-4" />
          {t("detail.attach")}
        </Button>
        <Button
          className="gap-2"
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
    </div>
  );
}
