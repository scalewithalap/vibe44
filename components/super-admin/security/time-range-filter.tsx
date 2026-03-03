"use client";

import { useTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function TimeRangeFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const t = useTranslations("SuperAdmin.security.timeRange");

  // Default to 24h if no range is provided
  const currentRange = searchParams.get("range") ?? "24h";

  const handleRangeChange = (value: string) => {
    // Prevent redundant navigations
    if (value === currentRange) return;

    startTransition(() => {
      const newParams = new URLSearchParams(searchParams.toString());
      if (value === "24h") {
        newParams.delete("range"); // Clean URL for default
      } else {
        newParams.set("range", value);
      }
      router.push(`${pathname}?${newParams.toString()}`);
    });
  };

  return (
    <Select
      value={currentRange}
      onValueChange={handleRangeChange}
      disabled={isPending}
    >
      <SelectTrigger className="w-[180px] bg-white/50 dark:bg-black/50 backdrop-blur-2xl">
        <SelectValue placeholder={t("24h")} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="24h">{t("24h")}</SelectItem>
        <SelectItem value="7d">{t("7d")}</SelectItem>
        <SelectItem value="30d">{t("30d")}</SelectItem>
      </SelectContent>
    </Select>
  );
}
