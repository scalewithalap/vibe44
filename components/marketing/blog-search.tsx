/**
 * =============================================================================
 * BLOG SEARCH
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { BlogCard } from "@/components/blog/blog-card";
import { m, AnimatePresence } from "motion/react";
import type { BlogPost, BlogCategory } from "@/lib/blog";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

interface BlogSearchProps {
  posts: BlogPost[];
  categories: BlogCategory[];
}

/**
 * Blog Search component.
 */
export function BlogSearch({ posts, categories }: BlogSearchProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState("all");
  const t = useTranslations("Blog");

  const filteredPosts = React.useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch =
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        activeCategory === "all" || post.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [posts, searchQuery, activeCategory]);

  // Build tabs from DB categories with "All Articles" prepended
  const tabs = React.useMemo(() => {
    const allTab = { id: "all", label: t("allArticles"), icon: "📄" };
    const dbTabs = categories.map((cat) => ({
      id: cat.slug,
      label: cat.name,
      icon: cat.icon || "📄",
    }));
    return [allTab, ...dbTabs];
  }, [categories, t]);

  return (
    <div className="space-y-12">
      {/* Controls Container */}
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-[320px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder={t("searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-muted/30 border-white/10 focus-visible:ring-primary/20 transition-all rounded-lg"
          />
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 border",
                activeCategory === cat.id
                  ? "bg-primary/10 border-primary/20 text-primary"
                  : "bg-background border-border hover:bg-muted text-muted-foreground",
              )}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Posts Grid */}
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filteredPosts.map((post) => (
            <m.div
              key={post.slug}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <BlogCard post={post} />
            </m.div>
          ))}
        </AnimatePresence>

        {filteredPosts.length === 0 && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="col-span-full text-center py-20 text-muted-foreground"
          >
            {t("noPostsFound")}
          </m.div>
        )}
      </div>
    </div>
  );
}
