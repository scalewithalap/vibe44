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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  MoreHorizontal,
  Search,
  Mail,
  Calendar,
  Copy,
  UserCog,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { startImpersonationAction } from "@/app/actions/impersonation";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

interface User {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  subscriptionTier: string | null;
  role?: string | null;
  createdAt: string | null;
}

interface UsersTableProps {
  initialUsers: User[];
  currentAdminRole?: string; // Passed from page to prevent impersonating other super-admins if needed locally, though server checks too
}

/**
 * Users Table component.
 */
export function UsersTable({ initialUsers }: UsersTableProps) {
  const t = useTranslations("SuperAdmin.users");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const [users] = useState<User[]>(initialUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [impersonatingUserId, setImpersonatingUserId] = useState<string | null>(
    null,
  );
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

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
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
              <TableHead>{tCommon("Labels.user")}</TableHead>
              <TableHead>{t("table.subscription")}</TableHead>
              <TableHead>{t("table.joined")}</TableHead>
              <TableHead className="text-right">
                {tCommon("Labels.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="h-24 text-center text-muted-foreground"
                >
                  {t("table.empty")}
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow
                  key={user.id}
                  className="hover:bg-white/5 border-white/10 transition-colors"
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 border border-white/10">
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
                      className={`capitalize ${
                        user.subscriptionTier === "pro"
                          ? "border-indigo-500/50 bg-indigo-500/10 text-indigo-500"
                          : user.subscriptionTier === "starter"
                            ? "border-blue-500/50 bg-blue-500/10 text-blue-500"
                            : "border-white/20 bg-white/5 text-muted-foreground"
                      }`}
                    >
                      {/* {user.subscriptionTier || tCommon("Roles.free")} */}
                      {user.role === "super-admin"
                        ? tCommon("Roles.superAdmin")
                        : user.subscriptionTier || tCommon("Roles.free")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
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
                        <DropdownMenuItem onClick={() => handleCopyId(user.id)}>
                          <Copy className="mr-2 h-4 w-4" />
                          {t("table.copyId")}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => setImpersonatingUserId(user.id)}
                        >
                          <UserCog className="mr-2 h-4 w-4" />
                          {t("table.impersonate")}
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

      {/* Impersonation Confirmation Dialog */}
      <AlertDialog
        open={!!impersonatingUserId}
        onOpenChange={(open) => !open && setImpersonatingUserId(null)}
      >
        <AlertDialogContent>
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
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {tCommon("confirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
