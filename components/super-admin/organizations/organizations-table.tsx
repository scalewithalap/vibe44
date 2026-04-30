/**
 * =============================================================================
 * ORGANIZATIONS TABLE
 * =============================================================================
 *
 * Utility module.
 *
 * =============================================================================
 */

"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardContent } from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import {
  MoreHorizontal,
  Search,
  Calendar,
  Copy,
  Trash2,
  Users,
  Eye,
  CornerDownLeft,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import { adminDeleteOrganization } from "@/app/actions/super-admin";
import { OrgDetailSheet } from "@/components/super-admin/organizations/org-detail-sheet";

interface Organization {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  ownerName: string | null;
  ownerEmail: string | null;
  subscriptionTier: string | null;
  memberCount: number;
  seatCount: number | null;
  createdAt: string | null;
}

interface OrganizationsTableProps {
  initialOrgs: Organization[];
}

import { useTranslations } from "next-intl";
import { getTierBadgeClasses } from "@/lib/config/pricing";
import { exportToCsv } from "@/lib/utils";

/**
 * Organizations Table component.
 */
export function OrganizationsTable({ initialOrgs }: OrganizationsTableProps) {
  const t = useTranslations("SuperAdmin.organizations");
  const tCommon = useTranslations("Common");
  const [orgs, setOrgs] = useState<Organization[]>(initialOrgs);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [orgToDelete, setOrgToDelete] = useState<string | null>(null);
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);

  const filteredOrgs = orgs.filter(
    (org) =>
      org.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      org.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (org.ownerEmail &&
        org.ownerEmail.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    toast.success(t("table.idCopied"));
  };

  const handleDelete = async () => {
    if (!orgToDelete) return;

    setIsDeleting(true);
    try {
      const result = await adminDeleteOrganization(orgToDelete);
      if (result.success) {
        setOrgs((prev) => prev.filter((o) => o.id !== orgToDelete));
        toast.success(t("table.deleteSuccess"));
      } else {
        toast.error(result.error || t("table.deleteError"));
      }
    } catch {
      toast.error(t("table.deleteError"));
    } finally {
      setIsDeleting(false);
      setOrgToDelete(null);
    }
  };

  const handleExportCSV = () => {
    if (filteredOrgs.length === 0) {
      toast.error(tCommon("noDataToExport") || "No data to export");
      return;
    }
    const headers = [
      "ID",
      "Name",
      "Slug",
      "Owner Name",
      "Owner Email",
      "Subscription Tier",
      "Member Count",
      "Seat Count",
      "Created At"
    ];

    const rows = filteredOrgs.map((org) => [
      org.id,
      org.name,
      org.slug,
      org.ownerName || "",
      org.ownerEmail || "",
      org.subscriptionTier || "Free",
      org.memberCount,
      org.seatCount || "",
      org.createdAt ? new Date(org.createdAt).toISOString() : "",
    ]);

    exportToCsv(
      `organizations-export-${new Date().toISOString().split("T")[0]}.csv`,
      headers,
      rows,
    );
    toast.success(tCommon("exportSuccess") || "Export successful");
  };

  return (
    <>
      <Card className="border-border bg-background/50 backdrop-blur-2xl shadow-sm overflow-hidden">
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 space-y-0">
        <div className="relative w-full md:w-[300px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("searchPlaceholder") || "Search organizations..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background w-full"
          />
        </div>

        <Button
          className="bg-background/80 hover:bg-background h-10 rounded-lg shrink-0"
          variant="outline"
          size="sm"
          onClick={handleExportCSV}
        >
          <Download className="h-4 w-4 mr-2" />
          {tCommon("exportCSV") || "Export CSV"}
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/50">
              <TableHead>{t("table.organization")}</TableHead>
              <TableHead>{tCommon("Roles.owner")}</TableHead>
              <TableHead>{t("table.subscription")}</TableHead>
              <TableHead>{t("table.members")}</TableHead>
              <TableHead>{t("table.created")}</TableHead>
              <TableHead className="text-right">
                {tCommon("Labels.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrgs.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-24 text-center text-muted-foreground"
                >
                  {t("table.empty")}
                </TableCell>
              </TableRow>
            ) : (
              filteredOrgs.map((org) => (
                <TableRow
                  key={org.id}
                  className="hover:bg-muted/50 border-border/50 transition-colors"
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col">
                        <span className="font-medium text-sm">{org.name}</span>
                        <span className="text-xs text-muted-foreground">
                          /{org.slug}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm">
                        {org.ownerName || t("table.unknown")}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {org.ownerEmail}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`capitalize ${getTierBadgeClasses(org.subscriptionTier || "")}`}
                    >
                      {org.subscriptionTier || "Free"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm">
                      <Users className="h-3 w-3 text-muted-foreground" />
                      {org.memberCount}
                      {org.seatCount && org.seatCount > 1 && (
                        <span className="text-xs text-muted-foreground ml-1">
                          ({org.seatCount} {t("table.seats")})
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {org.createdAt
                        ? new Date(org.createdAt).toLocaleDateString()
                        : tCommon("na")}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 p-0"
                        >
                          <span className="sr-only">{tCommon("openMenu")}</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>
                          {tCommon("Labels.actions")}
                        </DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleCopyId(org.id)}>
                          <Copy className="mr-0.5 h-4 w-4" />
                          {t("table.copyId")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setSelectedOrgId(org.id)}
                        >
                          <Eye className="mr-0.5 h-4 w-4" />
                          {t("table.viewDetails")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          className="cursor-pointer"
                          onClick={() => setOrgToDelete(org.id)}
                        >
                          <Trash2 className="mr-0.5 h-4 w-4" />
                          <span>{tCommon("actions.delete")}</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>

      <AlertDialog
        open={!!orgToDelete}
        onOpenChange={(open) => !open && setOrgToDelete(null)}
      >
        <AlertDialogContent
          className="bg-background/95 backdrop-blur-xl border-border"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !isDeleting) {
              e.preventDefault();
              handleDelete();
            }
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{t("table.deleteConfirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("table.deleteConfirmDesc")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tCommon("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  {tCommon("deleting")}
                  <span className="ml-0.5 animate-spin">⏳</span>
                </>
              ) : (
                <>
                  {tCommon("deleteOrganization")}
                  <CornerDownLeft strokeWidth={3} />
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Detail Sheet */}
      <OrgDetailSheet
        orgId={selectedOrgId}
        open={!!selectedOrgId}
        onOpenChange={(open) => !open && setSelectedOrgId(null)}
      />
    </>
  );
}
