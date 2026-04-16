/**
 * =============================================================================
 * TEAM MEMBER LIST
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Shield, User, UserX, Crown } from "lucide-react";
import { toast } from "sonner";

import { useTranslations } from "next-intl";

/**
 * Team Member Role
 */
export type MemberRole = "owner" | "admin" | "member";

/**
 * Team Member Data
 */
export interface TeamMember {
  id: string;
  userId: string;
  email: string;
  name: string | null;
  role: MemberRole;
  joinedAt: string;
}

interface TeamMemberListProps {
  members: TeamMember[];
  currentUserId: string;
  isAdmin: boolean;
  onRoleChange?: (memberId: string, newRole: MemberRole) => Promise<void>;
  onRemoveMember?: (memberId: string) => Promise<void>;
}

/**
 * @component TeamMemberList
 * @description Displays organization members with role badges and admin actions.
 *
 * Features:
 * - **Interactivity**: Admin users can change roles or remove members via DropdownMenu.
 * - **Optimistic UI**: Uses local loading states (`loadingId`) for immediate feedback.
 * - **Visuals**: List items use subtle `bg-white/5` to contrast against the glass card.
 *
 * @prop {TeamMember[]} members - List of members
 * @prop {string} currentUserId - ID of current user
 * @prop {boolean} isAdmin - Whether current user is admin
 */
export function TeamMemberList({
  members,
  currentUserId,
  isAdmin,
  onRoleChange,
  onRemoveMember,
}: TeamMemberListProps) {
  const t = useTranslations("Organization.members");
  const tCommon = useTranslations("Common");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  /**
   * Role configuration for display
   * Wrapped in useMemo or defined inside component to use translations,
   * but simpler to just use t() inside the render.
   */
  const getRoleLabel = (role: MemberRole) => {
    switch (role) {
      case "owner":
        return t("roles.owner");
      case "admin":
        return t("roles.admin");
      case "member":
        return t("roles.member");
      default:
        return role;
    }
  };

  const getRoleConfig = (role: MemberRole) => {
    // Keep static config for icon/variant, but dynamic for label
    const staticConfig = {
      owner: { icon: Crown, variant: "default" as const },
      admin: { icon: Shield, variant: "secondary" as const },
      member: { icon: User, variant: "outline" as const },
    };
    return {
      ...staticConfig[role],
      label: getRoleLabel(role),
    };
  };

  const handleRoleChange = async (memberId: string, newRole: MemberRole) => {
    if (!onRoleChange) return;

    setLoadingId(memberId);
    try {
      await onRoleChange(memberId, newRole);
      toast.success(t("toasts.roleUpdated", { role: getRoleLabel(newRole) }));
    } catch {
      toast.error(t("toasts.roleUpdateFailed"));
    } finally {
      setLoadingId(null);
    }
  };

  const handleRemove = async (memberId: string, memberName: string) => {
    if (!onRemoveMember) return;

    setLoadingId(memberId);
    try {
      await onRemoveMember(memberId);
      toast.success(t("toasts.memberRemoved", { name: memberName }));
    } catch {
      toast.error(t("toasts.removeFailed"));
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-3">
      {members.map((member) => {
        const roleConfig = getRoleConfig(member.role);
        const RoleIcon = roleConfig.icon;
        const isCurrentUser = member.userId === currentUserId;
        const isOwner = member.role === "owner";
        const canManage = isAdmin && !isOwner && !isCurrentUser;

        return (
          <div
            key={member.id}
            className="flex items-center justify-between p-4 rounded-lg border border-border/50 bg-background/50 hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 flex items-center justify-center rounded-full bg-muted/50 border border-border/50">
                <User className="h-5 w-5 opacity-70" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium">
                    {member.name || member.email.split("@")[0]}
                  </p>
                  {isCurrentUser && (
                    <span className="text-xs text-muted-foreground">
                      {tCommon("you")}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{member.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Badge
                variant={roleConfig.variant}
                className={
                  member.role === "owner"
                    ? "bg-primary/20 text-primary dark:text-primary hover:bg-primary/30 border-primary/20"
                    : member.role === "admin"
                      ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 hover:bg-amber-500/30 border-amber-500/20"
                      : "bg-muted/50 text-muted-foreground hover:bg-muted border-border/50"
                }
              >
                <RoleIcon className="mr-1.5 h-3 w-3" />
                {roleConfig.label}
              </Badge>

              {canManage && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      disabled={loadingId === member.id}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">{t("actions")}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => handleRoleChange(member.id, "admin")}
                      disabled={member.role === "admin"}
                    >
                      <Shield className="mr-0.5 h-4 w-4" />
                      {t("makeAdmin")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleRoleChange(member.id, "member")}
                      disabled={member.role === "member"}
                    >
                      <User className="mr-0.5 h-4 w-4" />
                      {t("makeMember")}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      className="cursor-pointer"
                      onClick={() =>
                        handleRemove(member.id, member.name || member.email)
                      }
                    >
                      <UserX className="mr-0.5 h-4 w-4" />
                      {t("removeFromTeam")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        );
      })}

      {members.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          {t("empty")}
        </div>
      )}
    </div>
  );
}
