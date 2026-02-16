/**
 * =============================================================================
 * CHAT SEARCH
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Search, FileText, ChevronRight, Loader2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTranslations } from "next-intl";

interface ChatSearchProps {
  onArticleClick: (articleId: string) => void;
}

/**
 * Chat Search component.
 */
export function ChatSearch({ onArticleClick }: ChatSearchProps) {
  const t = useTranslations("Support.search");
  const [query, setQuery] = React.useState("");
  const [isLoading] = React.useState(false);

  // Mock search results for now
  const results = [
    { id: "1", title: "How to setup API keys", category: "Authentication" },
    { id: "2", title: "Billing and subscription tiers", category: "Billing" },
    { id: "3", title: "Deploying AI Agents", category: "Agents" },
  ].filter((r) => r.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="flex flex-col h-full bg-background/50">
      <div className="p-4 border-b border-border/40 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("placeholder")}
            className="pl-9 bg-background/50 border-border/50 focus-visible:ring-primary/20"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        {isLoading ? (
          <div className="flex justify-center p-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-2">
            {results.length > 0 ? (
              results.map((article) => (
                <button
                  key={article.id}
                  onClick={() => onArticleClick(article.id)}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 transition-all text-left group border border-transparent hover:border-border/30"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium group-hover:text-primary transition-colors">
                        {article.title}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {article.category}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                </button>
              ))
            ) : (
              <div className="text-center py-12 text-muted-foreground text-sm">
                {t("noResults", { query })}
              </div>
            )}

            {/* Suggested Categories */}
            {query === "" && (
              <div className="pt-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">
                  {t("popularTopics")}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {["gettingStarted", "api", "billing", "account"].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 bg-muted/30 border border-border/30 rounded-full text-xs cursor-pointer hover:bg-muted/80 transition-colors"
                      >
                        {t(`topics.${tag}`)}
                      </span>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
