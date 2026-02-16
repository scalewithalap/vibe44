/**
 * =============================================================================
 * DATE RANGE PICKER
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";
import { addDays } from "date-fns";
import { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

/**
 * @component CalendarDateRangePicker
 * @description A popover component for selecting date ranges. Uses `react-day-picker` and `next-intl` for localized formatting.
 *
 * Features:
 * - **Presets**: Defaults to specific ranges (currently hardcoded to mock data range).
 * - **Responsive**: Fits within popover content.
 *
 * @prop {string} className - Optional className
 */

import { useTranslations, useFormatter } from "next-intl";

/**
 * Calendar Date Range Picker component.
 */
export function CalendarDateRangePicker({
  className,
}: React.HTMLAttributes<HTMLDivElement>) {
  const t = useTranslations("Dashboard.Components.datePicker");
  const format = useFormatter();

  const [date, setDate] = React.useState<DateRange | undefined>({
    from: new Date(2024, 0, 20),
    to: addDays(new Date(2024, 0, 20), 20),
  });

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            size="sm"
            className={cn(
              "w-[260px] justify-start text-left font-body bg-white/50 dark:bg-black/50 backdrop-blur-sm border-white/10",
              !date && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format.dateTime(date.from, {
                    month: "short",
                    day: "2-digit",
                    year: "numeric",
                  })}{" "}
                  -{" "}
                  {format.dateTime(date.to, {
                    month: "short",
                    day: "2-digit",
                    year: "numeric",
                  })}
                </>
              ) : (
                format.dateTime(date.from, {
                  month: "short",
                  day: "2-digit",
                  year: "numeric",
                })
              )
            ) : (
              <span>{t("pickDate")}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            onSelect={setDate}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
