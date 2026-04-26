/**
 * =============================================================================
 * CHAT INPUT
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Mic, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

interface ChatInputProps {
  onSend: (content: string, isVoiceInput?: boolean) => Promise<void>;
  isSending?: boolean;
  isRecording?: boolean;
  isTranscribing?: boolean;
  onStartRecording?: () => void;
  onStopRecording?: () => void;
}

/**
 * Chat Input component.
 */
export function ChatInput({
  onSend,
  isSending,
  isRecording,
  isTranscribing,
  onStartRecording,
  onStopRecording,
}: ChatInputProps) {
  const [value, setValue] = React.useState("");
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const t = useTranslations("Support.chat");
  const tCommon = useTranslations("Common");

  const handleSubmit = async (e?: React.SyntheticEvent) => {
    e?.preventDefault();
    if (!value.trim() || isSending) return;
    const content = value;
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    await onSend(content, false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    const textarea = e.target;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 100)}px`;
  };

  const handleMicClick = () => {
    if (isRecording) {
      onStopRecording?.();
    } else {
      onStartRecording?.();
    }
  };

  const isDisabled = isSending || isTranscribing;

  return (
    <div className="p-3 border-t border-border/30 bg-background/80">
      <form
        onSubmit={handleSubmit}
        className={cn(
          "flex items-end gap-2 p-2 rounded-2xl border bg-card shadow-sm transition-all duration-200",
          "focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary/50",
          isRecording && "ring-2 ring-red-500/50 border-red-500/50",
        )}
      >
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder={
            isRecording
              ? t("listening")
              : isTranscribing
                ? t("transcribing")
                : tCommon("inputPlaceholder")
          }
          disabled={isDisabled || isRecording}
          rows={1}
          className="min-h-[36px] max-h-[80px] resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 px-2 text-sm placeholder:text-muted-foreground/50 flex-1 items-center"
        />

        {/* Mic Button */}
        {onStartRecording && (
          <Button
            type="button"
            size="icon"
            onClick={handleMicClick}
            disabled={isSending || isTranscribing}
            className={cn(
              "size-11 rounded-xl shadow-sm transition-all shrink-0",
              isRecording
                ? "bg-red-500 hover:bg-red-600 text-white animate-pulse"
                : "bg-muted hover:bg-muted/80 text-muted-foreground",
              "hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100",
            )}
          >
            {isTranscribing ? (
              <span className="h-4 w-4 animate-spin flex justify-center items-center">
                ⏳
              </span>
            ) : isRecording ? (
              <Square className="h-3 w-3" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
            <span className="sr-only">
              {isRecording ? t("stopRecording") : t("startRecording")}
            </span>
          </Button>
        )}

        {/* Send Button */}
        <Button
          type="submit"
          size="icon"
          disabled={!value.trim() || isDisabled}
          className={cn(
            "size-11 rounded-xl shadow-sm transition-all shrink-0",
            "bg-primary hover:bg-primary/90 text-primary-foreground",
            "hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100",
          )}
        >
          {isSending ? (
            <span className="h-4 w-4 animate-spin flex justify-center items-center">
              ⏳
            </span>
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span className="sr-only">{tCommon("sendMessage")}</span>
        </Button>
      </form>
    </div>
  );
}
