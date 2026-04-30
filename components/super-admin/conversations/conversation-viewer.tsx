/**
 * =============================================================================
 * CONVERSATION VIEWER
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

// =============================================================================
// IMPORTS
// =============================================================================
import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, MoreVertical, Phone, Video, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useTranslations } from "next-intl";
import { useCSRF } from "@/components/providers/csrf-provider";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

// =============================================================================
// TYPES
// =============================================================================

interface Message {
  id: number | string;
  role: "user" | "assistant";
  content: string;
}

interface Conversation {
  id: string;
  user: string;
  email: string;
  avatarUrl?: string | null;
  status: string;
  messages: Message[];
}

interface ConversationViewerProps {
  conversationId: string;
  /** Conversation data - must be fetched by parent component */
  conversation?: Conversation;
  onBack: () => void;
  onStatusChange: () => void;
  onSendMessage?: (message: string) => Promise<void>;
}

/**
 * Get user initials from name or email
 */
function getInitials(name: string, email?: string): string {
  if (name && name !== "Unknown User") {
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }
  if (email) {
    return email.slice(0, 2).toUpperCase();
  }
  return "??";
}

/**
 * @component ConversationViewer
 * @description Detailed view of a support conversation with message history.
 *
 * Features:
 * - **Supabase Realtime**: Bi-directional message sync between admin and user
 * - **Optimistic Updates**: Messages appear instantly while sending to backend
 * - **Chat Interface**: Familiar bubbles and input layout
 * - **Status Header**: Online indicators and contact actions
 */
export function ConversationViewer({
  conversationId,
  conversation,
  onBack,
  onSendMessage,
}: ConversationViewerProps) {
  const t = useTranslations("SuperAdmin.conversations");
  const tCommon = useTranslations("Common");
  const { csrfFetch } = useCSRF();
  const [inputValue, setInputValue] = React.useState("");
  const [isSending, setIsSending] = React.useState(false);
  const [localMessages, setLocalMessages] = React.useState<Message[]>([]);
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  // Sync local messages with prop data when conversation changes
  React.useEffect(() => {
    if (conversation?.messages) {
      setLocalMessages(conversation.messages);
    }
  }, [conversation?.messages]);

  // Supabase Realtime subscription for instant message sync
  React.useEffect(() => {
    if (!conversationId) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`admin-ai-messages-${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "ai_messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMsg = payload.new as {
            id: string;
            role: string;
            content: string;
            created_at: string;
          };

          // Skip init messages
          if (newMsg.content === "__INIT__") return;

          setLocalMessages((prev) => {
            // Check if message already exists (prevent duplicates from optimistic update)
            if (prev.some((m) => m.id === newMsg.id)) return prev;

            // Also check for temp IDs that match content (optimistic update case)
            const hasOptimistic = prev.some(
              (m) =>
                String(m.id).startsWith("temp-") &&
                m.content === newMsg.content &&
                m.role === newMsg.role,
            );

            if (hasOptimistic) {
              // Replace the temp message with the real one
              return prev.map((m) =>
                String(m.id).startsWith("temp-") &&
                m.content === newMsg.content &&
                m.role === newMsg.role
                  ? { ...m, id: newMsg.id }
                  : m,
              );
            }

            // Add new message
            return [
              ...prev,
              {
                id: newMsg.id,
                role: newMsg.role as "user" | "assistant",
                content: newMsg.content,
              },
            ];
          });
        },
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [conversationId]);

  // Scroll to bottom when messages change
  React.useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [localMessages]);

  // Handle sending a message with optimistic update
  const handleSend = React.useCallback(async () => {
    if (!inputValue.trim() || isSending) return;

    const message = inputValue.trim();
    const tempId = `temp-${Date.now()}`;

    // Optimistic update - add message immediately
    setLocalMessages((prev) => [
      ...prev,
      {
        id: tempId,
        role: "assistant" as const,
        content: message,
      },
    ]);

    setInputValue("");
    setIsSending(true);

    try {
      if (onSendMessage) {
        await onSendMessage(message);
      } else {
        // POST to admin reply endpoint
        const res = await csrfFetch(
          `/api/super-admin/conversations/${conversationId}/reply`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: message }),
          },
        );

        if (!res.ok) {
          log.error("Failed to send message");
          captureError(new Error("Failed to send message"), "conversation_message_send_failed");
          // Remove optimistic message on failure
          setLocalMessages((prev) => prev.filter((m) => m.id !== tempId));
          setInputValue(message);
        }
      }
    } catch (error) {
      log.error("Error sending message:", error);
      captureError(error, "conversation_message_send_error");
      // Remove optimistic message on error
      setLocalMessages((prev) => prev.filter((m) => m.id !== tempId));
      setInputValue(message);
    } finally {
      setIsSending(false);
    }
  }, [inputValue, isSending, conversationId, onSendMessage, csrfFetch]);

  // Handle Enter key to send
  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  // If no conversation provided, show placeholder
  if (!conversation) {
    return (
      <div className="flex flex-col h-[600px] rounded-xl border border-border bg-background/50 backdrop-blur-xl shadow-sm overflow-hidden items-center justify-center">
        <p className="text-muted-foreground">{t("noSelection")}</p>
      </div>
    );
  }

  // Generate avatar URL - prefer Supabase avatar, fallback to Gravatar-style
  const avatarUrl = conversation.avatarUrl || null;
  const initials = getInitials(conversation.user, conversation.email);

  return (
    <div className="flex flex-col h-[600px] rounded-xl border border-border bg-background/50 backdrop-blur-xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex h-14 items-center justify-between border-b border-border px-4 bg-muted/30">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="md:hidden h-8 w-8"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Avatar className="h-8 w-8">
            <AvatarImage src={avatarUrl || undefined} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div>
            <div className="text-sm font-medium">{conversation.user}</div>
            <div className="text-xs text-green-500 flex items-center gap-1">
              <span className="block h-1.5 w-1.5 rounded-full bg-green-500" />
              {tCommon("online")}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Phone className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Video className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4" ref={scrollAreaRef}>
        <div className="space-y-4">
          {localMessages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex w-full",
                msg.role === "user" ? "justify-start" : "justify-end",
              )}
            >
              {msg.role === "user" && (
                <Avatar className="h-6 w-6 mr-2 shrink-0">
                  <AvatarImage src={avatarUrl || undefined} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
              )}
              <div
                className={cn(
                  "rounded-2xl px-4 py-2 text-sm shadow-sm max-w-[80%]",
                  msg.role === "user"
                    ? "rounded-bl-none bg-muted"
                    : "rounded-br-none bg-primary text-primary-foreground",
                  String(msg.id).startsWith("temp-") && "opacity-70",
                )}
              >
                {msg.content}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border bg-muted/30">
        <div className="flex items-center gap-2">
          <Input
            placeholder={tCommon("inputPlaceholder")}
            className="flex-1 bg-muted/50 border-border focus-visible:ring-indigo-500"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSending}
          />
          <Button
            size="icon"
            className="bg-indigo-600 hover:bg-indigo-700"
            onClick={handleSend}
            disabled={isSending || !inputValue.trim()}
          >
            {isSending ? (
              <span className="h-4 w-4 animate-spin flex items-center justify-center">
                ⏳
              </span>
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
