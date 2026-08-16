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
  NotebookTabs,
  BotMessageSquare,
  Shield,
  Newspaper,
  Receipt,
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
import {
  isAiChatEnabled,
  isAffiliatesEnabled,
  isBlogEnabled,
  isOrganizationsEnabled,
  isSupportTicketsEnabled,
  isWaitlistEnabled,
} from "@/lib/config/app";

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
      name: t("transactions"),
      url: "/super-admin/transactions",
      icon: Receipt,
    },
    {
      name: t("waitlist"),
      url: "/super-admin/waitlist",
      icon: NotebookTabs,
    },
    {
      name: t("newsletter"),
      url: "/super-admin/newsletter",
      icon: Newspaper,
    },
    {
      name: t("organizations"),
      url: "/super-admin/organizations",
      icon: Building2,
    },
    {
      name: tCommon("nav.affiliates"),
      url: "/super-admin/affiliates",
      icon: UserPlus,
    },

    {
      name: t("conversations"),
      url: "/super-admin/conversations",
      icon: BotMessageSquare,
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
      name: t("tickets"),
      url: "/super-admin/tickets",
      icon: Ticket,
    },
    {
      name: t("contacts"),
      url: "/super-admin/contacts",
      icon: MessageSquare,
    },
    {
      name: t("posts"),
      url: "/super-admin/blog",
      icon: FileText,
    },
    {
      name: t("blogCategories"),
      url: "/super-admin/blog-categories",
      icon: Tag,
    },
    {
      name: t("system"),
      url: "/super-admin/system",
      icon: Activity,
    },
    {
      name: t("security"),
      url: "/super-admin/security",
      icon: Shield,
    },
    {
      name: t("apiAnalytics"),
      url: "/super-admin/analytics",
      icon: BarChart3,
    },
    {
      name: t("webhooks"),
      url: "/super-admin/webhooks",
      icon: Webhook,
    },
  ];

  const filteredAdminItems = adminItems.filter((item) => {
    if (
      !isBlogEnabled() &&
      ["/super-admin/blog", "/super-admin/blog-categories"].includes(item.url)
    ) {
      return false;
    }
    if (
      !isAiChatEnabled() &&
      ["/super-admin/knowledge-base", "/super-admin/conversations"].includes(
        item.url,
      )
    ) {
      return false;
    }
    if (
      !isOrganizationsEnabled() &&
      ["/super-admin/organizations"].includes(item.url)
    ) {
      return false;
    }
    if (!isWaitlistEnabled() && ["/super-admin/waitlist"].includes(item.url)) {
      return false;
    }
    if (
      !isAffiliatesEnabled() &&
      ["/super-admin/affiliates"].includes(item.url)
    ) {
      return false;
    }
    if (
      !isSupportTicketsEnabled() &&
      ["/super-admin/tickets"].includes(item.url)
    ) {
      return false;
    }
    return true;
  });

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{t("menu")}</SidebarGroupLabel>
      <SidebarMenu>
        {filteredAdminItems.map((item) => (
          <SidebarMenuItem key={item.url}>
            <SidebarMenuButton
              tooltip={item.name}
              variant="glass"
              asChild
              isActive={pathname === item.url}
              className="group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:p-0!"
            >
              <Link href={item.url}>
                <item.icon className="size-4 text-foreground transition-transform duration-300" />
                <span className="font-medium text-foreground group-data-[collapsible=icon]:hidden">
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
