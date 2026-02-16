/**
 * =============================================================================
 * TICKET REPLY FORM
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Paperclip, Send } from "lucide-react";

interface TicketReplyFormProps {
  ticketId?: string;
}

/**
 * @component TicketReplyForm
 * @description Text area for responding to a specific support ticket. Includes support for file attachments.
 *
 * @prop {string} [ticketId] - ID of the ticket to reply to
 */
export function TicketReplyForm({}: TicketReplyFormProps) {
  return (
    <div className="space-y-4 rounded-lg border border-white/10 bg-white/5 p-4">
      <Label>Reply to ticket</Label>
      <Textarea
        placeholder="Type your reply here..."
        className="min-h-[120px] bg-transparent resize-y"
      />
      <div className="flex justify-between items-center">
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          <Paperclip className="mr-2 h-4 w-4" />
          Attach files
        </Button>
        <Button className="gap-2">
          <Send className="h-4 w-4" />
          Send Reply
        </Button>
      </div>
    </div>
  );
}
