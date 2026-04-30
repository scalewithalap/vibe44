/**
 * =============================================================================
 * AFFILIATES CLIENT
 * =============================================================================
 *
 * Utility module.
 *
 * =============================================================================
 */

"use client";

import { useState } from "react";
import { m } from "motion/react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Check,
  X,
  DollarSign,
  Users,
  Ban,
  Search,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import { exportToCsv } from "@/lib/utils";
import {
  approveAffiliate,
  rejectAffiliate,
  processAffiliatePayout,
} from "@/app/actions/super-admin";
import { useTranslations } from "next-intl";

/** Narrow type for dynamic translation keys (template literals not inferrable at compile time). */
type DynamicT = (key: string) => string;

type Application = {
  id: string;
  userId: string;
  email: string | null;
  fullName: string | null;
  code: string;
  status: string | null;
  applicationNote: string | null;
  payoutMethod: string | null;
  payoutEmail: string | null;
  createdAt: string | null;
};

type Payout = {
  id: string;
  affiliateEmail: string | null;
  amount: number;
  status: string | null;
  paymentMethod: string | null;
  paymentDetails: string | null;
  requestedAt: string | null;
};

interface AdminAffiliateClientProps {
  initialApplications: Application[];
  initialPayouts: Payout[];
}

/**
 * Admin Affiliate Client component.
 */
