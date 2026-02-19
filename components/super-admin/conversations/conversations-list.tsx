/**
 * =============================================================================
 * CONVERSATIONS LIST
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

// =============================================================================
// TYPES
// =============================================================================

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

interface ConversationsListProps {
  /** List of conversations/tickets to display */
  conversations: Conversation[];
  /** Loading state */
  loading?: boolean;
  /** Callback when a conversation is selected */
  onSelectConversation: (id: string) => void;
  /** Currently selected conversation ID */
  selectedId?: string;
}

/**
 * Get initials from name or email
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
 * @component ConversationsList
 * @description Sidebar list of active support tickets/conversations. Displays unread counts and status indicators.
 *
 * Features:
 * - **Avatar Display**: Shows user's Supabase avatar
 * - **Email Display**: Shows user's email address
 * - **Inbox View**: Shows active conversations
 * - **Unread Badges**: Visual indicators for new messages
 * - **Selection State**: Highlights active conversation
 */
export function ConversationsList({
  conversations,
  loading = false,
  onSelectConversation,
  selectedId,
}: ConversationsListProps) {
  const t = useTranslations("SuperAdmin");
  const openCount = conversations.filter((c) => c.status === "open").length;

  return (
    <div className="flex flex-col h-[600px] rounded-xl border border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm overflow-hidden">
      <div className="p-4 border-b border-white/10 flex justify-between items-center">
        <h3 className="font-bold font-heading">
          {t("conversations.inboxTitle")}
        </h3>
        <Badge
          variant="secondary"
          className="bg-primary/10 text-primary hover:bg-primary/20"
        >
          {t("conversations.openStatus", { count: openCount })}
        </Badge>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="flex flex-col gap-1 p-2">
          {loading ? (
            // Skeleton loaders
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="p-3 space-y-2">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-24 mb-1" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
                <Skeleton className="h-3 w-full" />
              </div>
            ))
          ) : conversations.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              {t("conversations.emptyInbox")}
            </div>
          ) : (
            conversations.map((chat) => (
              <button
                key={chat.id}
                onClick={() => onSelectConversation(chat.id)}
                className={cn(
                  "flex items-start gap-3 rounded-lg border p-3 text-left text-sm transition-all hover:bg-accent",
                  selectedId === chat.id || chat.unread > 0
                    ? "bg-accent border-primary/20"
                    : "border-transparent",
                )}
              >
                {/* Avatar */}
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarImage
                    src={chat.avatarUrl || undefined}
                    alt={chat.user}
                  />
                  <AvatarFallback>
                    {getInitials(chat.user, chat.email)}
                  </AvatarFallback>
                </Avatar>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold truncate">
                        {chat.user}
                      </span>
                      {chat.unread > 0 && (
                        <span className="flex h-2 w-2 rounded-full bg-blue-600 shrink-0" />
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {chat.time}
                    </span>
                  </div>
                  {chat.email && (
                    <div className="text-xs text-muted-foreground truncate">
                      {chat.email}
                    </div>
                  )}
                  <div className="text-xs font-medium text-foreground/70 truncate mt-1">
                    {chat.preview}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
