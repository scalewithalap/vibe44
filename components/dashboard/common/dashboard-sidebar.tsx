/**
 * =============================================================================
 * DASHBOARD SIDEBAR
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import * as React from "react";
import { Rocket } from "lucide-react";
import { NavMain } from "@/components/dashboard/common/sidebar-main-nav";
import { SuperAdminSidebar } from "@/components/super-admin/layout/super-admin-sidebar";
import { NavUser } from "@/components/dashboard/common/siderbar-user-nav";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/global/theme-toggle";
import { LocaleSwitcher } from "@/components/global/locale-switcher";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { config } from "@/lib/config";

/**
 * @component DashboardSidebar
 * @description The main sidebar navigation for the dashboard. Supports collapsible state, admin sections, and user profile footer.
 *
 * Features:
 * - **Glassmorphism**: Transparent background with blur effects.
 * - **Collapsible**: Responsive 'icon' mode.
 * - **Pro Access**: Upsell card shown in expanded state.
 */
export function AppSidebar({
  userProp,
  isAdmin,
  isPaidPlan,
  ...sidebarProps
}: React.ComponentProps<typeof Sidebar> & {
  userProp: { name: string; email: string; avatar: string };
  isAdmin?: boolean;
  isPaidPlan?: boolean;
}) {
  const [mounted, setMounted] = React.useState(false);
  const t = useTranslations("Sidebar");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isOnAdminRoute = pathname?.startsWith("/super-admin");

  if (!mounted) {
    return null; // Or a skeleton if preferred
  }

  return (
    <Sidebar
      collapsible="icon"
      className="border-r-0 [&>div[data-sidebar=sidebar]]:bg-transparent! [&>div[data-sidebar=sidebar]]:bg-linear-to-b [&>div[data-sidebar=sidebar]]:from-white/80 [&>div[data-sidebar=sidebar]]:via-violet-100/20 [&>div[data-sidebar=sidebar]]:to-transparent [&>div[data-sidebar=sidebar]]:shadow-none [&>div[data-sidebar=sidebar]]:border-r [&>div[data-sidebar=sidebar]]:border-white/50 dark:[&>div[data-sidebar=sidebar]]:bg-[#111827]! dark:[&>div[data-sidebar=sidebar]]:bg-none dark:[&>div[data-sidebar=sidebar]]:border-[#1f2937]"
      {...sidebarProps}
    >
      <SidebarHeader className="pt-6 pb-2 px-4 group-data-[collapsible=icon]:px-0 relative z-50">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-4 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-4 transition-all w-full">
              <div className="flex items-center gap-3 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:w-auto group-data-[collapsible=icon]:justify-center transition-all">
                {/* Logo Container - Adjusted sizing */}
                <Link
                  className="flex items-center justify-center shrink-0"
                  href={"/dashboard"}
                >
                  {/* Desktop Full Logos */}
                  <Image
                    src="/logo.png"
                    alt={tCommon("logoAlt", { app_name: config.app.name })}
                    width={100}
                    height={25}
                    priority
                    loading="eager"
                    className="group-data-[collapsible=icon]:hidden dark:hidden object-contain shrink-0 w-20 h-auto"
                    style={{ width: "110px", height: "auto" }}
                  />
                  <Image
                    src="/logo-light.png"
                    alt={tCommon("logoAlt", { app_name: config.app.name })}
                    width={100}
                    height={25}
                    priority
                    loading="eager"
                    className="group-data-[collapsible=icon]:hidden hidden dark:group-data-[collapsible=icon]:hidden dark:block object-contain shrink-0 w-20 h-auto"
                    style={{ width: "110px", height: "auto" }}
                  />
                  {/* Collapsed Sidebar Icons */}
                  <Image
                    src="/sidebar-icon.png"
                    alt={tCommon("logoAlt", { app_name: config.app.name })}
                    width={26}
                    height={20}
                    className="hidden group-data-[collapsible=icon]:block dark:hidden object-contain"
                    style={{ width: "auto", height: "auto" }}
                  />
                  <Image
                    src="/sidebar-icon-light.png"
                    alt={tCommon("logoAlt", { app_name: config.app.name })}
                    width={26}
                    height={20}
                    className="hidden dark:group-data-[collapsible=icon]:block object-contain"
                    style={{ width: "auto", height: "auto" }}
                  />
                </Link>
              </div>

              {/* Sidebar Trigger */}
              <div className="flex items-center justify-between ml-auto group-data-[collapsible=icon]:ml-0 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-2 group-data-[collapsible=icon]:pl-0 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center">
                <div className="group-data-[collapsible=icon]:hidden mr-1.5">
                  <LocaleSwitcher />
                </div>
                <ThemeToggle />
                <SidebarTrigger className="text-muted-foreground hover:text-foreground/80 transition-colors group-data-[collapsible=icon]:m-0" />
              </div>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="px-3 py-2 group-data-[collapsible=icon]:px-2">
        {/* Show admin nav when on admin routes, otherwise show main nav */}
        {isAdmin && isOnAdminRoute ? (
          <>
            <SidebarMenu>
              <SidebarMenuItem className="group-data-[collapsible=icon]:hidden">
                <SidebarMenuButton
                  tooltip={t("backToDashboard")}
                  variant="glass"
                  asChild
                  className="group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:p-0!"
                >
                  <Link href="/dashboard">
                    <span className="font-medium text-foreground">
                      ← {t("backToDashboard")}
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            <SuperAdminSidebar />
          </>
        ) : (
          <>
            <NavMain isAdmin={isAdmin} />
            {isAdmin && (
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip={t("adminPanel")}
                    variant="glass"
                    asChild
                    className="group-data-[collapsible=icon]:justify-center! group-data-[collapsible=icon]:p-0!"
                  >
                    <Link href="/super-admin" className="ml-2">
                      <Rocket className="size-4 text-foreground transition-transform duration-300 fill-current group-data-[collapsible=icon]:justify-center" />
                      <span className="font-medium text-foreground group-data-[collapsible=icon]:hidden">
                        {t("adminPanel")}
                      </span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            )}
          </>
        )}
      </SidebarContent>

      <SidebarFooter className="pb-6 px-3 group-data-[collapsible=icon]:pb-2 group-data-[collapsible=icon]:px-2">
        {!isOnAdminRoute && !isAdmin && !isPaidPlan && (
          <div className="p-2 group-data-[collapsible=icon]:hidden">
            <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-5 shadow-xl">
              <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-transparent to-violet-500/10 pointer-events-none" />

              <div className="relative z-10 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-linear-to-br from-primary to-violet-600 rounded-lg shadow-md">
                    <Rocket className="w-4 h-4 text-white fill-white" />
                  </div>
                  <h4 className="font-bold text-foreground text-sm tracking-tight">
                    {t("proAccess")}
                  </h4>
                </div>

                <p className="text-muted-foreground text-xs leading-relaxed">
                  {t("unlockFeatures")}
                </p>

                <Button
                  size="sm"
                  className="w-full bg-foreground text-background hover:bg-foreground/90 border-none shadow-lg mt-1 font-semibold tracking-wide transition-transform active:scale-95"
                  onClick={() => router.push("/pricing")}
                >
                  {t("upgrade")}
                </Button>
              </div>
            </div>
          </div>
        )}
        <SidebarSeparator className="my-2 bg-black/5 dark:bg-white/10" />
        <NavUser user={userProp} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