export function AdminAffiliateClient({
  initialApplications,
  initialPayouts,
}: AdminAffiliateClientProps) {
  const t = useTranslations("SuperAdmin.affiliates");
  const tCommon = useTranslations("Common");
  const [applications, setApplications] =
    useState<Application[]>(initialApplications);
  const [payouts, setPayouts] = useState<Payout[]>(initialPayouts);
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());

  // Modal states
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [commissionRate, setCommissionRate] = useState("20");

  const [payoutModalOpen, setPayoutModalOpen] = useState(false);
  const [payoutId, setPayoutId] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState("");

  const [search, setSearch] = useState("");

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  const handleApprove = async () => {
    if (!approvingId) return;

    setProcessingIds((prev) => new Set(prev).add(approvingId));
    try {
      const parsed = parseInt(commissionRate, 10);
      if (isNaN(parsed) || parsed < 0 || parsed > 100) {
        toast.error(t("applications.toast.invalidRate"));
        return;
      }
      const result = await approveAffiliate(approvingId, parsed);
      if (result.success) {
        toast.success(t("applications.toast.approved"));
        setApplications((prev) =>
          prev.map((a) =>
            a.id === approvingId ? { ...a, status: "approved" } : a,
          ),
        );
      } else {
        toast.error(result.error || t("applications.toast.error"));
      }
    } catch {
      toast.error(tCommon("errorGeneric"));
    } finally {
      setProcessingIds((prev) => {
        const next = new Set(prev);
        next.delete(approvingId);
        return next;
      });
      setApproveModalOpen(false);
      setApprovingId(null);
    }
  };

  const handleReject = async () => {
    if (!rejectingId) return;

    setProcessingIds((prev) => new Set(prev).add(rejectingId));
    try {
      const result = await rejectAffiliate(
        rejectingId,
        rejectReason || undefined,
      );
      if (result.success) {
        toast.success(t("applications.toast.rejected"));
        setApplications((prev) =>
          prev.map((a) =>
            a.id === rejectingId ? { ...a, status: "rejected" } : a,
          ),
        );
      } else {
        toast.error(result.error || t("applications.toast.error"));
      }
    } catch {
      toast.error(tCommon("errorGeneric"));
    } finally {
      setProcessingIds((prev) => {
        const next = new Set(prev);
        next.delete(rejectingId);
        return next;
      });
      setRejectModalOpen(false);
      setRejectingId(null);
    }
  };

  const handleProcessPayout = async () => {
    if (!payoutId) return;

    setProcessingIds((prev) => new Set(prev).add(payoutId));
    try {
      const result = await processAffiliatePayout(
        payoutId,
        transactionId || undefined,
      );
      if (result.success) {
        toast.success(t("payouts.toast.processed"));
        setPayouts((prev) => prev.filter((p) => p.id !== payoutId));
      } else {
        toast.error(result.error || t("payouts.toast.error"));
      }
    } catch {
      toast.error(tCommon("errorGeneric"));
    } finally {
      setProcessingIds((prev) => {
        const next = new Set(prev);
        next.delete(payoutId);
        return next;
      });
      setPayoutModalOpen(false);
      setPayoutId(null);
    }
  };

  const pendingApps = applications.filter((a) => a.status === "pending");
  const pendingPayoutsCount = payouts.length;

  const openApproveModal = (id: string) => {
    setApprovingId(id);
    setCommissionRate("20");
    setApproveModalOpen(true);
  };

  const openRejectModal = (id: string) => {
    setRejectingId(id);
    setRejectReason("");
    setRejectModalOpen(true);
  };

  const openPayoutModal = (id: string) => {
    setPayoutId(id);
    setTransactionId("");
    setPayoutModalOpen(true);
  };

  const exportApplications = (apps: Application[], name: string) => {
    if (apps.length === 0) {
      toast.error(tCommon("noDataToExport"));
      return;
    }
    const headers = [
      "ID",
      "User ID",
      "Full Name",
      "Email",
      "Code",
      "Status",
      "Payout Method",
      "Payout Email",
      "Note",
      "Created At",
    ];
    const rows = apps.map((app) => [
      app.id,
      app.userId,
      app.fullName || "",
      app.email || "",
      app.code,
      app.status || "",
      app.payoutMethod || "",
      app.payoutEmail || "",
      app.applicationNote || "",
      app.createdAt ? new Date(app.createdAt).toISOString() : "",
    ]);
    exportToCsv(
      `${name}_export_${new Date().toISOString().split("T")[0]}.csv`,
      headers,
      rows,
    );
    toast.success(tCommon("exportSuccess"));
  };

  const exportPayouts = (data: Payout[]) => {
    if (data.length === 0) {
      toast.error(tCommon("noDataToExport"));
      return;
    }
    const headers = [
      "ID",
      "Affiliate Email",
      "Amount",
      "Status",
      "Method",
      "Details",
      "Requested At",
    ];
    const rows = data.map((p) => [
      p.id,
      p.affiliateEmail || "",
      p.amount / 100,
      p.status || "",
      p.paymentMethod || "",
      p.paymentDetails || "",
      p.requestedAt ? new Date(p.requestedAt).toISOString() : "",
    ]);
    exportToCsv(
      `payouts_export_${new Date().toISOString().split("T")[0]}.csv`,
      headers,
      rows,
    );
    toast.success(tCommon("exportSuccess"));
  };

  const searchFilterApps = (apps: Application[]) =>
    apps.filter((a) => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        a.fullName?.toLowerCase().includes(q) ||
        a.email?.toLowerCase().includes(q) ||
        a.code.toLowerCase().includes(q) ||
        a.payoutEmail?.toLowerCase().includes(q) ||
        a.payoutMethod?.toLowerCase().includes(q)
      );
    });
  const filteredPendingApps = searchFilterApps(pendingApps);
  const filteredAllApps = searchFilterApps(applications);

  const searchFilterPayouts = (data: Payout[]) =>
    data.filter((p) => {
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        p.affiliateEmail?.toLowerCase().includes(q) ||
        p.paymentMethod?.toLowerCase().includes(q)
      );
    });
  const filteredPayouts = searchFilterPayouts(payouts);

  return (
    <m.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-4 md:space-y-6"
    >
      <m.div variants={itemVariants}>
        <h1 className="text-2xl md:text-3xl font-heading font-bold tracking-tight">
          {t("title")}
        </h1>
        <p className="text-muted-foreground font-body">{t("description")}</p>
      </m.div>

      {/* Stats */}
      <div className="grid gap-3 md:gap-4 md:grid-cols-3">
        <m.div variants={itemVariants}>
          <Card className="relative overflow-hidden border-border bg-background/50 hover:bg-muted/50 transition-all duration-500 backdrop-blur-2xl">
            <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-transparent to-transparent opacity-20 pointer-events-none" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium font-heading">
                {t("stats.total")}
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-2xl font-bold font-heading">
                {applications.filter((a) => a.status === "approved").length}
              </div>
            </CardContent>
          </Card>
        </m.div>

        <m.div variants={itemVariants}>
          <Card className="relative overflow-hidden border-border bg-background/50 hover:bg-muted/50 transition-all duration-500 backdrop-blur-2xl">
            <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-transparent to-transparent opacity-20 pointer-events-none" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium font-heading">
                {t("stats.pendingApps")}
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-2xl font-bold font-heading text-yellow-600">
                {pendingApps.length}
              </div>
            </CardContent>
          </Card>
        </m.div>

        <m.div variants={itemVariants}>
          <Card className="relative overflow-hidden border-border bg-background/50 hover:bg-muted/50 transition-all duration-500 backdrop-blur-2xl">
            <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-transparent to-transparent opacity-20 pointer-events-none" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium font-heading">
                {t("stats.pendingPayouts")}
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-2xl font-bold font-heading text-green-600">
                {pendingPayoutsCount}
              </div>
            </CardContent>
          </Card>
        </m.div>
      </div>

      {/* Tabs */}
      <m.div variants={itemVariants}>
        <Tabs
          defaultValue="applications"
          onValueChange={() => setSearch("")}
          className="space-y-4"
        >
          <TabsList className="bg-muted/50 border border-border">
            <TabsTrigger
              value="applications"
              className="data-[state=active]:bg-background/80"
            >
              {t("tabs.applications")}{" "}
              {pendingApps.length > 0 && `(${pendingApps.length})`}
            </TabsTrigger>
            <TabsTrigger
              value="payouts"
              className="data-[state=active]:bg-white/10"
            >
              {t("tabs.payouts")}{" "}
              {pendingPayoutsCount > 0 && `(${pendingPayoutsCount})`}
            </TabsTrigger>
            <TabsTrigger
              value="all"
              className="data-[state=active]:bg-background/80"
            >
              {t("tabs.all")}
            </TabsTrigger>
          </TabsList>

          {/* Applications Tab */}
          <TabsContent value="applications">
            <Card className="relative overflow-hidden border-border bg-background/50 backdrop-blur-2xl">
              <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-transparent to-transparent opacity-10 pointer-events-none" />
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0 relative z-10">
                <div>
                  <CardTitle className="font-heading">
                    {t("applications.title")}
                  </CardTitle>
                  <CardDescription className="font-body">
                    {t("applications.description")}
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative md:w-[250px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder={tCommon("search")}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-9 bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background"
                    />
                  </div>
                  {search !== "" && (
                    <Button
                      variant="ghost"
                      onClick={() => setSearch("")}
                      className="h-9 px-3 text-muted-foreground hover:text-foreground cursor-pointer transition-all hover:bg-white/5 font-medium"
                    >
                      <X className="h-4 w-4 mr-2" />
                      {tCommon("clear")}
                    </Button>
                  )}
                  <Button
                    className="bg-background/80 hover:bg-background h-10 rounded-lg whitespace-nowrap"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      exportApplications(
                        filteredPendingApps,
                        "pending_applications",
                      )
                    }
                  >
                    <Download className="h-4 w-4 mr-2" />
                    {tCommon("exportCSV")}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                {filteredPendingApps.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8 font-body">
                    {t("applications.empty")}
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent border-border/50">
                        <TableHead className="font-heading">
                          {tCommon("Labels.user")}
                        </TableHead>
                        <TableHead className="font-heading">
                          {t("applications.table.code")}
                        </TableHead>
                        <TableHead className="font-heading">
                          {t("applications.table.payout")}
                        </TableHead>
                        <TableHead className="font-heading">
                          {t("applications.table.note")}
                        </TableHead>
                        <TableHead className="font-heading">
                          {tCommon("Labels.date")}
                        </TableHead>
                        <TableHead className="font-heading">
                          {tCommon("Labels.actions")}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPendingApps.map((app) => (
                        <TableRow
                          key={app.id}
                          className="hover:bg-muted/50 border-border/50 transition-colors"
                        >
                          <TableCell>
                            <div>
                              <div className="font-medium font-heading">
                                {app.fullName || "—"}
                              </div>
                              <div className="text-sm text-muted-foreground font-body">
                                {app.email}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {app.code}
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="text-sm font-medium capitalize">
                                {app.payoutMethod || "—"}
                              </div>
                              <div className="text-xs text-muted-foreground font-mono">
                                {app.payoutEmail || "—"}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="max-w-[120px] sm:max-w-[200px] truncate font-body">
                            {app.applicationNote || "—"}
                          </TableCell>
                          <TableCell className="font-body text-sm">
                            {app.createdAt
                              ? new Date(app.createdAt).toLocaleDateString()
                              : "—"}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="bg-muted/30 border-border/50 hover:bg-muted/50"
                                onClick={() => openApproveModal(app.id)}
                                disabled={processingIds.has(app.id)}
                              >
                                {processingIds.has(app.id) ? (
                                  <span className="animate-spin">⏳</span>
                                ) : (
                                  <Check className="h-4 w-4" />
                                )}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="bg-muted/30 border-border/50 hover:bg-destructive/20 hover:text-destructive hover:border-destructive/30"
                                onClick={() => openRejectModal(app.id)}
                                disabled={processingIds.has(app.id)}
                              >
                                {processingIds.has(app.id) ? (
                                  <span className="animate-spin">⏳</span>
                                ) : (
                                  <X className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payouts Tab */}
          <TabsContent value="payouts">
            <Card className="relative overflow-hidden border-border bg-background/50 backdrop-blur-2xl">
              <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-transparent to-transparent opacity-10 pointer-events-none" />
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0 relative z-10">
                <div>
                  <CardTitle className="font-heading">
                    {t("payouts.title")}
                  </CardTitle>
                  <CardDescription className="font-body">
                    {t("payouts.description")}
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative md:w-[250px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder={tCommon("search")}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-9 bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background"
                    />
                  </div>
                  {search !== "" && (
                    <Button
                      variant="ghost"
                      onClick={() => setSearch("")}
                      className="h-9 px-3 text-muted-foreground hover:text-foreground cursor-pointer transition-all hover:bg-white/5 font-medium"
                    >
                      <X className="h-4 w-4 mr-2" />
                      {tCommon("clear")}
                    </Button>
                  )}
                  <Button
                    className="bg-background/80 hover:bg-background h-10 rounded-lg whitespace-nowrap"
                    variant="outline"
                    size="sm"
                    onClick={() => exportPayouts(filteredPayouts)}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    {tCommon("exportCSV")}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                {filteredPayouts.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8 font-body">
                    {t("payouts.empty")}
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent border-border/50">
                        <TableHead className="font-heading">
                          {t("payouts.table.affiliate")}
                        </TableHead>
                        <TableHead className="font-heading">
                          {tCommon("Labels.amount")}
                        </TableHead>
                        <TableHead className="font-heading">
                          {t("payouts.table.method")}
                        </TableHead>
                        <TableHead className="font-heading">
                          {t("payouts.table.details")}
                        </TableHead>
                        <TableHead className="font-heading">
                          {t("payouts.table.date")}
                        </TableHead>
                        <TableHead className="font-heading">
                          {t("payouts.table.action")}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPayouts.map((payout) => (
                        <TableRow
                          key={payout.id}
                          className="hover:bg-muted/50 border-border/50 transition-colors"
                        >
                          <TableCell className="font-body">
                            {payout.affiliateEmail}
                          </TableCell>
                          <TableCell className="font-medium font-mono text-green-500">
                            ${(payout.amount / 100).toFixed(2)}
                          </TableCell>
                          <TableCell className="font-body text-sm">
                            {payout.paymentMethod || "—"}
                          </TableCell>
                          <TableCell className="max-w-[100px] sm:max-w-[150px] truncate font-mono text-xs">
                            {payout.paymentDetails || "—"}
                          </TableCell>
                          <TableCell className="font-body text-sm">
                            {payout.requestedAt
                              ? new Date(
                                  payout.requestedAt,
                                ).toLocaleDateString()
                              : "—"}
                          </TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              className="bg-primary text-primary-foreground hover:bg-primary/90"
                              onClick={() => openPayoutModal(payout.id)}
                              disabled={processingIds.has(payout.id)}
                            >
                              {processingIds.has(payout.id) ? (
                                <span className="animate-spin">⏳</span>
                              ) : (
                                t("payouts.table.process")
                              )}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* All Affiliates Tab */}
          <TabsContent value="all">
            <Card className="relative overflow-hidden border-border bg-background/50 backdrop-blur-2xl">
              <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-transparent to-transparent opacity-10 pointer-events-none" />
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between space-y-4 sm:space-y-0 relative z-10">
                <div>
                  <CardTitle className="font-heading">
                    {t("all.title")}
                  </CardTitle>
                  <CardDescription className="font-body">
                    {t("all.description")}
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative md:w-[250px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder={tCommon("search")}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-9 bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background"
                    />
                  </div>
                  {search !== "" && (
                    <Button
                      variant="ghost"
                      onClick={() => setSearch("")}
                      className="h-9 px-3 text-muted-foreground hover:text-foreground cursor-pointer transition-all hover:bg-white/5 font-medium"
                    >
                      <X className="h-4 w-4 mr-2" />
                      {tCommon("clear")}
                    </Button>
                  )}
                  <Button
                    className="bg-background/80 hover:bg-background h-10 rounded-lg whitespace-nowrap"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      exportApplications(filteredAllApps, "all_applications")
                    }
                  >
                    <Download className="h-4 w-4 mr-2" />
                    {tCommon("exportCSV")}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent border-border/50">
                      <TableHead className="font-heading">
                        {tCommon("Labels.user")}
                      </TableHead>
                      <TableHead className="font-heading">
                        {t("all.table.code")}
                      </TableHead>
                      <TableHead className="font-heading">
                        {t("applications.table.payout")}
                      </TableHead>
                      <TableHead className="font-heading">
                        {tCommon("Labels.status")}
                      </TableHead>
                      <TableHead className="font-heading">
                        {t("all.table.created")}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAllApps.map((app) => (
                      <TableRow
                        key={app.id}
                        className="hover:bg-muted/50 border-border/50 transition-colors"
                      >
                        <TableCell>
                          <div>
                            <div className="font-medium font-heading">
                              {app.fullName || "—"}
                            </div>
                            <div className="text-sm text-muted-foreground font-body">
                              {app.email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {app.code}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="text-sm font-medium capitalize">
                              {app.payoutMethod || "—"}
                            </div>
                            <div className="text-xs text-muted-foreground font-mono">
                              {app.payoutEmail || "—"}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              app.status === "approved"
                                ? "default"
                                : app.status === "pending"
                                  ? "secondary"
                                  : app.status === "rejected"
                                    ? "destructive"
                                    : "outline"
                            }
                          >
                            {(t as DynamicT)(`status.${app.status}`)}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-body text-sm">
                          {app.createdAt
                            ? new Date(app.createdAt).toLocaleDateString()
                            : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </m.div>

      {/* Approve Modal */}
      <Dialog open={approveModalOpen} onOpenChange={setApproveModalOpen}>
        <DialogContent className="bg-background/95 backdrop-blur-xl border-border">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {t("modals.approve.title")}
            </DialogTitle>
            <DialogDescription className="font-body">
              {t("modals.approve.description")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="commission" className="font-body">
                {t("modals.approve.rateLabel")}
              </Label>
              <Input
                id="commission"
                type="number"
                min="1"
                max="100"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value)}
                className="bg-muted/50 border-border"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setApproveModalOpen(false)}
              className="bg-transparent border-border hover:bg-muted/50"
            >
              {tCommon("cancel")}
            </Button>
            <Button
              onClick={handleApprove}
              className="bg-primary hover:bg-primary/90"
            >
              <Check className="mr-2 h-4 w-4" />
              {t("modals.approve.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Modal */}
      <Dialog open={rejectModalOpen} onOpenChange={setRejectModalOpen}>
        <DialogContent className="bg-background/95 backdrop-blur-xl border-border">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {t("modals.reject.title")}
            </DialogTitle>
            <DialogDescription className="font-body">
              {t("modals.reject.description")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reason" className="font-body">
                {t("modals.reject.reasonLabel")}
              </Label>
              <Textarea
                id="reason"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder={t("modals.reject.placeholder")}
                className="bg-muted/50 border-border"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRejectModalOpen(false)}
              className="bg-transparent border-white/10 hover:bg-white/5"
            >
              {tCommon("cancel")}
            </Button>
            <Button variant="destructive" onClick={handleReject}>
              <Ban className="mr-2 h-4 w-4" />
              {t("modals.reject.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Process Payout Modal */}
      <Dialog open={payoutModalOpen} onOpenChange={setPayoutModalOpen}>
        <DialogContent className="bg-background/95 backdrop-blur-xl border-border">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {t("modals.payout.title")}
            </DialogTitle>
            <DialogDescription className="font-body">
              {t("modals.payout.description")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="txId" className="font-body">
                {t("modals.payout.txLabel")}
              </Label>
              <Input
                id="txId"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder={t("modals.payout.placeholder")}
                className="bg-white/5 border-white/10"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPayoutModalOpen(false)}
              className="bg-transparent border-white/10 hover:bg-white/5"
            >
              {tCommon("cancel")}
            </Button>
            <Button
              onClick={handleProcessPayout}
              className="bg-primary hover:bg-primary/90"
            >
              <DollarSign className="mr-2 h-4 w-4" />
              {t("modals.payout.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </m.div>
  );
}
