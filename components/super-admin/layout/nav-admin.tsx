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
  MoreHorizontal,
  Folder,
  Forward,
  Trash2,
  Building2,
  Tag,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";

/**
 * @component NavAdmin
 * @description Sidebar menu items reserved for super-admin users.
 * Shows all available admin panel pages.
 */
export function NavAdmin() {
  const { isMobile } = useSidebar();
  const pathname = usePathname();
  const t = useTranslations("SuperAdmin.nav");
  const tCommon = useTranslations("Common");
  const tSidebar = useTranslations("Sidebar");

  /**
   * Admin navigation items - these match the available pages in /super-admin/*
   */
  const adminItems = [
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
      name: tCommon("nav.affiliates"),
      url: "/super-admin/affiliates",
      icon: UserPlus,
    },
    {
      name: t("conversations"),
      url: "/super-admin/conversations",
      icon: MessageSquare,
    },
    {
      name: t("tickets"),
      url: "/super-admin/tickets",
      icon: Ticket,
    },
    {
      name: tCommon("nav.analytics"),
      url: "/super-admin/analytics",
      icon: BarChart3,
    },
    {
      name: t("system"),
      url: "/super-admin/system",
      icon: Activity,
    },
    {
      name: t("legal"),
      url: "/super-admin/legal",
      icon: Scale,
    },
    {
      name: t("knowledgeBase"),
      url: "/super-admin/knowledge-base",
      icon: BookOpen,
    },
    {
      name: t("waitlist"),
      url: "/super-admin/waitlist",
      icon: Users,
    },
    {
      name: t("contacts"),
      url: "/super-admin/contacts",
      icon: MessageSquare,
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
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuAction showOnHover>
                  <MoreHorizontal />
                  <span className="sr-only">{tCommon("more")}</span>
                </SidebarMenuAction>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-48 rounded-lg"
                side={isMobile ? "bottom" : "right"}
                align={isMobile ? "end" : "start"}
              >
                <DropdownMenuItem>
                  <Folder className="text-muted-foreground" />
                  <span>{tSidebar("viewProject")}</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Forward className="text-muted-foreground" />
                  <span>{tSidebar("shareProject")}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Trash2 className="text-muted-foreground" />
                  <span>{tSidebar("deleteProject")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
