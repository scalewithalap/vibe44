/**
 * =============================================================================
 * ORGANIZATION DASHBOARD
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Plus,
  Mail,
  Clock,
  Users,
  Trash2,
  Settings,
} from "lucide-react";
import {
  TeamMemberList,
  TeamMember,
  MemberRole,
} from "@/components/dashboard/organization/team-member-list";
import { InviteMemberDialog } from "@/components/dashboard/organization/invite-member-dialog";
import { toast } from "sonner";
import {
  updateMemberRole,
  removeMember,
  revokeInvitation,
  createInvitation,
} from "@/app/actions/organization";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslations, useFormatter } from "next-intl";

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

/**
 * Pending Invitation Data
 */
interface PendingInvite {
  id: string;
  email: string;
  role: MemberRole;
  invitedAt: string;
  expiresAt: string;
}

interface OrganizationDashboardProps {
  /** Organization ID */
  orgId: string;
  /** Organization name */
  orgName: string;
  /** Current user's ID */
  currentUserId: string;
  /** Organization members */
  members: TeamMember[];
  /** Pending invitations */
  invitations: PendingInvite[];
}

// -----------------------------------------------------------------------------
// COMPONENT
// -----------------------------------------------------------------------------

/**
 * =============================================================================
 * ORGANIZATION DASHBOARD
 * =============================================================================
 *
 * Main hub for team management.
 *
 * ARCHITECTURE:
 * - **Glassmorphism 2.0**: Uses `bg-white/40` and `backdrop-blur-xl` for main cards.
 * - **Search**: Client-side filtering of the member list.
 * - **Composition**: Composes `TeamMemberList` and `InviteMemberDialog`.
 * - **Props-based**: Receives data from parent page (server component).
 */

