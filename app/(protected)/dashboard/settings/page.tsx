/**
 * =============================================================================
 * SETTINGS
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

"use client";

/**
 * =============================================================================
 * SETTINGS PAGE
 * =============================================================================
 *
 * The central command center for user preferences.
 * Implements "Crystal Prismatic" Glass Tabs for navigation.
 */

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { User, Bell, Code, Activity, Shield } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SettingsForm } from "@/components/dashboard/settings/profile-settings";
import { SettingsNotifications } from "@/components/dashboard/settings/notifications-settings";
import { SecuritySettings } from "@/components/dashboard/settings/security-settings";
import { ApiKeysCard } from "@/components/dashboard/settings/api-keys-card";
import { ActivityLogsCard } from "@/components/dashboard/settings/activity-logs-card";
import { SettingsSkeleton } from "@/components/dashboard/settings/settings-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

interface Profile {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  subscriptionTier: string;
  tagline?: string | null;
  experienceLevel?: string | null;
  goals?: string[] | null;
  productUsage?: string | null;
  authProvider?: string;
  isImpersonating?: boolean;
  urls?: { value: string };
}

// =============================================================================
// COMPONENT: SettingsPage
// =============================================================================

/**
 * Settings Page Component
 *
 * The centralized hub for user configuration.
 *
 * Features:
 * - **Profile Management**: Update identity, bio, and URLs.
 * - **Notification Preferences**: Toggle email alerts.
 * - **Developer Tools**: Manage API keys (standardized "Add Widget" aesthetic).
 * - **Activity Logs**: Audit trail of user actions.
 *
 * Design:
 * - Uses a "Floating Crystal Dock" for navigation tabs.
 * - Full-width layout for data-heavy cards (Logs, Keys).
 */
