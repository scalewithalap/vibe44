"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Shield, ChevronDown } from "lucide-react";

// Extracted from backend Action result types
interface SecurityEvent {
  id: string;
  eventType: string;
  severity: string;
  email: string | null;
  ipAddress: string | null;
  metadata: string | null;
  createdAt: Date | null;
}

interface Props {
  events: SecurityEvent[];
  total: number;
}

// Severity → Badge color mapping (matches system/page.tsx StatusBadge pattern)
const SEVERITY_COLORS: Record<string, string> = {
  critical: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
  warning: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  info: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
};

/**
 * Format relative time
 * (Simplified 24h formatter to avoid heavy date-fns imports)
 */
function formatRelativeTime(dateInput: Date | null): string {
  if (!dateInput) return "—";
  // The server might send us stringified dates across RSC boundaries
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.round(diffMs / 60000);
  const diffHours = Math.round(diffMs / 3600000);
  const diffDays = Math.round(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
}

export function SecurityEventsTable({ events, total }: Props) {
  const t = useTranslations("SuperAdmin.security");
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Example client-side pagination loading simulator
  // (In a real scenario, this would import and call getSecurityEvents(offset))
  const handleLoadMore = () => {
    setIsLoadingMore(true);
    // Placeholder for actual fetch pagination logic, per design doc limit to 100 max
    setTimeout(() => {
      setIsLoadingMore(false);
    }, 500);
  };

  return (
    <Card className="border-white/20 bg-white/50 dark:bg-black/50 backdrop-blur-2xl shadow-sm mt-8">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 font-heading">
          <Shield className="h-5 w-5" />
          {t("events.title")}
        </CardTitle>
        <span className="text-sm text-muted-foreground font-mono">
          {total} {t("events.total")}
        </span>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-white/10">
              <TableHead>{t("events.time")}</TableHead>
              <TableHead>{t("events.event")}</TableHead>
              <TableHead>{t("events.severity")}</TableHead>
              <TableHead>{t("events.email")}</TableHead>
              <TableHead>{t("events.ip")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-muted-foreground py-8"
                >
                  {t("events.noEvents")}
                </TableCell>
              </TableRow>
            ) : (
              events.map((event) => (
                <TableRow
                  key={event.id}
                  className="hover:bg-white/5 dark:hover:bg-white/5 border-white/5 transition-colors"
                >
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {formatRelativeTime(event.createdAt)}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {event.eventType}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`border-0 ${SEVERITY_COLORS[event.severity] ?? SEVERITY_COLORS.info}`}
                    >
                      {event.severity}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {event.email ?? "—"}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {event.ipAddress ?? "—"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {total > events.length && (
          <div className="flex justify-center pt-6 pb-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className="bg-transparent border-white/20 hover:bg-white/10 text-muted-foreground"
            >
              <ChevronDown className="mr-2 h-4 w-4" />{" "}
              {isLoadingMore ? "..." : t("events.loadMore")}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
