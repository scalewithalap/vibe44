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
import { Search, Plus, Mail, Clock, Users } from "lucide-react";
import {
  TeamMemberList,
  TeamMember,
  MemberRole,
} from "@/components/organization/team-member-list";
import { InviteMemberDialog } from "@/components/organization/invite-member-dialog";
import { toast } from "sonner";
import {
  updateMemberRole,
  removeMember,
  revokeInvitation,
  createInvitation,
} from "@/app/actions/organization";
import { useRouter } from "next/navigation";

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
  currentUserId,
  members,
  invitations,
}: OrganizationDashboardProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  const currentMember = members.find((m) => m.userId === currentUserId);
  const isAdmin =
    currentMember?.role === "owner" || currentMember?.role === "admin";

  const filteredMembers = members.filter(
    (m) =>
      m.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleRoleChange = async (memberId: string, newRole: MemberRole) => {
    if (newRole === "owner") {
      toast.error("Cannot assign owner role. Transfer ownership instead.");
      return;
    }
    const result = await updateMemberRole(
      orgId,
      memberId,
      newRole as "admin" | "member",
    );
    if (!result.success) {
      toast.error(result.error || "Failed to update role");
      return;
    }
    toast.success("Role updated successfully");
    router.refresh();
  };

  const handleRemoveMember = async (memberId: string) => {
    const result = await removeMember(orgId, memberId);
    if (!result.success) {
      toast.error(result.error || "Failed to remove member");
      return;
    }
    toast.success("Member removed");
    router.refresh();
  };

  const handleRevokeInvite = async (inviteId: string) => {
    const result = await revokeInvitation(orgId, inviteId);
    if (!result.success) {
      toast.error(result.error || "Failed to revoke invitation");
      return;
    }
    toast.success("Invitation revoked");
    router.refresh();
  };

  const handleInvite = async (email: string, role: string) => {
    const result = await createInvitation(
      orgId,
      email,
      role as "admin" | "member",
    );
    if (!result.success) {
      toast.error(result.error || "Failed to send invitation");
      throw new Error(result.error);
    }
    toast.success(`Invitation sent to ${email}`);
    setIsInviteOpen(false);
    router.refresh();
  };

  const formatRelativeTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "today";
    if (diffDays === 1) return "yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="flex-1 space-y-6 px-4 pt-4 pb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="space-y-0.5">
          <h1 className="text-3xl font-bold tracking-tight font-heading">
            Organization
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your team members and permissions.
          </p>
        </div>
        <Button
          className="bg-primary hover:bg-primary/90"
          onClick={() => setIsInviteOpen(true)}
        >
          <Plus className="mr-2 h-4 w-4" />
          Invite Member
        </Button>
      </div>
      <Separator className="my-6" />

      {/* Team Members Card */}
      <Card className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl shadow-xl shadow-primary/5">
        {/* Iridescent Shine Overlay */}
        <div className="absolute inset-0 bg-linear-to-br from-white/10 via-transparent to-transparent opacity-20 pointer-events-none" />

        <div className="relative z-10">
          <CardHeader>
            <CardTitle className="font-heading text-xl">Team Members</CardTitle>
            <CardDescription>
              {members.length} {members.length === 1 ? "member" : "members"} in
              your organization
            </CardDescription>
          </CardHeader>
          <CardContent>
            {members.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Users className="h-10 w-10 text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground">No members yet</p>
                <p className="text-xs text-muted-foreground/70">
                  Invite team members to get started
                </p>
              </div>
            ) : (
              <>
                <div className="mb-4 flex items-center gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search members..."
                      className="pl-9 bg-white/5 border-white/10 focus-visible:bg-white/10 transition-colors"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>

                <TeamMemberList
                  members={filteredMembers}
                  currentUserId={currentUserId}
                  isAdmin={isAdmin}
                  onRoleChange={handleRoleChange}
                  onRemoveMember={handleRemoveMember}
                />
              </>
            )}
          </CardContent>
        </div>
      </Card>

      {/* Pending Invites Card */}
      <Card className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl shadow-xl shadow-primary/5">
        {/* Iridescent Shine Overlay */}
        <div className="absolute inset-0 bg-linear-to-br from-white/10 via-transparent to-transparent opacity-20 pointer-events-none" />

        <div className="relative z-10">
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              Pending Invites
            </CardTitle>
            <CardDescription>
              Invitations sent to users that haven&apos;t been accepted yet.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {invitations.length > 0 ? (
              <div className="space-y-3">
                {invitations.map((invite) => (
                  <div
                    key={invite.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-white/10 bg-white/5 border-dashed"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-muted/50 flex items-center justify-center">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-muted-foreground italic">
                          {invite.email}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>
                            Invited {formatRelativeTime(invite.invitedAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="border-white/10">
                        {invite.role}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => handleRevokeInvite(invite.id)}
                      >
                        Revoke
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No pending invitations.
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
