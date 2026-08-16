/**
 * =============================================================================
 * DOCUMENT CARD
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { m } from "motion/react";
import { formatDistanceToNow } from "date-fns";
import {
  MoreHorizontal,
  Edit3,
  Trash2,
  Power,
  PowerOff,
  FileText,
} from "lucide-react";
import { KnowledgeBaseDoc } from "@/lib/db/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

interface DocumentCardProps {
  doc: KnowledgeBaseDoc;
  onEdit: (doc: KnowledgeBaseDoc) => void;
  onDelete: (doc: KnowledgeBaseDoc) => void;
  onToggleActive: (doc: KnowledgeBaseDoc) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  general: "bg-slate-500/10 text-slate-500 border-slate-500/20",
  faq: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  product: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  billing: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  technical: "bg-orange-500/10 text-orange-500 border-orange-500/20",
};

/**
 * Document Card component.
 */
export function DocumentCard({
  doc,
  onEdit,
  onDelete,
  onToggleActive,
}: DocumentCardProps) {
  const t = useTranslations("SuperAdmin.knowledgeBase");
    const tCommon = useTranslations("Common");
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <m.div
      variants={itemVariants}
      className={cn(
        "group relative flex flex-col p-5 rounded-2xl border transition-all duration-300",
        "bg-background/80 glass-morphism border-border",
        "hover:bg-muted/50 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5",
        !doc.isActive && "opacity-60 grayscale-[0.5]",
      )}
      whileHover={{ scale: 1.01 }}
      layoutId={`doc-${doc.id}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <Badge
          className={cn(
            "font-mono uppercase text-[10px] tracking-wider",
            CATEGORY_COLORS[doc.category || "general"] ||
              CATEGORY_COLORS.general,
          )}
          variant="outline"
        >
          {t(`categories.${doc.category || "general"}`)}
        </Badge>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
            >
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-48 backdrop-blur-xl bg-popover/90 border-border"
          >
            <DropdownMenuLabel>{tCommon("Labels.actions")}</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => onEdit(doc)}>
              <Edit3 className="w-4 h-4 mr-2" /> {tCommon("edit")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onToggleActive(doc)}>
              {doc.isActive ? (
                <>
                  <PowerOff className="w-4 h-4 mr-2" /> {t("card.deactivate")}
                </>
              ) : (
                <>
                  <Power className="w-4 h-4 mr-2" /> {t("card.activate")}
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem
              onClick={() => onDelete(doc)}
              className="text-red-500 focus:text-red-500 focus:bg-red-500/10"
            >
              <Trash2 className="w-4 h-4 mr-2" /> {tCommon("delete")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Content */}
      <div className="flex-1 mb-4">
        <div className="flex items-center gap-2 mb-2">
          {!doc.isActive && (
            <Badge variant="destructive" className="h-5 px-1.5 text-[10px]">
              {t("card.inactiveBadge")}
            </Badge>
          )}
          <h3 className="font-heading font-bold text-lg leading-tight text-foreground">
            {doc.title}
          </h3>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
          {doc.content}
        </p>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto pt-3 border-t border-border/50">
        <div className="flex items-center gap-1.5">
          <FileText className="w-3 h-3" />
          <span>{t("card.chars", { count: doc.content.length })}</span>
        </div>
        <span>
          {doc.updatedAt
            ? t("card.updatedPrefix", {
                time: formatDistanceToNow(new Date(doc.updatedAt), {
                  addSuffix: true,
                }),
              })
            : t("card.justNow")}
        </span>
      </div>
    </m.div>
  );
}
