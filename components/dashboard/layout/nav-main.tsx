/**
 * =============================================================================
 * NAV MAIN
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

// Imports arranged for clarity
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
import { config } from "@/lib/config";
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

export function NavMain() {
  const pathname = usePathname();
  const t = useTranslations("Nav");

  return (
    <SidebarGroup>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip={t("dashboard")}
            isActive={pathname === "/dashboard"}
            variant="glass"
            asChild
          >
            <Link href="/dashboard">
              <Home className="size-4 transition-transform duration-300" />
              <span className="font-medium group-data-[collapsible=icon]:hidden">
                {t("dashboard")}
              </span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>

        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip={t("projects")}
            isActive={pathname?.startsWith("/dashboard/projects")}
            variant="glass"
            asChild
          >
            <Link href="/dashboard/projects">
              <Folder className="size-4 transition-transform duration-300" />
              <span className="font-medium group-data-[collapsible=icon]:hidden">
                {t("projects")}
              </span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>

        <Collapsible asChild className="group/collapsible">
          <SidebarMenuItem>
            <CollapsibleTrigger asChild>
              <SidebarMenuButton
                tooltip={t("billing")}
                isActive={pathname?.startsWith("/billing")}
                variant="glass"
              >
                <CreditCard className="size-4 transition-transform duration-300" />
                <span className="font-medium group-data-[collapsible=icon]:hidden">
                  {t("billing")}
                </span>
                <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 group-data-[collapsible=icon]:hidden" />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton asChild>
                    <Link href="/billing">
                      <span>{t("overview")}</span>
                    </Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton asChild>
                    <Link href="/billing">
                      <span>{t("transactions")}</span>
                    </Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>

        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip={t("analytics")}
            isActive={pathname?.startsWith("/dashboard/analytics")}
            variant="glass"
            asChild
          >
            <Link href="/dashboard/analytics">
              <BarChart2 className="size-4 transition-transform duration-300" />
              <span className="font-medium group-data-[collapsible=icon]:hidden">
                {t("analytics")}
              </span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>

        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip={t("affiliates")}
            isActive={pathname?.startsWith("/dashboard/affiliate")}
            variant="glass"
            asChild
          >
            <Link href="/dashboard/affiliate">
              <Users className="size-4 transition-transform duration-300" />
              <span className="font-medium group-data-[collapsible=icon]:hidden">
                {t("affiliates")}
              </span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>

        {config.features.organizations && (
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip={t("organization")}
              isActive={pathname?.startsWith("/dashboard/organization")}
              variant="glass"
              asChild
            >
              <Link href="/dashboard/organization">
                <Building2 className="size-4 transition-transform duration-300" />
                <span className="font-medium group-data-[collapsible=icon]:hidden">
                  {t("organization")}
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )}

        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip={t("settings")}
            isActive={pathname?.startsWith("/dashboard/settings")}
            variant="glass"
            asChild
          >
            <Link href="/dashboard/settings">
              <Settings className="size-4 transition-transform duration-300" />
              <span className="font-medium group-data-[collapsible=icon]:hidden">
                {t("settings")}
              </span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>

        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip={t("helpSupport")}
            isActive={pathname?.startsWith("/dashboard/tickets")}
            variant="glass"
            asChild
          >
            <Link href="/dashboard/tickets">
              <HelpCircle className="size-4 transition-transform duration-300" />
              <span className="group-data-[collapsible=icon]:hidden">
                {t("helpSupport")}
              </span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  );
}
