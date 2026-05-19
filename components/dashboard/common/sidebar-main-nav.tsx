/**
 * =============================================================================
 * NAV MAIN
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import {
  BarChart2,
  ChevronRight,
  CreditCard,
  HelpCircle,
  Home,
  Settings,
  Users,
  Folder,
  Building2,
} from "lucide-react";
import {
  isAffiliatesEnabled,
  isSupportTicketsEnabled,
  isDocsEnabled,
  isProjectsEnabled,
  isOrganizationsEnabled,
} from "@/lib/config/app";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

/**
 * @component NavMain
 * @description The primary sidebar menu for the application.
 *
 * Features:
 * - **Collapsible Sections**: Nested navigation support.
 * - **Glassmorphism**: Glass variant buttons (`variant="glass"`).
 * - **Responsive**: Adapts to sidebar collapsed state (hides text).
 * - **Source of Truth**: This file is the single source of truth for all sidebar navigation links. Edit this file to add/remove sidebar items.
 */

export function NavMain({ isAdmin }: { isAdmin?: boolean }) {
  const pathname = usePathname();
  const t = useTranslations("Sidebar.Nav");
  const tCommon = useTranslations("Common");

  return (
    <SidebarGroup>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip={tCommon("dashboard")}
            isActive={pathname === "/dashboard"}
            variant="glass"
            asChild
            className="group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:p-0!"
          >
            <Link href="/dashboard">
              <Home className="size-4 text-foreground transition-transform duration-300" />
              <span className="font-medium text-foreground group-data-[collapsible=icon]:hidden">
                {tCommon("dashboard")}
              </span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>

        {isProjectsEnabled() && (
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip={tCommon("nav.projects")}
              isActive={pathname?.startsWith("/dashboard/projects")}
              variant="glass"
              asChild
              className="group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:p-0!"
            >
              <Link href="/dashboard/projects">
                <Folder className="size-4 text-foreground transition-transform duration-300" />
                <span className="font-medium text-foreground group-data-[collapsible=icon]:hidden">
                  {tCommon("nav.projects")}
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )}

        {isOrganizationsEnabled() && (
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip={tCommon("organization")}
              isActive={pathname?.startsWith("/dashboard/organization")}
              variant="glass"
              asChild
              className="group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:p-0!"
            >
              <Link href="/dashboard/organization">
                <Building2 className="size-4 text-foreground transition-transform duration-300" />
                <span className="font-medium text-foreground group-data-[collapsible=icon]:hidden">
                  {tCommon("organization")}
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )}

        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip={tCommon("nav.analytics")}
            isActive={pathname?.startsWith("/dashboard/analytics")}
            variant="glass"
            asChild
            className="group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:p-0!"
          >
            <Link href="/dashboard/analytics">
              <BarChart2 className="size-4 text-foreground transition-transform duration-300" />
              <span className="font-medium text-foreground group-data-[collapsible=icon]:hidden">
                {tCommon("nav.analytics")}
              </span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>

        {isAffiliatesEnabled() && (
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip={tCommon("nav.affiliates")}
              isActive={pathname?.startsWith("/dashboard/affiliate")}
              variant="glass"
              asChild
              className="group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:p-0!"
            >
              <Link href="/dashboard/affiliate">
                <Users className="size-4 text-foreground transition-transform duration-300" />
                <span className="font-medium text-foreground group-data-[collapsible=icon]:hidden">
                  {tCommon("nav.affiliates")}
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )}

        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip={tCommon("billing")}
            isActive={pathname?.startsWith("/dashboard/billing")}
            variant="glass"
            asChild
            className="group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:p-0!"
          >
            <Link href="/dashboard/billing">
              <CreditCard className="size-4 text-foreground transition-transform duration-300" />
              <span className="font-medium text-foreground group-data-[collapsible=icon]:hidden">
                {tCommon("billing")}
              </span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>

        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip={tCommon("settings")}
            isActive={pathname?.startsWith("/dashboard/settings")}
            variant="glass"
            asChild
            className="group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:p-0!"
          >
            <Link href="/dashboard/settings">
              <Settings className="size-4 text-foreground transition-transform duration-300" />
              <span className="font-medium text-foreground group-data-[collapsible=icon]:hidden">
                {tCommon("settings")}
              </span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>

        {(isSupportTicketsEnabled() || isDocsEnabled()) && (
          <Collapsible asChild className="group/collapsible">
            <SidebarMenuItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton
                  tooltip={t("helpSupport")}
                  isActive={pathname?.startsWith("/dashboard/tickets")}
                  variant="glass"
                  asChild
                  className="group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:p-0!"
                >
                  <Link href="#">
                    <HelpCircle className="size-4 text-foreground transition-transform duration-300" />
                    <span className="font-medium text-foreground group-data-[collapsible=icon]:hidden">
                      {t("helpSupport")}
                    </span>
                    <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 group-data-[collapsible=icon]:hidden" />
                  </Link>
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {isSupportTicketsEnabled() && !isAdmin && (
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton asChild>
                        <Link href="/dashboard/tickets">
                          <span className="text-foreground">
                            {t("myTickets")}
                          </span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  )}
                  {isDocsEnabled() && (
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton asChild>
                        <Link href="/docs" target="_blank">
                          <span className="text-foreground">{t("docs")}</span>
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  )}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        )}
      </SidebarMenu>
    </SidebarGroup>
  );
}