export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const t = useTranslations("Settings");
  const tCommon = useTranslations("Common");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("/api/user/profile");
        if (res.ok) {
          const data = await res.json();
          setProfile(data);
        }
      } catch (error) {
        console.error("Failed to fetch profile:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 space-y-4 px-2 pt-3 pb-4 md:space-y-6 md:px-4 md:pt-4 md:pb-6 font-body">
        <div className="flex flex-col items-start justify-between mb-2 md:mb-4">
          <Skeleton className="h-9 w-48 bg-white/10 dark:bg-white/5" />
          <Skeleton className="h-5 w-96 mt-1 bg-white/10 dark:bg-white/5" />
        </div>
        <div className="sticky top-4 z-40 -mx-2 px-2 md:-mx-6 md:px-6 lg:mx-0 lg:px-1 py-2">
          <Skeleton className="h-14 w-full rounded-full bg-white/10 dark:bg-white/5" />
        </div>
        <SettingsSkeleton rows={4} />
      </div>
    );
  }

  const initialData = profile
    ? {
        username: profile.fullName || "",
        email: profile.email || "",
        fullName: profile.fullName || "",
        bio: profile.tagline || "",
        avatarUrl: profile.avatarUrl || null,
        authProvider: profile.authProvider || "email",
        experienceLevel: profile.experienceLevel || null,
        goals: profile.goals || null,
        productUsage: profile.productUsage || null,
        urls: profile.urls,
        isImpersonating: profile.isImpersonating || false,
      }
    : undefined;

  return (
    <div className="flex-1 space-y-4 px-2 pt-3 pb-4 md:space-y-6 md:px-4 md:pt-4 md:pb-6 font-body">
      {/* HEADER */}
      <div className="flex flex-col items-start justify-between mb-2 md:mb-4">
        <h1 className="text-2xl md:text-3xl font-bold font-heading tracking-tight">
          {t("title")}
        </h1>
        <p className="text-muted-foreground text-sm md:text-base max-w-2lg mt-1">
          {t("description")}
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        {/* GLASS TAB LIST */}
        {/* GLASS TAB LIST - FLOATING CRYSTAL DOCK */}
        <div className="sticky top-4 z-40 -mx-2 px-2 md:-mx-6 md:px-6 lg:mx-0 lg:px-1 py-4 overflow-x-auto scrollbar-none">
          <TabsList className="h-auto w-auto gap-2 rounded-full px-0.5 border border-slate-200/60 dark:border-white/10 bg-slate-100/50 dark:bg-[#0d0d12]/60 py-2 md:py-2.5 backdrop-blur-3xl shadow-lg flex-nowrap inline-flex min-w-max transition-all duration-500">
            <TabsTrigger
              value="profile"
              className="gap-1 md:gap-2 rounded-full px-4 py-3 md:px-6 md:py-4 text-xs md:text-sm font-semibold transition-all duration-300 data-[state=active]:bg-white dark:data-[state=active]:bg-white/10 data-[state=active]:text-primary dark:data-[state=active]:text-white data-[state=active]:shadow-xl data-[state=active]:shadow-violet-500/8 dark:data-[state=active]:shadow-violet-500/20 data-[state=active]:ring-1 data-[state=active]:ring-slate-200/60 dark:data-[state=active]:ring-white/20 data-[state=active]:scale-105 hover:bg-black/3 dark:hover:bg-white/5 text-slate-500 dark:text-white/40 font-heading"
            >
              <User className="size-4" strokeWidth={2.5} />
              <span>{t("tabs.profile")}</span>
            </TabsTrigger>
            <TabsTrigger
              value="notifications"
              className="gap-1 md:gap-2 rounded-full px-4 py-3 md:px-6 md:py-4 text-xs md:text-sm font-semibold transition-all duration-300 data-[state=active]:bg-white dark:data-[state=active]:bg-white/10 data-[state=active]:text-primary dark:data-[state=active]:text-white data-[state=active]:shadow-xl data-[state=active]:shadow-violet-500/8 dark:data-[state=active]:shadow-violet-500/20 data-[state=active]:ring-1 data-[state=active]:ring-slate-200/60 dark:data-[state=active]:ring-white/20 data-[state=active]:scale-105 hover:bg-black/3 dark:hover:bg-white/5 text-slate-500 dark:text-white/40 font-heading"
            >
              <Bell className="size-4" strokeWidth={2.5} />
              <span>{t("tabs.notifications")}</span>
            </TabsTrigger>
            <TabsTrigger
              value="security"
              className="gap-1 md:gap-2 rounded-full px-4 py-3 md:px-6 md:py-4 text-xs md:text-sm font-semibold transition-all duration-300 data-[state=active]:bg-white dark:data-[state=active]:bg-white/10 data-[state=active]:text-primary dark:data-[state=active]:text-white data-[state=active]:shadow-xl data-[state=active]:shadow-violet-500/8 dark:data-[state=active]:shadow-violet-500/20 data-[state=active]:ring-1 data-[state=active]:ring-slate-200/60 dark:data-[state=active]:ring-white/20 data-[state=active]:scale-105 hover:bg-black/3 dark:hover:bg-white/5 text-slate-500 dark:text-white/40 font-heading"
            >
              <Shield className="size-4" strokeWidth={2.5} />
              <span>{tCommon("nav.security")}</span>
            </TabsTrigger>
            <TabsTrigger
              value="developer"
              className="gap-1 md:gap-2 rounded-full px-4 py-3 md:px-6 md:py-4 text-xs md:text-sm font-semibold transition-all duration-300 data-[state=active]:bg-white dark:data-[state=active]:bg-white/10 data-[state=active]:text-primary dark:data-[state=active]:text-white data-[state=active]:shadow-xl data-[state=active]:shadow-violet-500/8 dark:data-[state=active]:shadow-violet-500/20 data-[state=active]:ring-1 data-[state=active]:ring-slate-200/60 dark:data-[state=active]:ring-white/20 data-[state=active]:scale-105 hover:bg-black/3 dark:hover:bg-white/5 text-slate-500 dark:text-white/40 font-heading"
            >
              <Code className="size-4" strokeWidth={2.5} />
              <span>{t("tabs.developer")}</span>
            </TabsTrigger>
            <TabsTrigger
              value="activity"
              className="gap-1 md:gap-2 rounded-full px-4 py-3 md:px-6 md:py-4 text-xs md:text-sm font-semibold transition-all duration-300 data-[state=active]:bg-white dark:data-[state=active]:bg-white/10 data-[state=active]:text-primary dark:data-[state=active]:text-white data-[state=active]:shadow-xl data-[state=active]:shadow-violet-500/8 dark:data-[state=active]:shadow-violet-500/20 data-[state=active]:ring-1 data-[state=active]:ring-slate-200/60 dark:data-[state=active]:ring-white/20 data-[state=active]:scale-105 hover:bg-black/3 dark:hover:bg-white/5 text-slate-500 dark:text-white/40 font-heading"
            >
              <Activity className="size-4" strokeWidth={2.5} />
              <span>{t("tabs.activity")}</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* CONTENT AREAS */}
        <TabsContent
          value="profile"
          className="outline-none focus:outline-none animate-in fade-in slide-in-from-bottom-4 duration-500"
        >
          <SettingsForm initialData={initialData} />
        </TabsContent>

        <TabsContent
          value="notifications"
          className="outline-none focus:outline-none animate-in fade-in slide-in-from-bottom-4 duration-500"
        >
          <SettingsNotifications />
        </TabsContent>

        <TabsContent
          value="security"
          className="outline-none focus:outline-none animate-in fade-in slide-in-from-bottom-4 duration-500"
        >
          <SecuritySettings />
        </TabsContent>

        <TabsContent
          value="developer"
          className="outline-none focus:outline-none animate-in fade-in slide-in-from-bottom-4 duration-500"
        >
          <div className="w-full">
            <ApiKeysCard />
          </div>
        </TabsContent>

        <TabsContent
          value="activity"
          className="outline-none focus:outline-none animate-in fade-in slide-in-from-bottom-4 duration-500"
        >
          <div className="w-full">
            <ActivityLogsCard />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
