/**
 * =============================================================================
 * NAV ADMIN
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import {
  FileText,
  Users,
  MessageSquare,
  Ticket,
  Activity,
  Scale,
  Webhook,
  BarChart3,
  BookOpen,
  UserPlus,
  Building2,
  Tag,
  LayoutDashboardIcon,
} from "lucide-react";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";

/**
 * @component SuperAdminSidebar
 * @description Sidebar menu items reserved for super-admin users.
 * Shows all available admin panel pages.
 */
export function SuperAdminSidebar() {
  const pathname = usePathname();
  const t = useTranslations("SuperAdmin.nav");
  const tCommon = useTranslations("Common");

  /**
   * Admin navigation items - these match the available pages in /super-admin/*
   */
  const adminItems = [
    {
      name: t("dashboard"),
      url: "/super-admin",
      icon: LayoutDashboardIcon,
    },
    {
      name: t("users"),
      url: "/super-admin/users",
      icon: Users,
    },
    {
      name: t("organizations"),
      url: "/super-admin/organizations",
      icon: Building2,
    },
    {
      name: tCommon("nav.analytics"),
      url: "/super-admin/analytics",
      icon: BarChart3,
    },
    {
      name: tCommon("nav.affiliates"),
      url: "/super-admin/affiliates",
      icon: UserPlus,
    },
    {
      name: t("tickets"),
      url: "/super-admin/tickets",
      icon: Ticket,
    },
    {
      name: t("conversations"),
      url: "/super-admin/conversations",
      icon: MessageSquare,
    },
    {
      name: t("contacts"),
      url: "/super-admin/contacts",
      icon: MessageSquare,
    },
    {
      name: t("waitlist"),
      url: "/super-admin/waitlist",
      icon: Users,
    },
    {
      name: t("posts"),
      url: "/super-admin/posts",
      icon: FileText,
    },
    {
      name: t("blogCategories"),
      url: "/super-admin/blog-categories",
      icon: Tag,
    },
    {
      name: t("knowledgeBase"),
      url: "/super-admin/knowledge-base",
      icon: BookOpen,
    },
    {
      name: t("legal"),
      url: "/super-admin/legal",
      icon: Scale,
    },
    {
      name: t("system"),
      url: "/super-admin/system",
      icon: Activity,
    },
    {
      name: t("webhooks"),
      url: "/super-admin/webhooks",
      icon: Webhook,
    },
  ];

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{t("menu")}</SidebarGroupLabel>
      <SidebarMenu>
        {adminItems.map((item) => (
          <SidebarMenuItem key={item.url}>
            <SidebarMenuButton
              tooltip={item.name}
              variant="glass"
              asChild
              isActive={pathname === item.url}
            >
              <Link href={item.url}>
                <item.icon />
                <span className="group-data-[collapsible=icon]:hidden">
                  {item.name}
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
