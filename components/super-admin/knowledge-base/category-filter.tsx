/**
 * =============================================================================
 * CATEGORY FILTER
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Layers,
  HelpCircle,
  Box,
  CreditCard,
  Code,
  FolderOpen,
  LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";

export type KnowledgeCategory =
  | "general"
  | "faq"
  | "product"
  | "billing"
  | "technical";

interface CategoryFilterProps {
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
  counts: Record<string, number>;
}

const CATEGORIES: { id: KnowledgeCategory; label: string; icon: LucideIcon }[] =
  [
    { id: "general", label: "General", icon: Layers },
    { id: "faq", label: "FAQ", icon: HelpCircle },
    { id: "product", label: "Product", icon: Box },
    { id: "billing", label: "Billing", icon: CreditCard },
    { id: "technical", label: "Technical", icon: Code },
  ];

/**
 * Category Filter component.
 */
export function CategoryFilter({
  selectedCategory,
  onSelectCategory,
  counts,
}: CategoryFilterProps) {
  const t = useTranslations("SuperAdmin.knowledgeBase");
  const totalCount = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="flex flex-col gap-2 w-full md:w-64 shrink-0">
      <h3 className="text-sm font-heading font-bold text-muted-foreground uppercase tracking-wider mb-2 px-2">
        {t("filter.title")}
      </h3>

      <div className="flex flex-col gap-1">
        {/* All Documents Option */}
        <button
          onClick={() => onSelectCategory(null)}
          className={cn(
            "flex items-center justify-between w-full p-2 rounded-lg text-sm transition-all duration-200",
            selectedCategory === null
              ? "bg-primary/20 text-primary font-bold shadow-sm"
              : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
          )}
        >
          <div className="flex items-center gap-2">
            <FolderOpen className="w-4 h-4" />
            <span>{t("filter.allDocuments")}</span>
          </div>
          <Badge variant="secondary" className="bg-muted text-[10px] font-mono">
            {totalCount}
          </Badge>
        </button>

        {/* Category Options */}
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            onClick={() => onSelectCategory(category.id)}
            className={cn(
              "flex items-center justify-between w-full p-2.5 rounded-xl text-sm transition-all duration-200",
              selectedCategory === category.id
                ? "bg-primary/20 text-primary font-bold shadow-sm"
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
            )}
          >
            <div className="flex items-center gap-2">
              <category.icon className="w-4 h-4" />
              <span>{t(`categories.${category.id}`)}</span>
            </div>
            {counts[category.id] > 0 && (
              <Badge variant="secondary" className="bg-muted text-[10px] font-mono">
                {counts[category.id]}
              </Badge>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
