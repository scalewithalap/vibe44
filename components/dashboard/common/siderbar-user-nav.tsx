/**
 * =============================================================================
 * NAV USER
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Bell,
  ChevronsUpDown,
  CreditCard,
  LogOut,
  Sparkles,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useTranslations } from "next-intl";

/**
 * @component NavUser
 * @description Displays the current user's profile in the sidebar footer.
 *
 * Features:
 * - **Profile Dropdown**: Account, Billing, Notifications, Logout.
 * - **Responsive**: Adjusts position based on mobile/desktop.
 * - **Sign Out**: Handles Supabase auth logout flow.
 *
 * @prop {object} user - User object with name, email, and avatar
 */

export function NavUser({
  user,
}: {
  user: {
    name: string;
    email: string;
    avatar: string;
  };
}) {
  const { isMobile } = useSidebar();
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);
  const t = useTranslations("Sidebar");
  const tCommon = useTranslations("Common");

  const handleLogout = async () => {
    setIsLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    // Hard redirect (not router.push) so the browser sends a fresh request
    // with cleared auth cookies. Soft navigation would hit the middleware
    // with stale cookies, causing it to redirect back to /dashboard.
    window.location.href = "/login";
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              variant="glass"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:p-0! hover:bg-white/5 transition-all duration-300"
            >
              <Avatar className="h-8 w-8 rounded-full border border-white/10 shadow-sm group-data-[collapsible=icon]:h-8 group-data-[collapsible=icon]:w-8 transition-all duration-300">
                <AvatarImage
                  src={user.avatar}
                  alt={user.name}
                  className="rounded-full"
                />
                <AvatarFallback className="rounded-full bg-primary/10 text-primary font-medium font-heading">
                  {user.name
                    .split(" ")
                    .filter(Boolean)
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-heading font-semibold text-foreground">
                  {user.name}
                </span>
                <span className="truncate font-body text-xs text-muted-foreground">
                  {user.email}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 text-muted-foreground group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-64 rounded-xl border border-white/10 bg-background/80 backdrop-blur-2xl shadow-2xl p-2"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={8}
          >
            <DropdownMenuLabel className="p-0 font-body mb-2">
              <div className="flex items-center gap-3 px-2 py-2 text-left">
                <Avatar className="h-10 w-10 rounded-full border border-white/10 shadow-md">
                  <AvatarImage
                    src={user.avatar}
                    alt={user.name}
                    className="rounded-full"
                  />
                  <AvatarFallback className="rounded-full bg-primary/10 text-primary font-medium font-heading">
                    {user.name
                      .split(" ")
                      .filter(Boolean)
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-heading font-bold text-foreground text-base">
                    {user.name}
                  </span>
                  <span className="truncate font-body text-xs text-muted-foreground">
                    {user.email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/10 mx-[-8px]" />
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={() => router.push("/pricing")}
                className="group flex items-center justify-between cursor-pointer rounded-lg px-3 py-2.5 transition-all duration-300 hover:bg-primary/10 hover:text-primary focus:bg-primary/10 focus:text-primary"
              >
                <div className="flex items-center">
                  <Sparkles className="mr-3 h-4 w-4 text-primary group-hover:animate-pulse" />
                  <span className="font-heading font-medium">
                    {tCommon("upgradeToPro")}
                  </span>
                </div>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="bg-white/10 mx-[-8px]" />
            <DropdownMenuGroup className="space-y-1">
              <DropdownMenuItem
                onClick={() => router.push("/dashboard/settings")}
                className="cursor-pointer rounded-lg px-3 py-1.5 transition-all duration-300 hover:bg-white/10 focus:bg-white/10"
              >
                <BadgeCheck className="mr-1 h-4 w-4 text-foreground" />
                <span className="font-body font-medium text-md text-foreground">
                  {tCommon("nav.account")}
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push("/dashboard/billing")}
                className="cursor-pointer rounded-lg px-3 py-1.5 transition-all duration-300 hover:bg-white/10 focus:bg-white/10"
              >
                <CreditCard className="mr-1 h-4 w-4 text-foreground" />
                <span className="font-body font-medium text-md text-foreground">
                  {tCommon("billing")}
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push("/dashboard/settings/notifications")}
                className="cursor-pointer rounded-lg px-3 py-1.5 transition-all duration-300 hover:bg-white/10 focus:bg-white/10"
              >
                <Bell className="mr-1 h-4 w-4 text-foreground" />
                <span className="font-body font-medium text-md text-foreground">
                  {tCommon("nav.notifications")}
                </span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="bg-white/10 mx-[-8px]" />
            <DropdownMenuItem
              onClick={handleLogout}
              disabled={isLoading}
              className="cursor-pointer rounded-lg px-3 text-red-500 focus:text-red-700 transition-all duration-300 hover:bg-red-500/10 focus:bg-red-500/10"
            >
              {isLoading ? (
                <span className="ml-1 inline-block animate-spin">⏳</span>
              ) : (
                <>
                  <LogOut className="mr-1 h-4 w-4" />
                  <span className="font-body text-sm font-medium">
                    {t("logout")}
                  </span>
                </>
              )}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
