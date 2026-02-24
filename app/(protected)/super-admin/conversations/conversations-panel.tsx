/**
 * =============================================================================
 * CONVERSATIONS PANEL
 * =============================================================================
 *
 * Utility module.
 *
 * =============================================================================
 */

"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ConversationsList } from "@/components/super-admin/conversations/conversations-list";
import { ConversationViewer } from "@/components/super-admin/conversations/conversation-viewer";
import { MessageSquare } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

interface Conversation {
  id: string;
  user: string;
  email: string;
  avatarUrl: string | null;
  preview: string;
  time: string;
  unread: number;
  status: "open" | "resolved" | "pending";
}

interface ConversationDetail {
  id: string;
  user: string;
  email: string;
  avatarUrl: string | null;
  status: string;
  messages: Array<{
    id: string;
    role: "user" | "assistant";
    content: string;
  }>;
}

/**
 * Conversations Panel
 *
 * Fetches support tickets/AI conversations from backend and displays
 * them with the ConversationsList and ConversationViewer components.
 *
 * REAL-TIME: Subscribes to Supabase Realtime for live updates.
 */
export function ConversationsPanel() {
  const t = useTranslations("SuperAdmin.conversations.panel");
  const tCommon = useTranslations("Common");
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<ConversationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const selectedIdRef = useRef<string | null>(null);

  // Keep ref in sync with state for use in realtime callbacks
  useEffect(() => {
    selectedIdRef.current = selectedConversationId;
  }, [selectedConversationId]);

  // Fetch conversations list
  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/conversations");
      if (res.ok) {
        const data = await res.json();
        // Transform AI conversations to expected format
        const convos = data.conversations || [];
        const formatted: Conversation[] = convos.map(
          (conv: {
            id: string;
            user?: {
              fullName?: string;
              email?: string;
              avatarUrl?: string | null;
            };
            title?: string;
            summary?: string;
            lastMessageAt?: string;
            createdAt?: string;
            status?: string;
            messageCount?: number;
            lastUserMessage?: string;
          }) => ({
            id: conv.id,
            user:
              conv.user?.fullName || conv.user?.email || tCommon("unknownUser"),
            email: conv.user?.email || "",
            avatarUrl: conv.user?.avatarUrl || null,
            preview:
              conv.lastUserMessage ||
              conv.title ||
              conv.summary ||
              t("aiConversation"),
            time: formatTimeAgo(
              new Date(conv.lastMessageAt || conv.createdAt || Date.now()),
              t,
            ),
            unread: 0,
            status: (conv.status as "open" | "resolved" | "pending") || "open",
          }),
        );
        setConversations(formatted);
      }
    } catch (error) {
      console.error("Failed to load conversations:", error);
    } finally {
      setLoading(false);
    }
  }, [t, tCommon]);

  // Fetch conversation detail
  const fetchConversationDetail = useCallback(
    async (id: string) => {
      // Validate UUID format before making API call
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(id)) {
        toast.error(t("invalidId"));
        return;
      }
      try {
        const res = await fetch(`/api/admin/conversations/${id}`);
        if (res.ok) {
          const data = await res.json();
          setSelectedConversation({
            id: data.id,
            user:
              data.user?.fullName || data.user?.email || tCommon("unknownUser"),
            email: data.user?.email || "",
            avatarUrl: data.user?.avatarUrl || null,
            status: data.status || "active",
            messages:
              data.messages?.map(
                (m: { id: string; role: string; content: string }) => ({
                  id: m.id,
                  role: m.role as "user" | "assistant",
                  content: m.content,
                }),
              ) || [],
          });
        }
      } catch (error) {
        console.error("Failed to load conversation:", error);
      }
    },
    [t, tCommon],
  );

  // Initial fetch and Supabase Realtime subscription
  useEffect(() => {
    fetchConversations();

    const supabase = createClient();

    // Subscribe to broadcast channel for reliable real-time updates
    // This bypasses RLS complexity issues with postgres_changes
    const broadcastChannel = supabase
      .channel("admin-conversations-updates")
      .on("broadcast", { event: "new_conversation" }, (payload) => {
        console.log("[Admin] New conversation broadcast:", payload);
        fetchConversations();
      })
      .on("broadcast", { event: "new_message" }, (payload) => {
        console.log("[Admin] New message broadcast:", payload);
        fetchConversations();

        // If this message belongs to the currently selected conversation, refetch it
        const conversationId = payload.payload?.conversationId;
        if (selectedIdRef.current === conversationId) {
          fetchConversationDetail(conversationId);
        }
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          console.log("[Admin] Subscribed to broadcast channel");
        }
        if (status === "CHANNEL_ERROR") {
          console.error("[Admin] Failed to subscribe to broadcast channel");
        }
      });

    // Also subscribe to postgres_changes for DELETE events (fallback)
    const conversationsChannel = supabase
      .channel("admin-conversations-realtime")
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "ai_conversations",
        },
        (payload) => {
          console.log("[Admin] Conversation deleted:", payload.old);
          const deletedConv = payload.old as { id: string };

          // If the deleted conversation was selected, clear the viewer
          if (selectedIdRef.current === deletedConv.id) {
            setSelectedConversationId(null);
            setSelectedConversation(null);
          }

          // Refetch conversations list
          fetchConversations();
        },
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          console.log("[Admin] Subscribed to postgres_changes (DELETE)");
        }
      });

    return () => {
      supabase.removeChannel(broadcastChannel);
      supabase.removeChannel(conversationsChannel);
    };
  }, [fetchConversations, fetchConversationDetail]);

  // Handle selecting a conversation
  const handleSelectConversation = useCallback(
    async (id: string) => {
      setSelectedConversationId(id);
      setLoadingDetail(true);
      await fetchConversationDetail(id);
      setLoadingDetail(false);
    },
    [fetchConversationDetail],
  );

  return (
    <div className="grid md:grid-cols-2 gap-6 min-h-[600px]">
      {/* Conversations List */}
      <ConversationsList
        conversations={conversations}
        loading={loading}
        onSelectConversation={handleSelectConversation}
        selectedId={selectedConversationId || undefined}
      />

      {/* Conversation Detail */}
      {selectedConversationId ? (
        <ConversationViewer
          conversationId={selectedConversationId}
          conversation={
            loadingDetail ? undefined : selectedConversation || undefined
          }
          onBack={() => {
            setSelectedConversationId(null);
            setSelectedConversation(null);
          }}
          onStatusChange={() => {
            // Refresh could be triggered here
          }}
        />
      ) : (
        <div className="flex items-center justify-center border rounded-lg bg-muted/20">
          <div className="text-center text-muted-foreground">
            <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">{t("selectTitle")}</p>
            <p className="text-sm">{t("selectDesc")}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function formatTimeAgo(date: Date, t: (key: string) => string): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return t("justNow");
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  return `${diffDays}d`;
}
