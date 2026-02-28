/**
 * =============================================================================
 * ORG SETTINGS TABS
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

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
import { config } from "@/lib/config";
import { toast } from "sonner";
import {
  Crown,
  Shield,
  User,
  MoreVertical,
  Trash2,
  CreditCard,
  ExternalLink,
  CornerDownLeft,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslations } from "next-intl";
import { useCSRF } from "@/components/providers/csrf-provider";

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

//

/**
 * Org Settings Tabs component.
 */
export function OrgSettingsTabs({
  org,
  members,
  isAdmin,
  userId,
}: OrgSettingsTabsProps) {
  const router = useRouter();
  const t = useTranslations("Organization.settings");
  const tCommon = useTranslations("Common");
  const { csrfFetch } = useCSRF();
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
        toast.success(t("general.toasts.updated"));
        router.refresh();
      } else {
        toast.error(result.error || t("general.toasts.updateFailed"));
      }
    } catch {
      toast.error(tCommon("serverErrors.unexpectedError"));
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
        toast.success(t("general.toasts.deleted"));
        router.push("/dashboard");
      } else {
        toast.error(result.error || t("general.toasts.deleteFailed"));
      }
    } catch {
      toast.error(tCommon("serverErrors.deleteOrgFailed"));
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
        toast.success(t("members.toasts.removed"));
        router.refresh();
      } else {
        toast.error(result.error || t("members.toasts.removeFailed"));
      }
    } catch {
      toast.error(tCommon("serverErrors.unexpectedError"));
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
        toast.success(t("members.toasts.roleUpdated"));
        router.refresh();
      } else {
        toast.error(result.error || t("members.toasts.roleFailed"));
      }
    } catch {
      toast.error(tCommon("serverErrors.unexpectedError"));
    }
  };

  // Handle billing portal
  const handleOpenBillingPortal = async () => {
    setIsBillingLoading(true);
    try {
      const response = await csrfFetch("/api/billing/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ returnUrl: window.location.href }),
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error(data.error || t("billing.toasts.openFailed"));
        setIsBillingLoading(false);
      }
    } catch {
      toast.error(t("billing.toasts.openFailed"));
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
          {t("members.roles.owner")}
        </Badge>
      );
    }
    if (role === "admin") {
      return (
        <Badge variant="outline" className="border-blue-500/50 text-blue-500">
          {t("members.roles.admin")}
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="text-muted-foreground">
        {t("members.roles.member")}
      </Badge>
    );
  };

  return (
    <Tabs defaultValue="general" className="space-y-6">
      <TabsList className="bg-white/5 border border-white/10">
        <TabsTrigger value="general">{tCommon("general")}</TabsTrigger>
        <TabsTrigger value="members">{tCommon("members")}</TabsTrigger>
        <TabsTrigger value="billing">{tCommon("billing")}</TabsTrigger>
      </TabsList>

      {/* General Tab */}
      <TabsContent value="general" className="space-y-6">
        <div className="space-y-6">
          <div className="space-y-2">
            <h3 className="text-lg font-medium font-heading">
              {t("general.identityTitle")}
            </h3>
            <p className="text-sm text-muted-foreground">
              {t("general.identityDescription")}
            </p>
          </div>
          <Separator className="bg-white/10" />
          <AvatarUpload url={org?.logoUrl} fallback={org?.name?.[0]} />
          <div className="grid gap-4 max-w-xl">
            <div className="grid gap-2">
              <FloatingLabelInput
                id="org-name"
                label={t("general.nameLabel")}
                placeholder={t("general.nameLabel")}
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !isSaving) {
                    e.preventDefault();
                    handleSaveChanges();
                  }
                }}
                className="bg-white/5 border-white/10 h-12"
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground bg-white/5 px-3 py-2 rounded-md border border-white/10 h-12 flex items-center">
                  {config.app.url}/org/
                </span>
                <FloatingLabelInput
                  id="org-slug"
                  label={t("general.slugLabel")}
                  placeholder={t("general.slugLabel")}
                  value={orgSlug}
                  onChange={(e) => setOrgSlug(e.target.value)}
                  className="bg-white/5 border-white/10 h-12"
                  disabled
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {t("general.slugHelp")}
              </p>
            </div>
            <Button onClick={handleSaveChanges} disabled={isSaving}>
              {isSaving ? (
                <>
                  {tCommon("saving")}
                  <span className="ml-0.5 animate-spin">⏳</span>
                </>
              ) : (
                <>
                  {t("general.save")}
                  <CornerDownLeft strokeWidth={3} />
                </>
              )}
            </Button>
          </div>

          {/* Danger Zone */}
          <div className="pt-6">
            <div className="rounded-md border border-destructive/20 bg-destructive/5 p-4">
              <h4 className="font-medium text-destructive">
                {t("general.dangerZone")}
              </h4>
              <p className="text-sm text-muted-foreground mt-1 mb-4">
                {t("general.deleteWarning")}
              </p>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" disabled={isDeleting}>
                    {isDeleting ? (
                      <>
                        {tCommon("deleting")}
                        <span className="ml-0.5 animate-spin">⏳</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="mr-2 h-4 w-4" />
                        {tCommon("deleteOrganization")}
                      </>
                    )}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      {t("general.deleteConfirmTitle", { name: org?.name })}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      {t("general.deleteConfirmDescription")}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t("general.cancel")}</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteOrganization}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {t("general.deleteConfirm")}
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
            <CardTitle>{t("members.title")}</CardTitle>
            <CardDescription>
              {t("members.description", { count: members?.length || 0 })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!members || members.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-8">
                {t("members.empty")}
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
                                {t("members.you")}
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
                                  {t("members.makeAdmin")}
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleRoleChange(member.id, "member")
                                  }
                                >
                                  <User className="mr-2 h-4 w-4" />
                                  {t("members.makeMember")}
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem
                                onClick={() => handleRemoveMember(member.id)}
                                className="text-destructive"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                {tCommon("remove")}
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
            <CardTitle>{t("billing.title")}</CardTitle>
            <CardDescription>{t("billing.description")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-white/5 border border-white/10 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">{t("billing.portalTitle")}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {t("billing.portalDescription")}
                  </p>
                </div>
                <Button
                  onClick={handleOpenBillingPortal}
                  disabled={isBillingLoading}
                  variant="outline"
                >
                  {isBillingLoading ? (
                    <>
                      {t("billing.opening")}
                      <span className="ml-0.5 animate-spin">⏳</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2 h-4 w-4" />
                      {t("billing.openPortal")}
                      <ExternalLink className="ml-2 h-3 w-3" />
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="text-sm text-muted-foreground">
              <p>{t("billing.footer")}</p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
