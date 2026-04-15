/**
 * =============================================================================
 * TICKET FILTERS
 * =============================================================================
 *
 * Client-side filter controls for the support tickets list.
 * Filters by status (open, resolved, pending) and priority (low, normal, high, urgent).
 * Uses URL search params so filters are shareable and persist across navigation.
 *
 * =============================================================================
 */

"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Search, Archive, Inbox } from "lucide-react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

// =============================================================================
// CONSTANTS
// =============================================================================

const STATUS_OPTIONS = [
  "open",
  "resolved",
  "pending",
  "closed",
  "waiting",
] as const;
const PRIORITY_OPTIONS = ["low", "normal", "high", "urgent"] as const;
const CATEGORY_OPTIONS = [
  "feature_request",
  "bug",
  "billing",
  "technical",
  "general",
] as const;

// =============================================================================
// COMPONENT
// =============================================================================

/**
 * @component TicketFilters
 * @description Inline filter controls for status and priority on the tickets page.
 */
export function TicketFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations("Support.tickets");

  const currentStatus = searchParams.get("status") ?? "";
  const currentPriority = searchParams.get("priority") ?? "";
  const currentCategory = searchParams.get("category") ?? "";
  const currentSearch = searchParams.get("search") ?? "";
  const isArchived = searchParams.get("archived") === "true";

  const hasActiveFilters =
    currentStatus ||
    currentPriority ||
    currentCategory ||
    currentSearch ||
    isArchived;

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value && value !== "all") {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`?${params.toString()}`);
    },
    [router, searchParams],
  );

  const clearFilters = useCallback(() => {
    router.push("?");
  }, [router]);

  // Local state for the search input to support AJAX/debounced search
  const [searchValue, setSearchValue] = useState(currentSearch);

  // Sync local state when URL params change externally (e.g. Clear Filters)
  useEffect(() => {
    setSearchValue(currentSearch);
  }, [currentSearch]);

  // Handle debounced search update
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchValue !== currentSearch) {
        updateFilter("search", searchValue);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [searchValue, currentSearch, updateFilter]);

  return (
    <div className="flex flex-wrap items-end gap-4 w-full">
      {/* Search Bar */}
      <div className="flex flex-col gap-1.5 w-full md:w-[280px]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("searchPlaceholder")}
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="pl-9 bg-white/5 border-white/10 backdrop-blur-lg h-10 focus:ring-1 focus:ring-white/20 transition-all font-medium hover:bg-white/10 cursor-pointer"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        {/* Status filter */}
        <div className="flex flex-col gap-1.5">
          <Select
            value={currentStatus || "all"}
            onValueChange={(v) => updateFilter("status", v)}
          >
            <SelectTrigger className="w-[130px] bg-white/5 border-white/10 backdrop-blur-lg h-10 text-sm cursor-pointer hover:bg-white/10 transition-all font-medium">
              <SelectValue placeholder={t("filterStatus")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="cursor-pointer font-medium">
                {t("filterStatus")} ({t("filterAll")})
              </SelectItem>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem
                  key={s}
                  value={s}
                  className="cursor-pointer font-medium"
                >
                  {t(`statusLabel.${s}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Priority filter */}
        <div className="flex flex-col gap-1.5">
          <Select
            value={currentPriority || "all"}
            onValueChange={(v) => updateFilter("priority", v)}
          >
            <SelectTrigger className="w-[130px] bg-white/5 border-white/10 backdrop-blur-lg h-10 text-sm cursor-pointer hover:bg-white/10 transition-all font-medium">
              <SelectValue placeholder={t("filterPriority")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="cursor-pointer font-medium">
                {t("filterPriority")} ({t("filterAll")})
              </SelectItem>
              {PRIORITY_OPTIONS.map((p) => (
                <SelectItem
                  key={p}
                  value={p}
                  className="cursor-pointer font-medium"
                >
                  {t(`priorityLabel.${p}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Category filter */}
        <div className="flex flex-col gap-1.5">
          <Select
            value={currentCategory || "all"}
            onValueChange={(v) => updateFilter("category", v)}
          >
            <SelectTrigger className="w-[140px] bg-white/5 border-white/10 backdrop-blur-lg h-10 text-sm cursor-pointer hover:bg-white/10 transition-all font-medium">
              <SelectValue placeholder={t("filterCategory")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="cursor-pointer font-medium">
                {t("filterCategory")} ({t("filterAll")})
              </SelectItem>
              {CATEGORY_OPTIONS.map((c) => (
                <SelectItem
                  key={c}
                  value={c}
                  className="cursor-pointer font-medium"
                >
                  {t(`categoryLabels.${c}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Archived Toggle */}
        <div className="flex flex-col gap-1.5">
          <Button
            variant="outline"
            onClick={() => updateFilter("archived", isArchived ? "" : "true")}
            className={`h-10 border-white/10 cursor-pointer transition-all backdrop-blur-lg font-medium ${
              isArchived
                ? "bg-amber-700/10 text-amber-700 border-amber-700/50 hover:bg-amber-700/10"
                : "bg-white/5 hover:bg-white/10"
            }`}
          >
            {isArchived ? (
              <>
                <Inbox className="h-4 w-4" />
                {t("hideArchived")}
              </>
            ) : (
              <>
                <Archive className="h-4 w-4" />
                {t("showArchived")}
              </>
            )}
          </Button>
        </div>

        {/* Clear filters button */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            onClick={clearFilters}
            className="h-9 px-3 text-muted-foreground hover:text-foreground cursor-pointer transition-all hover:bg-white/5 font-medium"
          >
            <X className="h-4 w-4" />
            {t("filterClear")}
          </Button>
        )}
      </div>
    </div>
  );
}
