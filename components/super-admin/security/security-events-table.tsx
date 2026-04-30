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

import { exportToCsv } from "@/lib/utils";
import { Search, Download, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function SecurityEventsTable({ events, total }: Props) {
  const t = useTranslations("SuperAdmin.security");
  const tCommon = useTranslations("Common");
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      (event.email?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      (event.eventType?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      (event.ipAddress?.toLowerCase() || "").includes(searchQuery.toLowerCase());
    
    const matchesSeverity =
      severityFilter === "all" || event.severity === severityFilter;

    return matchesSearch && matchesSeverity;
  });

  const hasActiveFilters = searchQuery.length > 0 || severityFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setSeverityFilter("all");
  };

  const handleExportCSV = () => {
    if (filteredEvents.length === 0) {
      toast.error(tCommon("noDataToExport") || "No data to export");
      return;
    }
    const headers = [
      "Time",
      "Event Type",
      "Severity",
      "Email",
      "IP Address",
      "Metadata"
    ];

    const rows = filteredEvents.map((event) => [
      event.createdAt ? new Date(event.createdAt).toISOString() : "",
      event.eventType,
      event.severity,
      event.email || "",
      event.ipAddress || "",
      event.metadata || ""
    ]);

    exportToCsv(
      `security-events-export-${new Date().toISOString().split("T")[0]}.csv`,
      headers,
      rows,
    );
    toast.success(tCommon("exportSuccess") || "Export successful");
  };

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
    <Card className="border-border bg-background/50 backdrop-blur-2xl shadow-sm mt-8 overflow-hidden">
      <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 space-y-0 pb-4">
        <div className="flex flex-col md:flex-row gap-4 items-center flex-1">
          <div className="flex items-center gap-2 font-heading shrink-0 mr-4">
            <Shield className="h-5 w-5" />
            <CardTitle>{t("events.title")}</CardTitle>
          </div>
          
          <div className="relative w-full md:w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t("events.searchPlaceholder") || "Search events..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background w-full"
            />
          </div>
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-[180px] h-10 bg-background/80 border-muted-foreground/20 font-medium">
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severities</SelectItem>
              <SelectItem value="info">Info</SelectItem>
              <SelectItem value="warning">Warning</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
            </SelectContent>
          </Select>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-muted-foreground hover:text-foreground h-10 px-3"
            >
              <X className="mr-2 h-4 w-4" />
              Clear
            </Button>
          )}
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span className="text-sm text-muted-foreground font-mono">
            {total} {t("events.total")}
          </span>
          <Button
            className="bg-background/80 hover:bg-background h-10 rounded-lg shrink-0"
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
          >
            <Download className="h-4 w-4 mr-2" />
            {tCommon("exportCSV") || "Export CSV"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="border-border/50">
              <TableHead>{t("events.time")}</TableHead>
              <TableHead>{t("events.event")}</TableHead>
              <TableHead>{t("events.severity")}</TableHead>
              <TableHead>{t("events.email")}</TableHead>
              <TableHead>{t("events.ip")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEvents.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-muted-foreground py-8"
                >
                  {t("events.noEvents")}
                </TableCell>
              </TableRow>
            ) : (
              filteredEvents.map((event) => (
                <TableRow
                  key={event.id}
                  className="hover:bg-muted/50 border-border/50 transition-colors"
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
              className="bg-transparent border-border hover:bg-muted text-muted-foreground"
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
