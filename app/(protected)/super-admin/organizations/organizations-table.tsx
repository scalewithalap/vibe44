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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
} from "lucide-react";
import { toast } from "sonner";
import { adminDeleteOrganization } from "@/app/actions/admin";
import { OrgDetailSheet } from "@/app/(protected)/super-admin/organizations/org-detail-sheet";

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

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-white/5 border-white/10 focus-visible:ring-indigo-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-white/10">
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
                  className="hover:bg-white/5 border-white/10 transition-colors"
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 border border-white/10 rounded-md">
                        <AvatarImage src={org.logoUrl || undefined} />
                        <AvatarFallback className="rounded-md">
                          {org.name[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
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
                      className={`capitalize ${
                        org.subscriptionTier === "pro"
                          ? "border-indigo-500/50 bg-indigo-500/10 text-indigo-500"
                          : org.subscriptionTier === "starter"
                            ? "border-blue-500/50 bg-blue-500/10 text-blue-500"
                            : "border-white/20 bg-white/5 text-muted-foreground"
                      }`}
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
                          <Copy className="mr-2 h-4 w-4" />
                          {t("table.copyId")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setSelectedOrgId(org.id)}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          {t("table.viewDetails")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setOrgToDelete(org.id)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          {tCommon("deleteOrganization")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog
        open={!!orgToDelete}
        onOpenChange={(open) => !open && setOrgToDelete(null)}
      >
        <AlertDialogContent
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
    </div>
  );
}
