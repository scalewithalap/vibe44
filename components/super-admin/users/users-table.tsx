/**
 * =============================================================================
 * USERS TABLE
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useState, useTransition } from "react";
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
  DropdownMenuSeparator,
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  MoreHorizontal,
  Search,
  Mail,
  Calendar,
  Copy,
  UserCog,
  Trash2,
  Shield,
  CornerDownLeft,
  Download,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { startImpersonationAction } from "@/app/actions/impersonation";
import { deleteUserAction } from "@/app/actions/super-admin/users";
import { useRouter } from "next/navigation";
import { useTranslations, useFormatter } from "next-intl";
import { getTierBadgeClasses } from "@/lib/config/pricing";
import { exportToCsv } from "@/lib/utils";

import type { AdminUser } from "@/app/actions/super-admin/users";

interface UsersTableProps {
  initialUsers: AdminUser[];
  currentAdminRole?: string; // Passed from page to prevent impersonating other super-admins if needed locally, though server checks too
}

/**
 * Users Table component.
 */
export function UsersTable({ initialUsers }: UsersTableProps) {
  const t = useTranslations("SuperAdmin.users");
  const tCommon = useTranslations("Common");
  const format = useFormatter();
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>(initialUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [impersonatingUserId, setImpersonatingUserId] = useState<string | null>(
    null,
  );
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredUsers = users.filter(
    (user) =>
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.fullName &&
        user.fullName.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  const handleCopyId = (userId: string) => {
    navigator.clipboard.writeText(userId);
    toast.success(t("table.copyIdSuccess"));
  };

  const handleImpersonate = () => {
    if (!impersonatingUserId) return;

    startTransition(async () => {
      const result = await startImpersonationAction(impersonatingUserId);
      if (result.success) {
        toast.success(t("table.impersonateSuccess"));
        router.push("/dashboard");
        router.refresh();
      } else {
        toast.error(t("table.impersonateError"));
        setImpersonatingUserId(null);
      }
    });
  };

  const selectedUser = users.find((u) => u.id === impersonatingUserId);
  const deletingUser = users.find((u) => u.id === deletingUserId);

  const handleDelete = () => {
    if (!deletingUserId) return;

    startTransition(async () => {
      const result = await deleteUserAction(deletingUserId);
      if (result.success) {
        toast.success(t("table.deleteSuccess"));
        setUsers((prev) => prev.filter((u) => u.id !== deletingUserId));
        setDeletingUserId(null);
      } else {
        toast.error(result.error || t("table.deleteError"));
        setDeletingUserId(null);
      }
    });
  };

  const handleExportCSV = () => {
    if (filteredUsers.length === 0) {
      toast.error(tCommon("noDataToExport") || "No data to export");
      return;
    }
    const headers = [
      "User ID",
      "Name",
      "Email",
      "Role",
      "Org Role",
      "Subscription Tier",
      "Joined Date"
    ];

    const rows = filteredUsers.map((user) => [
      user.id,
      user.fullName || "",
      user.email,
      user.role,
      user.orgRole || "",
      user.subscriptionTier || "free",
      user.createdAt ? new Date(user.createdAt).toISOString() : ""
    ]);

    exportToCsv(
      `users-export-${new Date().toISOString().split("T")[0]}.csv`,
      headers,
      rows,
    );
    toast.success(tCommon("exportSuccess") || "Export successful");
  };

  return (
    <>
      <Card className="border-border bg-background/50 backdrop-blur-2xl shadow-sm overflow-hidden">
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 space-y-0 pb-4">
          <div className="flex flex-col md:flex-row gap-4 items-center flex-1">
            <div className="relative w-full md:w-[300px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("searchPlaceholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background w-full"
              />
            </div>
            {searchQuery.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSearchQuery("")}
                className="text-muted-foreground hover:text-foreground h-10 px-3"
              >
                <X className="mr-2 h-4 w-4" />
                Clear
              </Button>
            )}
          </div>

          <div className="flex items-center gap-4 shrink-0">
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
            <TableRow className="hover:bg-transparent border-border/50">
              <TableHead className="text-left">
                {tCommon("Labels.user")}
              </TableHead>
              <TableHead className="text-left">
                {t("table.subscription")}
              </TableHead>
              <TableHead className="text-left">{t("table.role")}</TableHead>
              <TableHead className="text-left">{t("table.joined")}</TableHead>
              <TableHead className="text-center">
                {tCommon("Labels.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="h-24 text-center text-muted-foreground"
                >
                  {t("table.empty")}
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow
                  key={user.id}
                  className="hover:bg-muted/50 border-border/50 transition-colors"
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 border border-primary/30">
                        <AvatarImage src={user.avatarUrl || undefined} />
                        <AvatarFallback>
                          {user.fullName?.[0] || user.email[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="font-medium text-sm">
                          {user.fullName || t("table.unnamedUser")}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {user.email}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`capitalize ${getTierBadgeClasses(user.subscriptionTier || "")}`}
                    >
                      {user.subscriptionTier || tCommon("Roles.free")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`capitalize ${
                        user.role === "super-admin"
                          ? "border-amber-500/50 bg-amber-500/10 text-amber-600"
                          : user.orgRole === "owner"
                            ? "border-purple-500/50 bg-purple-500/10 text-purple-500"
                            : user.orgRole === "admin"
                              ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-500"
                              : user.orgRole === "member"
                                ? "border-sky-500/50 bg-sky-500/10 text-sky-500"
                                : "border-border/50 bg-muted/50 text-muted-foreground"
                      }`}
                    >
                      {user.role === "super-admin" && (
                        <Shield className="mr-1 h-3 w-3" />
                      )}
                      {user.role === "super-admin"
                        ? t("table.roleSuperAdmin")
                        : user.orgRole === "owner"
                          ? t("table.roleOwner")
                          : user.orgRole === "admin"
                            ? t("table.roleAdmin")
                            : user.orgRole === "member"
                              ? t("table.roleMember")
                              : t("table.roleSolo")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {user.createdAt
                        ? format.dateTime(new Date(user.createdAt), {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : tCommon("na")}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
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
                        <DropdownMenuItem
                          onClick={() => handleCopyId(user.id)}
                          className="cursor-pointer"
                        >
                          <Copy className="mr-0.5 h-4 w-4" />
                          {t("table.copyId")}
                        </DropdownMenuItem>
                        {user.role !== "super-admin" && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => setImpersonatingUserId(user.id)}
                              className="cursor-pointer"
                            >
                              <UserCog className="mr-0.5 h-4 w-4" />
                              {t("table.impersonate")}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              variant="destructive"
                              className="cursor-pointer"
                              onClick={() => {
                                setDeletingUserId(user.id);
                              }}
                            >
                              <Trash2 className="mr-0.5 h-4 w-4" />
                              <span>{tCommon("actions.delete")}</span>
                            </DropdownMenuItem>
                          </>
                        )}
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

      {/* Impersonation Confirmation Dialog */}
      <AlertDialog
        open={!!impersonatingUserId}
        onOpenChange={(open) => !open && setImpersonatingUserId(null)}
      >
        <AlertDialogContent
          className="bg-background/95 backdrop-blur-xl border-border"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !isPending) {
              e.preventDefault();
              handleImpersonate();
            }
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("table.impersonateConfirmTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("table.impersonateConfirmDesc", {
                email: selectedUser?.email || t("table.thisUser"),
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>
              {tCommon("cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleImpersonate();
              }}
              disabled={isPending}
              className="bg-amber-600 hover:bg-amber-700 focus:ring-amber-600"
            >
              {isPending ? (
                <>
                  {tCommon("saving")}
                  <span className="ml-0.5 animate-spin">⏳</span>
                </>
              ) : (
                <>
                  {tCommon("confirm")}
                  <CornerDownLeft strokeWidth={3} />
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete User Confirmation Dialog */}
      <AlertDialog
        open={!!deletingUserId}
        onOpenChange={(open) => !open && setDeletingUserId(null)}
      >
        <AlertDialogContent
          className="bg-background/95 backdrop-blur-xl border-border"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !isPending) {
              e.preventDefault();
              handleDelete();
            }
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{t("table.deleteConfirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("table.deleteConfirmDesc", {
                email: deletingUser?.email || t("table.thisUser"),
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>
              {tCommon("cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }}
              disabled={isPending}
              className="bg-destructive hover:bg-destructive/90 focus:ring-destructive"
            >
              {t("table.deleteUser")}
              {isPending && <span className="ml-1 animate-spin">⏳</span>}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
