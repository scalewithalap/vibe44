/**
 * =============================================================================
 * CHAT HOME
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight, MessageCircle, Search, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { config } from "@/lib/config";

interface ChatHomeProps {
  onStartNewChat: () => void;
  onResumeChat: (conversationId: string) => void;
  onDeleteChat: (conversationId: string) => void;
  userName?: string | null;
  recentConversations?: Array<{
    id: string;
    preview: string;
    status: "open" | "resolved" | "pending";
    date: string;
  }>;
}

/**
 * Chat Home component.
 */
export function ChatHome({
  onStartNewChat,
  onResumeChat,
  onDeleteChat,
  userName,
  recentConversations,
}: ChatHomeProps) {
  const t = useTranslations("Support.chat");
    const tCommon = useTranslations("Common");
  // Get first name from full name
  const firstName = userName?.split(" ")[0];
  return (
    <div className="flex flex-col h-full bg-background/50">
      {/* Hero Section */}
      <div className="relative overflow-hidden p-6 bg-linear-to-br from-indigo-500/10 via-purple-500/5 to-background border-b border-white/5">
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-2">
            <div className="flex -space-x-3 rtl:space-x-reverse">
              {[1, 2, 3].map((i) => (
                <Avatar
                  key={i}
                  className="border-2 border-background w-10 h-10 ring-2 ring-background/50"
                >
                  <AvatarImage
                    src={`https://i.pravatar.cc/100?img=${i + 10}`}
                  />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    S{i}
                  </AvatarFallback>
                </Avatar>
              ))}
            </div>
          </div>

          <h2 className="text-2xl font-bold tracking-tight mb-2 bg-clip-text bg-linear-to-r from-foreground to-foreground/70">
            {firstName
              ? t("welcomeUser", { name: firstName })
              : t("welcomeUserGeneric")}
          </h2>
          <p className="text-muted-foreground text-sm max-w-[260px]">
            {t("startConversationDesc")}
          </p>
        </div>

        {/* Decorative background blob */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Actions Grid */}
      <div className="flex-1 p-4 space-y-4">
        <div className="grid gap-3">
          <Button
            variant="outline"
            className="h-auto p-4 justify-start items-center gap-4 border-muted/40 hover:border-primary/20 hover:bg-primary/5 hover:shadow-md transition-all duration-300 group rounded-2xl relative overflow-hidden"
            onClick={onStartNewChat}
          >
            <div className="absolute inset-0 bg-linear-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div className="flex flex-col items-start gap-1 z-10">
              <span className="font-semibold text-base">{t("startChat")}</span>
              <span className="text-xs text-muted-foreground">
                {t("startChatDesc")}
              </span>
            </div>
            <ArrowRight className="ml-auto w-4 h-4 text-muted-foreground group-hover:translate-x-1 group-hover:text-primary transition-all" />
          </Button>

          <Link href="/docs" target="_blank">
            <Button
              variant="outline"
              className="w-full h-auto p-4 justify-start items-center gap-4 border-muted/40 hover:border-blue-500/20 hover:bg-blue-500/5 hover:shadow-md transition-all duration-300 group rounded-2xl relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-linear-to-r from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Search className="w-5 h-5" />
              </div>
              <div className="flex flex-col items-start gap-1 z-10">
                <span className="font-semibold text-base">
                  {t("searchHelp")}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t("searchHelpDesc")}
                </span>
              </div>
              <ArrowRight className="ml-auto w-4 h-4 text-muted-foreground group-hover:translate-x-1 group-hover:text-blue-500 transition-all" />
            </Button>
          </Link>
        </div>

        {/* Recent Conversations - Only show if there are real conversations */}
        {recentConversations && recentConversations.length > 0 && (
          <div className="mt-6">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">
              {t("recentConversations")}
            </h4>
            <div className="space-y-2">
              {recentConversations.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted/50 cursor-pointer transition-colors group"
                  onClick={() => onResumeChat(item.id)}
                >
                  <Avatar className="w-8 h-8 border border-primary/30 shrink-0">
                    <AvatarImage src="/bot-avatar.png" />
                    <AvatarFallback className="text-[10px] bg-primary/10">
                      AI
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium group-hover:text-primary transition-colors truncate">
                      {item.preview}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span
                        className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                          item.status === "resolved"
                            ? "bg-green-500/10 text-green-600"
                            : item.status === "open"
                              ? "bg-blue-500/10 text-blue-600"
                              : "bg-amber-500/10 text-amber-600"
                        }`}
                      >
                        {item.status === "open"
                          ? tCommon("Status.active")
                          : t(`statusLabel.${item.status}`)}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {item.date}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(item.id);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t flex items-center justify-center border-border/40 bg-muted/20">
        <p className="text-xs text-muted-foreground">
          <span>{t("poweredBy")} </span>
          <span className="font-semibold text-foreground">
            {config.app.shortName}
          </span>
        </p>
      </div>
    </div>
  );
}
