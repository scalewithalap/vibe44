/**
 * =============================================================================
 * TEAM MEMBER LIST
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  avatarUrl: string | null;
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

  const getInitials = (name: string | null, email: string): string => {
    if (name) {
      return name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    return email.slice(0, 2).toUpperCase();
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
            className="flex items-center justify-between p-4 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-colors"
          >
            <div className="flex items-center gap-4">
              <Avatar className="h-10 w-10">
                {member.avatarUrl && <AvatarImage src={member.avatarUrl} />}
                <AvatarFallback className="bg-primary/10 text-primary">
                  {getInitials(member.name, member.email)}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium">
                    {member.name || member.email.split("@")[0]}
                  </p>
                  {isCurrentUser && (
                    <span className="text-xs text-muted-foreground">
                      {t("you")}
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
                    ? "bg-primary/20 text-primary hover:bg-primary/30 border-primary/20"
                    : member.role === "admin"
                      ? "bg-amber-500/20 text-amber-600 hover:bg-amber-500/30 border-amber-500/20"
                      : "bg-white/10 text-muted-foreground hover:bg-white/20 border-white/10"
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
                      <Shield className="mr-2 h-4 w-4" />
                      {t("makeAdmin")}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleRoleChange(member.id, "member")}
                      disabled={member.role === "member"}
                    >
                      <User className="mr-2 h-4 w-4" />
                      {t("makeMember")}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() =>
                        handleRemove(member.id, member.name || member.email)
                      }
                      className="text-destructive focus:text-destructive"
                    >
                      <UserX className="mr-2 h-4 w-4" />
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
