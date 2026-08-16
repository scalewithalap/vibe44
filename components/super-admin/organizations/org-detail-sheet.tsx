/**
 * =============================================================================
 * ORG DETAIL SHEET
 * =============================================================================
 *
 * Utility module.
 *
 * =============================================================================
 */

"use client";

import { useEffect, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { getOrgMembers } from "@/app/actions/organization";

import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Mail, Shield, User } from "lucide-react";
import { toast } from "sonner";

interface OrgDetailSheetProps {
  orgId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface OrgMember {
  id: string;
  userId: string;
  email: string;
  fullName: string | null;

  role: string;
  joinedAt: Date | null;
  isOwner: boolean;
}

import { useTranslations } from "next-intl";

/**
 * Org Detail Sheet component.
 */
export function OrgDetailSheet({
  orgId,
  open,
  onOpenChange,
}: OrgDetailSheetProps) {
  const t = useTranslations("SuperAdmin.organizations.sheet");
  const tCommon = useTranslations("Common");
  const [members, setMembers] = useState<OrgMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    async function fetchMembers() {
      if (!orgId || !open) return;

      setIsLoading(true);
      try {
        const result = await getOrgMembers(orgId);
        if (result.success) {
          setMembers(result.data || []);
        } else {
          toast.error(result.error || t("fetchError"));
        }
      } catch {
        toast.error(tCommon("serverErrors.loadOrgFailed"));
      } finally {
        setIsLoading(false);
      }
    }

    fetchMembers();
  }, [orgId, open, t, tCommon]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md w-full border-l border-border bg-background/95 backdrop-blur-xl">
        <SheetHeader className="mb-6">
          <SheetTitle className="font-heading text-2xl">
            {t("title")}
          </SheetTitle>
          <SheetDescription>{t("description")}</SheetDescription>
        </SheetHeader>

        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <span className="animate-spin text-3xl">⏳</span>
          </div>
        ) : (
          <ScrollArea className="h-[calc(100vh-10rem)] pr-4">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                  {t("membersList", { count: members.length })}
                </h3>
              </div>

              {members.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm border border-dashed border-border rounded-lg">
                  {t("empty")}
                </div>
              ) : (
                <div className="space-y-4">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 border border-border rounded-md flex items-center justify-center bg-muted/50 text-muted-foreground font-medium shrink-0">
                          {member.fullName?.[0] || member.email[0].toUpperCase()}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">
                            {member.fullName || tCommon("unknownUser")}
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {member.email}
                          </span>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={`capitalize ${
                          member.role === "owner"
                            ? "border-amber-500/50 bg-amber-500/10 text-amber-500"
                            : member.role === "admin"
                              ? "border-indigo-500/50 bg-indigo-500/10 text-indigo-500"
                              : "border-border bg-muted text-muted-foreground"
                        }`}
                      >
                        {member.role === "owner" ? (
                          <Shield className="h-3 w-3 mr-1" />
                        ) : (
                          <User className="h-3 w-3 mr-1" />
                        )}
                        {member.role}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>
        )}
      </SheetContent>
    </Sheet>
  );
}
