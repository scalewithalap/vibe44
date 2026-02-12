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

/**
 * @component NavAdmin
 * @description Sidebar menu items reserved for super-admin users.
 * Shows all available admin panel pages.
 */
export function NavAdmin() {
  const { isMobile } = useSidebar();
  const pathname = usePathname();
  const t = useTranslations("SuperAdmin.nav");
  const tSidebar = useTranslations("Sidebar");

  /**
   * Admin navigation items - these match the available pages in /admin/*
   */
  const adminItems = [
    {
      name: t("posts"),
      url: "/admin/posts",
      icon: FileText,
    },
    {
      name: t("affiliates"),
      url: "/admin/affiliates",
      icon: UserPlus,
    },
    {
      name: t("conversations"),
      url: "/admin/conversations",
      icon: MessageSquare,
    },
    {
      name: t("tickets"),
      url: "/admin/tickets",
      icon: Ticket,
    },
    {
      name: t("analytics"),
      url: "/admin/analytics",
      icon: BarChart3,
    },
    {
      name: t("system"),
      url: "/admin/system",
      icon: Activity,
    },
    {
      name: t("legal"),
      url: "/admin/legal",
      icon: Scale,
    },
    {
      name: t("knowledgeBase"),
      url: "/admin/knowledge-base",
      icon: BookOpen,
    },
    {
      name: t("waitlist"),
      url: "/admin/waitlist",
      icon: Users,
    },
    {
      name: t("contacts"),
      url: "/admin/contacts",
      icon: MessageSquare,
    },
    {
      name: t("users"),
      url: "/admin/users",
      icon: Users,
    },
    {
      name: t("organizations"),
      url: "/admin/organizations",
      icon: Building2,
    },
    {
      name: t("webhooks"),
      url: "/admin/webhooks",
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
              <a href={item.url}>
                <item.icon />
                <span className="group-data-[collapsible=icon]:hidden">
                  {item.name}
                </span>
              </a>
            </SidebarMenuButton>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuAction showOnHover>
                  <MoreHorizontal />
                  <span className="sr-only">More</span>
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
