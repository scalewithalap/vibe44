"use client";

import { useState, useTransition, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Paperclip, Send, X, FileText, CloudUpload } from "lucide-react";
import { useTranslations } from "next-intl";
import { replyToTicket } from "@/app/actions/support-tickets";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { m, AnimatePresence } from "motion/react";
import { uploadFile } from "@/lib/storage/upload";
import { useCSRF } from "@/components/providers/csrf-provider";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

interface TicketReplyFormProps {
  ticketId: string;
}

interface Attachment {
  name: string;
  url: string;
  path?: string;
  size: number;
  type: string;
}

/**
 * @component TicketReplyForm
 * @description Text area for responding to a specific support ticket. Includes support for file attachments with branding-aware design.
 */
export function TicketReplyForm({ ticketId }: TicketReplyFormProps) {
  const t = useTranslations("Support.tickets");
  const router = useRouter();
  const { csrfFetch } = useCSRF();
  const [content, setContent] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files?.length) return;

      const file = files[0];
      // Limit 10MB
      if (file.size > 10 * 1024 * 1024) {
        toast.error(t("detail.fileTooLarge"));
        return;
      }

      setIsUploading(true);
      setUploadProgress(0);

      try {
        const result = await uploadFile(file, "support-attachments", {
          fetchFn: csrfFetch,
          onProgress: (progress) => setUploadProgress(progress),
        });

        const newAttachment: Attachment = {
          name: file.name,
          url: result.publicUrl,
          path: result.path,
          size: file.size,
          type: file.type,
        };

        setAttachments((prev) => [...prev, newAttachment]);
        toast.success(t("detail.uploadSuccess"));
      } catch (error) {
        log.error("Upload error:", error);
        captureError(error, "ticket_attachment_upload_failed");
        toast.error(t("detail.uploadError"));
      } finally {
        setIsUploading(false);
        setUploadProgress(0);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    },
    [csrfFetch, t],
  );

  const removeAttachment = (url: string) => {
    setAttachments((prev) => prev.filter((a) => a.url !== url));
  };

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
        attachments,
      });

      if (result.success) {
        toast.success(t("detail.replySent"));
        setContent("");
        setAttachments([]);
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
          className="min-h-[150px] text-[16px] font-body bg-white/5 dark:bg-black/20 border-foreground/20 focus:border-primary/40 focus:ring-primary/20 transition-all duration-300 resize-y rounded-2xl leading-relaxed"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          disabled={isPending || isUploading}
          maxLength={5000}
        />
      </div>

      {/* Attachments List */}
      <AnimatePresence>
        {attachments.length > 0 && (
          <m.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-2 overflow-hidden"
          >
            {attachments.map((file) => (
              <m.div
                key={file.url}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                tabIndex={0}
                className="group relative flex items-center gap-2 px-3 py-2 rounded-xl bg-primary/5 border border-primary/20 text-sm font-medium transition-all hover:bg-primary/10"
              >
                <FileText className="h-4 w-4 text-primary" />
                <span className="max-w-[150px] truncate text-foreground/80">
                  {file.name}
                </span>
                <button
                  type="button"
                  onClick={() => removeAttachment(file.url)}
                  className="ml-1 p-0.5 rounded-full hover:bg-primary/20 text-muted-foreground hover:text-primary transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </m.div>
            ))}
          </m.div>
        )}
      </AnimatePresence>

      {/* Uploading Progress */}
      {isUploading && (
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground font-medium">
            <span className="flex items-center gap-2">
              <CloudUpload className="h-3 w-3 animate-bounce" />
              {t("detail.uploading")}
            </span>
            <span>{Math.round(uploadProgress)}%</span>
          </div>
          <div className="h-1.5 w-full bg-primary/10 rounded-full overflow-hidden">
            <m.div
              layout
              initial={{ width: 0 }}
              animate={{ width: `${uploadProgress}%` }}
              className="h-full bg-primary transition-all duration-300"
            />
          </div>
        </div>
      )}

      <div className="flex justify-between items-center pt-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          className="hidden"
          accept="image/*,.pdf,.doc,.docx,.txt,.xlsx,.pptx,.zip"
        />
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all rounded-xl font-heading gap-2 px-4"
          disabled={isPending || isUploading}
          onClick={() => fileInputRef.current?.click()}
        >
          <Paperclip className="h-4 w-4" />
          {t("detail.attach")}
        </Button>

        <Button
          className="gap-2 px-6 h-11 rounded-xl shadow-lg shadow-primary/20 font-heading font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
          onClick={handleSubmit}
          disabled={isPending || isUploading || (!content.trim() && attachments.length === 0)}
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
