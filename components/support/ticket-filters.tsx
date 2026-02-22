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
import { useCallback } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";

// =============================================================================
// CONSTANTS
// =============================================================================

const STATUS_OPTIONS = ["open", "resolved", "pending"] as const;
const PRIORITY_OPTIONS = ["low", "normal", "high", "urgent"] as const;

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

  const hasActiveFilters = currentStatus || currentPriority;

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

  return (
    <div className="flex items-center gap-2">
      {/* Status filter */}
      <Select
        value={currentStatus || "all"}
        onValueChange={(v) => updateFilter("status", v)}
      >
        <SelectTrigger className="w-[140px] bg-white/5 border-white/10 backdrop-blur-lg text-sm">
          <SelectValue placeholder={t("filterStatus")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("filterAll")}</SelectItem>
          {STATUS_OPTIONS.map((s) => (
            <SelectItem key={s} value={s}>
              {t(`statusLabel.${s}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Priority filter */}
      <Select
        value={currentPriority || "all"}
        onValueChange={(v) => updateFilter("priority", v)}
      >
        <SelectTrigger className="w-[140px] bg-white/5 border-white/10 backdrop-blur-lg text-sm">
          <SelectValue placeholder={t("filterPriority")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("filterAll")}</SelectItem>
          {PRIORITY_OPTIONS.map((p) => (
            <SelectItem key={p} value={p}>
              {t(`priorityLabel.${p}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Clear filters button */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="h-9 px-2 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4 mr-1" />
          {t("filterClear")}
        </Button>
      )}
    </div>
  );
}