export function OrganizationDashboard({
  orgId,
  orgName,
  currentUserId,
  members,
  invitations,
}: OrganizationDashboardProps) {
  const t = useTranslations("Organization.dashboard");
  const tCommon = useTranslations("Common");
  const format = useFormatter();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  const currentMember = members.find((m) => m.userId === currentUserId);
  const isAdmin =
    currentMember?.role === "admin" || currentMember?.role === "owner";
  const isOwner = currentMember?.role === "owner";

  const filteredMembers = members.filter(
    (m) =>
      m.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const validAssignableRoles = ["admin", "member"] as const;
  type AssignableRole = (typeof validAssignableRoles)[number];

  const isAssignableRole = (role: string): role is AssignableRole =>
    (validAssignableRoles as readonly string[]).includes(role);

  const handleRoleChange = async (memberId: string, newRole: MemberRole) => {
    if (newRole === "owner") {
      toast.error(t("toasts.ownerRoleError"));
      return;
    }
    if (!isAssignableRole(newRole)) {
      toast.error(t("toasts.roleUpdateFailed"));
      return;
    }
    const result = await updateMemberRole(orgId, memberId, newRole);
    if (!result.success) {
      toast.error(result.error || t("toasts.roleUpdateFailed"));
      return;
    }
    toast.success(t("toasts.roleUpdated"));
    router.refresh();
  };

  const handleRemoveMember = async (memberId: string) => {
    const result = await removeMember(orgId, memberId);
    if (!result.success) {
      toast.error(result.error || t("toasts.removeFailed"));
      return;
    }
    toast.success(t("toasts.memberRemoved"));
    router.refresh();
  };

  const handleRevokeInvite = async (inviteId: string) => {
    const result = await revokeInvitation(orgId, inviteId);
    if (!result.success) {
      toast.error(result.error || t("toasts.revokeFailed"));
      return;
    }
    toast.success(t("toasts.revoked"));
    router.refresh();
  };

  const handleInvite = async (email: string, role: string) => {
    if (!isAssignableRole(role)) {
      toast.error(t("toasts.inviteFailed"));
      return;
    }
    const result = await createInvitation(orgId, email, role);
    if (!result.success) {
      toast.error(result.error || t("toasts.inviteFailed"));
      throw new Error(result.error);
    }
    toast.success(t("toasts.invited", { email }));
    setIsInviteOpen(false);
    router.refresh();
  };

  return (
    <div className="flex-1 space-y-4 px-2 pt-3 pb-4 md:space-y-6 md:px-4 md:pt-4 md:pb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-2 md:mb-4">
        <div className="space-y-0.5">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight font-heading">
            {orgName}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            {t("description")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <Button
              variant="outline"
              className="border-border bg-background/50 hover:bg-muted/50"
              asChild
            >
              <Link href="/dashboard/organization/settings">
                <Settings className="mr-2 h-4 w-4" />
                {tCommon("settings")}
              </Link>
            </Button>
          )}
          <Button
            className="bg-primary hover:bg-primary/90"
            onClick={() => setIsInviteOpen(true)}
          >
            <Plus className="mr-2 h-4 w-4" />
            {tCommon("inviteMember")}
          </Button>
        </div>
      </div>
      <Separator className="my-6" />

      {/* Team Members Card */}
      <Card className="relative overflow-hidden rounded-2xl border-border dark:border-white/5 bg-background/50 backdrop-blur-2xl shadow-xl shadow-primary/5">
        {/* Iridescent Shine Overlay */}
        <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-transparent to-transparent opacity-10 pointer-events-none dark:from-primary/20" />

        <div className="relative z-10">
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              {tCommon("teamMembers")}
            </CardTitle>
            <CardDescription>
              {t("membersDescription", { count: members.length })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {members.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Users className="h-10 w-10 text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground">
                  {t("membersEmpty")}
                </p>
                <p className="text-xs text-muted-foreground/70">
                  {t("membersEmptyDesc")}
                </p>
              </div>
            ) : (
              <>
                <div className="mb-4 flex items-center gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder={t("searchPlaceholder")}
                      className="pl-9 bg-background/50 border-border focus-visible:bg-primary/5 transition-colors focus-visible:ring-1 focus-visible:ring-primary/20"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>

                <TeamMemberList
                  members={filteredMembers}
                  currentUserId={currentUserId}
                  isAdmin={isOwner}
                  onRoleChange={handleRoleChange}
                  onRemoveMember={handleRemoveMember}
                />
              </>
            )}
          </CardContent>
        </div>
      </Card>

      {/* Pending Invites Card */}
      <Card className="relative overflow-hidden rounded-2xl border-border dark:border-white/5 bg-background/50 backdrop-blur-2xl shadow-xl shadow-primary/5">
        {/* Iridescent Shine Overlay */}
        <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-transparent to-transparent opacity-10 pointer-events-none dark:from-primary/20" />

        <div className="relative z-10">
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              {t("invitesTitle")}
            </CardTitle>
            <CardDescription>{t("invitesDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            {invitations.length > 0 ? (
              <div className="space-y-3">
                {invitations.map((invite) => (
                  <div
                    key={invite.id}
                    className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-3 md:p-4 rounded-lg border border-border/50 bg-background/50 border-dashed"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Mail className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="flex items-center gap-2 justify-center font-medium text-muted-foreground italic">
                          {invite.email}
                          <Badge
                            variant="default"
                            className="border-white/10 capitalize"
                          >
                            {invite.role}
                          </Badge>
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>
                            {t("invitedTime", {
                              time: format.relativeTime(
                                new Date(invite.invitedAt),
                                new Date(),
                              ),
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive-foreground bg-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => handleRevokeInvite(invite.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                        {t("revoke")}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                {t("invitesEmpty")}
              </div>
            )}
          </CardContent>
        </div>
      </Card>

      {/* Invite Dialog */}
      <InviteMemberDialog
        open={isInviteOpen}
        onOpenChange={setIsInviteOpen}
        onInvite={handleInvite}
        showTrigger={false}
      />
    </div>
  );
}
