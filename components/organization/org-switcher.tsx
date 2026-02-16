/**
 * =============================================================================
 * ORG SWITCHER
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import * as React from "react";
import { ChevronsUpDown, Check, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CreateOrgDialog } from "./create-org-dialog";
import {
  getUserOrganizations,
  switchActiveOrganization,
  getActiveOrgContext,
} from "@/app/actions/organization";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

type Org = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  role: string;
  isOwner: boolean;
};

/**
 * @component OrgSwitcher
 * @description Dropdown menu to switch between different workspaces or teams.
 * Fetches real organizations from database via getUserOrganizations action.
 *
 * Features:
 * - **Real Data**: Fetches user's organizations on mount
 * - **Context Switching**: Calls switchActiveOrganization on selection
 * - **Personal Account**: Shows user as personal account option
 */
export function OrgSwitcher({
  className,
  userEmail,
  userName,
  userAvatar,
}: React.HTMLAttributes<HTMLDivElement> & {
  userEmail?: string;
  userName?: string;
  userAvatar?: string;
}) {
  const t = useTranslations("Organization.switcher");
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [switching, setSwitching] = React.useState(false);
  const [organizations, setOrganizations] = React.useState<Org[]>([]);
  const [activeOrgId, setActiveOrgId] = React.useState<string | null>(null);

  // Fetch organizations on mount
  React.useEffect(() => {
    async function fetchOrgs() {
      try {
        const [orgsResult, contextResult] = await Promise.all([
          getUserOrganizations(),
          getActiveOrgContext(),
        ]);

        if (orgsResult.success && orgsResult.data) {
          const mapped = orgsResult.data.map((item) => ({
            id: item.org.id,
            name: item.org.name,
            slug: item.org.slug,
            logoUrl: item.org.logoUrl,
            role: item.role,
            isOwner: item.isOwner,
          }));
          setOrganizations(mapped);
        }

        if (contextResult.success && contextResult.data?.activeOrg) {
          setActiveOrgId(contextResult.data.activeOrg.id);
        }
      } catch (error) {
        console.error("Failed to fetch organizations:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchOrgs();
  }, []);

  const handleSwitchOrg = async (orgId: string | null) => {
    setSwitching(true);
    try {
      const result = await switchActiveOrganization(orgId);
      if (result.success) {
        setActiveOrgId(orgId);
        toast.success(orgId ? t("switched") : t("switchedPersonal"));
      } else {
        toast.error(result.error || t("switchFailed"));
      }
    } catch {
      toast.error(t("switchFailed"));
    } finally {
      setSwitching(false);
      setOpen(false);
    }
  };

  // Get initials from name
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const activeOrg = organizations.find((o) => o.id === activeOrgId);
  const displayName = activeOrg?.name || userName || t("personal");
  // Prefer org logo, then user avatar, no external fallback
  const displayImage = activeOrg?.logoUrl || (!activeOrgId ? userAvatar : null);

  if (loading) {
    return (
      <Button
        variant="outline"
        className={cn(
          "w-full max-w-[200px] justify-center border-white/10 bg-white/5",
          className,
        )}
        disabled
      >
        <Loader2 className="h-4 w-4 animate-spin" />
      </Button>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-label={t("label")}
          className={cn(
            "w-full max-w-[200px] justify-between border-white/10 bg-white/5 hover:bg-white/10 hover:text-white",
            className,
          )}
          disabled={switching}
        >
          <Avatar className="mr-2 h-5 w-5">
            <AvatarImage
              src={displayImage || undefined}
              alt={displayName}
              className="grayscale"
            />
            <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
          </Avatar>
          <span className="truncate">{displayName}</span>
          {switching ? (
            <Loader2 className="ml-auto h-4 w-4 shrink-0 animate-spin" />
          ) : (
            <ChevronsUpDown className="ml-auto h-4 w-4 shrink-0 opacity-50" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0 border-white/10 bg-white/80 dark:bg-black/80 backdrop-blur-xl">
        <Command>
          <CommandInput placeholder={t("placeholder")} className="h-9" />
          <CommandList>
            <CommandEmpty>{t("empty")}</CommandEmpty>

            {/* Personal Account */}
            <CommandGroup heading={t("personal")} className="text-white/70">
              <CommandItem
                onSelect={() => handleSwitchOrg(null)}
                className="text-sm cursor-pointer aria-selected:bg-white/10 aria-selected:text-white"
              >
                <Avatar className="mr-2 h-5 w-5 border border-white/20">
                  <AvatarImage
                    src={userAvatar}
                    alt={userName || t("personal")}
                    className="grayscale"
                  />
                  <AvatarFallback>
                    {getInitials(userName || userEmail || "U")}
                  </AvatarFallback>
                </Avatar>
                {userName || t("personal")}
                <Check
                  className={cn(
                    "ml-auto h-4 w-4",
                    !activeOrgId ? "opacity-100" : "opacity-0",
                  )}
                />
              </CommandItem>
            </CommandGroup>

            {/* Teams */}
            {organizations.length > 0 && (
              <CommandGroup heading={t("teams")} className="text-white/70">
                {organizations.map((org) => (
                  <CommandItem
                    key={org.id}
                    onSelect={() => handleSwitchOrg(org.id)}
                    className="text-sm cursor-pointer aria-selected:bg-white/10 aria-selected:text-white"
                  >
                    <Avatar className="mr-2 h-5 w-5 border border-white/20">
                      <AvatarImage
                        src={org.logoUrl || undefined}
                        alt={org.name}
                        className="grayscale"
                      />
                      <AvatarFallback>{getInitials(org.name)}</AvatarFallback>
                    </Avatar>
                    <span className="truncate">{org.name}</span>
                    <Check
                      className={cn(
                        "ml-auto h-4 w-4",
                        activeOrgId === org.id ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
          <CommandSeparator className="bg-white/10" />
          <div className="p-1">
            <CreateOrgDialog />
          </div>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
