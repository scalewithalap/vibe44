/**
 * =============================================================================
 * CHAT MESSAGES
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { MessageCircle, UserRound, Volume2, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export interface Message {
  id: string;
  role: "user" | "agent";
  content: string;
  timestamp: string;
  isRead?: boolean;
  /** True if this message is from a human staff member (not AI) */
  isHuman?: boolean;
}

interface ChatMessagesProps {
  messages: Message[];
  onSpeak?: (messageId: string, content: string) => void;
  speakingMessageId?: string | null;
  isGeneratingAudio?: boolean;
}

/**
 * Chat Messages component.
 */
export function ChatMessages({
  messages,
  onSpeak,
  speakingMessageId,
  isGeneratingAudio,
}: ChatMessagesProps) {
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const t = useTranslations("Support.chat");
  const tCommon = useTranslations("Common");

  // Auto-scroll to bottom when new messages arrive
  React.useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop =
        scrollContainerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div
      ref={scrollContainerRef}
      className="flex-1 overflow-y-auto p-4 bg-linear-to-b from-background/30 to-background/60"
    >
      <div className="flex flex-col gap-4">
        {/* Date Separator */}
        <div className="flex items-center justify-center">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold bg-muted/30 px-3 py-1 rounded-full">
            {t("today")}
          </span>
        </div>

        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center px-4">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-3">
              <MessageCircle className="h-7 w-7 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground text-sm mb-1">
              {t("startConversation")}
            </h3>
            <p className="text-xs text-muted-foreground max-w-[220px]">
              {t("startConversationDesc")}
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex gap-2.5 max-w-[85%]",
                message.role === "user" ? "ml-auto flex-row-reverse" : "",
              )}
            >
              {message.role === "agent" && (
                <Avatar
                  className={cn(
                    "w-7 h-7 border",
                    message.isHuman
                      ? "border-emerald-500/50"
                      : "border-primary/50",
                  )}
                >
                  {message.isHuman ? (
                    <>
                      <AvatarImage src="/support-avatar.png" />
                      <AvatarFallback className="text-[10px] bg-emerald-500/10">
                        <UserRound className="h-3 w-3 text-emerald-600" />
                      </AvatarFallback>
                    </>
                  ) : (
                    <>
                      <AvatarImage src="/bot-avatar.png" />
                      <AvatarFallback className="text-[10px] bg-primary/10">
                        AI
                      </AvatarFallback>
                    </>
                  )}
                </Avatar>
              )}

              <div
                className={cn(
                  "flex flex-col",
                  message.role === "user" ? "items-end" : "items-start",
                )}
              >
                {/* Show label for agent messages */}
                {message.role === "agent" && (
                  <div className="flex items-center justify-between w-full mb-0.5 px-1">
                    <span
                      className={cn(
                        "text-[10px] font-medium",
                        message.isHuman
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-primary",
                      )}
                    >
                      {message.isHuman ? t("supportTeam") : t("aiAssistant")}
                    </span>
                    {!message.isHuman && onSpeak && (
                      <SpeakButton
                        isSpeaking={speakingMessageId === message.id}
                        isLoading={
                          isGeneratingAudio === true &&
                          speakingMessageId === message.id
                        }
                        onClick={() => onSpeak(message.id, message.content)}
                      />
                    )}
                  </div>
                )}
                <div
                  className={cn(
                    "rounded-2xl px-3.5 py-2 text-sm shadow-sm leading-relaxed wrap-break-word",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : message.isHuman
                        ? "bg-emerald-500/10 border border-emerald-500/30 text-foreground rounded-bl-md"
                        : "bg-card border border-border/50 text-foreground rounded-bl-md",
                  )}
                >
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      p: ({ ...props }) => (
                        <p className="mb-2 last:mb-0" {...props} />
                      ),
                      a: ({ ...props }) => (
                        <a
                          className="underline font-medium hover:text-primary transition-colors cursor-pointer"
                          {...props}
                        />
                      ),
                      strong: ({ ...props }) => (
                        <strong className="font-semibold" {...props} />
                      ),
                      ul: ({ ...props }) => (
                        <ul
                          className="list-disc pl-4 mb-2 last:mb-0"
                          {...props}
                        />
                      ),
                      ol: ({ ...props }) => (
                        <ol
                          className="list-decimal pl-4 mb-2 last:mb-0"
                          {...props}
                        />
                      ),
                      li: ({ ...props }) => (
                        <li className="mb-1 last:mb-0" {...props} />
                      ),
                      em: ({ ...props }) => (
                        <em className="italic" {...props} />
                      ),
                      code: ({
                        inline,
                        ...props
                      }: React.ComponentProps<"code"> & {
                        inline?: boolean;
                      }) =>
                        inline ? (
                          <code
                            className="bg-background/50 px-1.5 py-0.5 rounded text-[13px] font-mono"
                            {...props}
                          />
                        ) : (
                          <code
                            className="block bg-background/50 p-2.5 rounded-md text-[13px] font-mono my-2 overflow-x-auto border border-border/50"
                            {...props}
                          />
                        ),
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                </div>
                <span className="text-[10px] text-muted-foreground/50 mt-1 px-1">
                  {message.timestamp}
                  {message.isRead && message.role === "user" && (
                    <span className="ml-1 text-primary">
                      • {tCommon("Status.read")}
                    </span>
                  )}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function SpeakButton({
  isSpeaking,
  isLoading,
  onClick,
}: {
  isSpeaking: boolean;
  isLoading: boolean;
  onClick: () => void;
}) {
  const t = useTranslations("Support.chat");
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "ml-2 p-1.5 rounded-full transition-colors",
        isSpeaking
          ? "bg-primary/10 text-primary animate-pulse"
          : "text-muted-foreground/40 hover:text-primary hover:bg-primary/5",
      )}
      disabled={isLoading}
      title={isSpeaking ? t("stopSpeaking") : t("readAloud")}
    >
      {isLoading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : isSpeaking ? (
        <Volume2 className="h-3.5 w-3.5" />
      ) : (
        <Volume2 className="h-3.5 w-3.5" />
      )}
    </button>
  );
}
