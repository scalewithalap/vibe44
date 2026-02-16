"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { AvatarUpload } from "@/components/dashboard/settings/avatar-upload";
import {
  updateOrganization,
  deleteOrganization,
  removeMember,
  updateMemberRole,
} from "@/app/actions/organization";
import { toast } from "sonner";
import {
  Crown,
  Shield,
  User,
  MoreVertical,
  Trash2,
  CreditCard,
  ExternalLink,
  Loader2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Member {
  id: string;
  userId: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  role: string;
  joinedAt: Date | null;
  isOwner: boolean;
}

interface OrgSettingsTabsProps {
  org: {
    id: string;
    name: string;
    slug: string;
    logoUrl?: string | null;
  };
  members: Member[];
  invitations: unknown[];
  isAdmin: boolean;
  userId: string;
}

/**
 * @component OrgSettingsTabs
 * @description Full configuration area for organization details, members, and billing.
 * Implements Save Changes, Delete Org, Members List, and Billing Portal.
 *
 * Features:
 * - **General**: Update name/slug, delete organization.
 * - **Members**: List, manage roles, remove members.
 * - **Billing**: View subscription, open payment portal.
 */
export function OrgSettingsTabs({
  org,
  members,
  isAdmin,
  userId,
}: OrgSettingsTabsProps) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isBillingLoading, setIsBillingLoading] = useState(false);
  const [orgName, setOrgName] = useState(org?.name || "");
  const [orgSlug, setOrgSlug] = useState(org?.slug || "");

  // Handle save changes
  const handleSaveChanges = async () => {
    if (!org?.id) return;
    setIsSaving(true);
    try {
      const result = await updateOrganization(org.id, { name: orgName });
      if (result.success) {
        toast.success("Organization updated successfully");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to update organization");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle delete organization
  const handleDeleteOrganization = async () => {
    if (!org?.id) return;
    setIsDeleting(true);
    try {
      const result = await deleteOrganization(org.id);
      if (result.success) {
        toast.success("Organization deleted");
        router.push("/dashboard");
      } else {
        toast.error(result.error || "Failed to delete organization");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle remove member
  const handleRemoveMember = async (memberId: string) => {
    if (!org?.id) return;
    try {
      const result = await removeMember(org.id, memberId);
      if (result.success) {
        toast.success("Member removed");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to remove member");
      }
    } catch {
      toast.error("An unexpected error occurred");
    }
  };

  // Handle role change
  const handleRoleChange = async (
    memberId: string,
    newRole: "admin" | "member",
  ) => {
    if (!org?.id) return;
    try {
      const result = await updateMemberRole(org.id, memberId, newRole);
      if (result.success) {
        toast.success("Role updated");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to update role");
      }
    } catch {
      toast.error("An unexpected error occurred");
    }
  };

  // Handle billing portal
  const handleOpenBillingPortal = async () => {
    setIsBillingLoading(true);
    try {
      const response = await fetch("/api/billing/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ returnUrl: window.location.href }),
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error(data.error || "Failed to open billing portal");
        setIsBillingLoading(false);
      }
    } catch {
      toast.error("Failed to open billing portal");
      setIsBillingLoading(false);
    }
  };

  // Get role icon
  const getRoleIcon = (role: string, isOwner: boolean) => {
    if (isOwner) return <Crown className="h-4 w-4 text-amber-500" />;
    if (role === "admin") return <Shield className="h-4 w-4 text-blue-500" />;
    return <User className="h-4 w-4 text-muted-foreground" />;
  };

  // Get role badge
  const getRoleBadge = (role: string, isOwner: boolean) => {
    if (isOwner) {
      return (
        <Badge variant="outline" className="border-amber-500/50 text-amber-500">
          Owner
        </Badge>
      );
    }
    if (role === "admin") {
      return (
        <Badge variant="outline" className="border-blue-500/50 text-blue-500">
          Admin
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="text-muted-foreground">
        Member
      </Badge>
    );
  };

  return (
    <Tabs defaultValue="general" className="space-y-6">
      <TabsList className="bg-white/5 border border-white/10">
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="members">Members</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
      </TabsList>

      {/* General Tab */}
      <TabsContent value="general" className="space-y-6">
        <div className="space-y-6">
          <div className="space-y-2">
            <h3 className="text-lg font-medium font-heading">
              Organization Identity
            </h3>
            <p className="text-sm text-muted-foreground">
              Manage your organization's logo and name.
            </p>
          </div>
          <Separator className="bg-white/10" />
          <AvatarUpload url={org?.logoUrl} fallback={org?.name?.[0]} />
          <div className="grid gap-4 max-w-xl">
            <div className="grid gap-2">
              <FloatingLabelInput
                id="org-name"
                label="Organization Name"
                placeholder="Organization Name"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="bg-white/5 border-white/10 h-12"
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground bg-white/5 px-3 py-2 rounded-md border border-white/10 h-12 flex items-center">
                  example.com/org/
                </span>
                <FloatingLabelInput
                  id="org-slug"
                  label="URL Slug"
                  placeholder="URL Slug"
                  value={orgSlug}
                  onChange={(e) => setOrgSlug(e.target.value)}
                  className="bg-white/5 border-white/10 h-12"
                  disabled
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Slug cannot be changed after creation.
              </p>
            </div>
            <Button onClick={handleSaveChanges} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>

          {/* Danger Zone */}
          <div className="pt-6">
            <div className="rounded-md border border-destructive/20 bg-destructive/5 p-4">
              <h4 className="font-medium text-destructive">Danger Zone</h4>
              <p className="text-sm text-muted-foreground mt-1 mb-4">
                Deleting this organization is irreversible. All projects and
                data will be lost.
              </p>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" disabled={isDeleting}>
                    {isDeleting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete Organization
                      </>
                    )}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Delete &quot;{org?.name}&quot;?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete
                      your organization, all members will lose access, and all
                      associated data will be removed from our servers.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteOrganization}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Yes, delete organization
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>
      </TabsContent>

      {/* Members Tab */}
      <TabsContent value="members" className="space-y-6">
        <Card className="border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl">
          <CardHeader>
            <CardTitle>Team Members</CardTitle>
            <CardDescription>
              Manage who has access to this organization. (
              {members?.length || 0} members)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!members || members.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-8">
                No members found.
              </div>
            ) : (
              <div className="space-y-3">
                {members.map((member) => {
                  const isCurrentUser = member.userId === userId;
                  const canManage =
                    isAdmin && !member.isOwner && !isCurrentUser;

                  return (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage
                            src={member.avatarUrl || undefined}
                            alt={member.fullName || member.email}
                          />
                          <AvatarFallback>
                            {(member.fullName ||
                              member.email)?.[0]?.toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">
                              {member.fullName || member.email}
                            </span>
                            {isCurrentUser && (
                              <Badge variant="secondary" className="text-xs">
                                You
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {member.email}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          {getRoleIcon(member.role, member.isOwner)}
                          {getRoleBadge(member.role, member.isOwner)}
                        </div>
                        {canManage && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {member.role === "member" ? (
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleRoleChange(member.id, "admin")
                                  }
                                >
                                  <Shield className="mr-2 h-4 w-4" />
                                  Make Admin
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleRoleChange(member.id, "member")
                                  }
                                >
                                  <User className="mr-2 h-4 w-4" />
                                  Make Member
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem
                                onClick={() => handleRemoveMember(member.id)}
                                className="text-destructive"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Remove
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Billing Tab */}
      <TabsContent value="billing" className="space-y-6">
        <Card className="border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl">
          <CardHeader>
            <CardTitle>Subscription & Billing</CardTitle>
            <CardDescription>
              Manage your plan, payment methods, and view invoices.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-white/5 border border-white/10 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Billing Portal</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Update payment method, view invoices, and manage your
                    subscription.
                  </p>
                </div>
                <Button
                  onClick={handleOpenBillingPortal}
                  disabled={isBillingLoading}
                  variant="outline"
                >
                  {isBillingLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Opening...
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2 h-4 w-4" />
                      Open Billing Portal
                      <ExternalLink className="ml-2 h-3 w-3" />
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="text-sm text-muted-foreground">
              <p>
                The billing portal is powered by Stripe. You can securely update
                your payment method, download invoices, and cancel your
                subscription at any time.
              </p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
