/**
 * =============================================================================
 * Super-Admin — Transactions Module
 * =============================================================================
 *
 * Provides a unified administrative dashboard for all platform transactions,
 * merging both recurring subscriptions and one-time purchases.
 * 
 * Includes aggregate statistics, client-side filtering by status and type,
 * global search across customer data, and standardized CSV export functionality.
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Receipt,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Search,
  ShoppingCart,
  CreditCard,
  DollarSign,
  ArrowRightCircle,
  XOctagon,
  Clock,
  Download,
  X,
} from "lucide-react";
import { exportToCsv } from "@/lib/utils";
import { toast } from "sonner";
import {
  getAdminTransactionsAction,
  getAdminTransactionStatsAction,
} from "@/app/actions/super-admin";
import { AdminPageShell } from "@/components/super-admin/common/page-shell";
import { AdminStatsCard } from "@/components/super-admin/common/stats-card";
import { useTranslations } from "next-intl";

type DynamicT = (key: string) => string;

interface AdminTransaction {
  id: string;
  type: "subscription" | "product_purchase";
  customerName: string | null;
  customerEmail: string;
  amount: number;
  currency: string;
  status: string;
  date: Date | null;
  provider: string;
  productName: string | null;
}

interface TransactionStats {
  totalTransactions: number;
  paidCompleted: number;
  failedRefunded: number;
  subscriptionCount: number;
  purchaseCount: number;
}

function StatusBadge({ status }: { status: string }) {
  const t = useTranslations("SuperAdmin.transactions.status");
  const variants: Record<
    string,
    "default" | "secondary" | "destructive" | "outline"
  > = {
    active: "default",
    paid: "default",
    succeeded: "default",
    failed: "destructive",
    refunded: "destructive",
    canceled: "destructive",
    past_due: "destructive",
    incomplete: "secondary",
    open: "secondary",
  };

  const icons: Record<string, React.ReactNode> = {
    active: <CheckCircle2 className="h-3 w-3" />,
    paid: <CheckCircle2 className="h-3 w-3" />,
    succeeded: <CheckCircle2 className="h-3 w-3" />,
    failed: <XCircle className="h-3 w-3" />,
    refunded: <ArrowRightCircle className="h-3 w-3" />,
    canceled: <XOctagon className="h-3 w-3" />,
    past_due: <AlertTriangle className="h-3 w-3" />,
    incomplete: <Clock className="h-3 w-3" />,
    open: <Clock className="h-3 w-3" />,
  };

  // Map backend status to our i18n keys if possible, or just capitalize
  const statusKey = status.toLowerCase();
  let label = status;
  try {
    label = (t as DynamicT)(statusKey);
  } catch {
    label = status.charAt(0).toUpperCase() + status.slice(1);
  }

  return (
    <Badge variant={variants[statusKey] || "outline"} className="gap-1">
      {icons[statusKey]}
      {label}
    </Badge>
  );
}

export default function TransactionsPage() {
  const t = useTranslations("SuperAdmin.transactions");
  const tCommon = useTranslations("Common");

  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [stats, setStats] = useState<TransactionStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [type, setType] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [search, setSearch] = useState<string>("");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const [transactionsResult, statsResult] = await Promise.all([
        getAdminTransactionsAction({
          type:
            type === "all"
              ? undefined
              : (type as "subscription" | "product_purchase"),
          status: status === "all" ? undefined : status,
          limit: 100,
        }),
        getAdminTransactionStatsAction(),
      ]);

      if (transactionsResult.success && transactionsResult.data) {
        // Filter client-side by search term (name/email)
        let txList = transactionsResult.data
          .transactions as unknown as AdminTransaction[];
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          txList = txList.filter(
            (tx) =>
              tx.customerName?.toLowerCase().includes(q) ||
              tx.customerEmail?.toLowerCase().includes(q),
          );
        }
        setTransactions(txList);
      } else {
        setError(t("table.empty"));
      }

      if (statsResult.success) {
        setStats(statsResult.data!);
      }
    } catch {
      setError(t("table.empty"));
    } finally {
      setLoading(false);
    }
  }, [type, status, search, t]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchData();
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [fetchData]);

  // Handle format currency
  const formatCurrency = (amount: number | null, currency: string | null) => {
    if (amount === null) return "-";
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency || "USD",
    }).format(amount / 100);
  };

  if (error && !transactions.length && !stats) {
    return (
      <AdminPageShell title={t("title")}>
        <Card className="border-destructive/50 bg-destructive/10 backdrop-blur-xl">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      </AdminPageShell>
    );
  }

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      toast.error(tCommon("noDataToExport") || "No data to export");
      return;
    }
    const headers = ["ID", "Customer Name", "Email", "Type", "Status", "Amount", "Currency", "Date", "Provider", "Product Name"];
    const rows = transactions.map(tx => [
      tx.id,
      tx.customerName || "",
      tx.customerEmail || "",
      tx.type,
      tx.status,
      tx.amount / 100, // Handle formatting or just float
      tx.currency.toUpperCase(),
      tx.date ? new Date(tx.date).toISOString() : "",
      tx.provider,
      tx.productName || ""
    ]);
    exportToCsv(`transactions_export_${new Date().toISOString().split("T")[0]}.csv`, headers, rows);
    toast.success(tCommon("exportSuccess") || "CSV export started");
  };

  return (
    <AdminPageShell
      title={t("title")}
      description={t("description")}
      headerAction={
        <Button variant="outline" onClick={fetchData} disabled={loading}>
          <RefreshCw
            className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          {tCommon("refresh")}
        </Button>
      }
    >
      {/* Stats Cards */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <AdminStatsCard
            title={t("stats.totalCount")}
            value={stats.totalTransactions}
            icon={Receipt}
            className="text-muted-foreground"
          />
          <AdminStatsCard
            title={t("stats.totalAmount")}
            value={stats.paidCompleted}
            icon={DollarSign}
            className="text-emerald-500"
          />
          <AdminStatsCard
            title={t("stats.subscriptionsCount")}
            value={stats.subscriptionCount}
            icon={CreditCard}
            className="text-blue-500"
          />
          <AdminStatsCard
            title={t("stats.purchasesCount")}
            value={stats.purchaseCount}
            icon={ShoppingCart}
            className="text-amber-500"
          />
        </div>
      )}

      {/* Table with Filters */}
      <Card className="border-border bg-background/50 backdrop-blur-2xl shadow-sm overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div className="flex flex-wrap items-center gap-4 w-full">
            {/* Search Bar */}
            <div className="relative md:w-[250px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("filters.searchPlaceholder")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-col gap-1.5">
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger className="w-[140px] bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background">
                    <SelectValue placeholder={t("filters.type")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("filters.allTypes")}</SelectItem>
                    <SelectItem value="subscription">
                      {t("types.subscription")}
                    </SelectItem>
                    <SelectItem value="product_purchase">
                      {t("types.purchase")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="w-[140px] bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background">
                    <SelectValue placeholder={t("filters.status")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("filters.allStatuses")}</SelectItem>
                    <SelectItem value="paid">{t("status.paid")}</SelectItem>
                    <SelectItem value="failed">{t("status.failed")}</SelectItem>
                    <SelectItem value="refunded">{t("status.refunded")}</SelectItem>
                    <SelectItem value="canceled">{t("status.canceled")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {(search !== "" || type !== "all" || status !== "all") && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSearch("");
                    setType("all");
                    setStatus("all");
                  }}
                  className="h-9 px-3 text-muted-foreground hover:text-foreground cursor-pointer transition-all hover:bg-white/5 font-medium"
                >
                  <X className="h-4 w-4 mr-2" />
                  {tCommon("clear")}
                </Button>
              )}
            </div>
          </div>

          <Button
            className="bg-background/80 hover:bg-background h-10 rounded-lg whitespace-nowrap ml-4"
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
          >
            <Download className="h-4 w-4 mr-2" />
            {tCommon("exportCSV") || "Export CSV"}
          </Button>
        </CardHeader>
        <div className="overflow-x-auto">
          {loading && transactions.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <span className="animate-spin text-3xl">⏳</span>
            </div>
          ) : transactions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/10">
                  <TableHead>{t("table.customer")}</TableHead>
                  <TableHead>{t("table.amount")}</TableHead>
                  <TableHead>{t("table.type")}</TableHead>
                  <TableHead>{t("table.status")}</TableHead>
                  <TableHead>{t("table.date")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => (
                  <TableRow key={tx.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {tx.customerName || t("table.unknownCustomer")}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {tx.customerEmail}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono">
                      {formatCurrency(tx.amount, tx.currency)}
                    </TableCell>
                    <TableCell>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Badge
                              variant="outline"
                              className="cursor-help capitalize"
                            >
                              {tx.type === "subscription"
                                ? t("types.subscription")
                                : t("types.purchase")}
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{tx.productName || "Unknown Product"}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={tx.status} />
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {tx.date ? new Date(tx.date).toLocaleString() : "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              {t("table.empty")}
            </div>
          )}
        </div>
      </Card>
    </AdminPageShell>
  );
}
