/**
 * =============================================================================
 * SETTINGS
 * =============================================================================
 *
 * Page component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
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
import { Loader2 } from "lucide-react";
// =============================================================================
// IMPORTS
// =============================================================================
import { User, Bell, Code, Activity, Shield } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SettingsForm } from "@/components/dashboard/settings/settings-form";
import { SettingsNotifications } from "@/components/dashboard/settings/settings-notifications";
import { SecuritySettings } from "@/components/dashboard/settings/security-settings";
import { ApiKeysCard } from "@/components/dashboard/settings/api-keys-card";
import { ActivityLogsCard } from "@/components/dashboard/settings/activity-logs-card";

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
      <div className="flex items-center justify-center p-20 min-h-[60vh]">
        <Loader2 className="size-8 animate-spin text-white/20" />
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
      }
    : undefined;

  return (
    <div className="flex-1 space-y-6 px-4 pt-4 pb-6 font-body">
      {/* HEADER */}
      <div className="flex flex-col items-start justify-between mb-4">
        <h1 className="text-3xl font-bold font-heading tracking-tight">
          Settings
        </h1>
        <p className="text-muted-foreground text-base max-w-2lg mt-1">
          Manage your personal details, subscription plan, and security
          preferences.
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        {/* GLASS TAB LIST */}
        {/* GLASS TAB LIST - FLOATING CRYSTAL DOCK */}
        <div className="sticky top-4 z-40 -mx-6 px-6 lg:mx-0 lg:px-1 py-2 scrollbar-none">
          <TabsList className="h-auto w-auto gap-1 rounded-full border border-white/40 bg-white/20 py-4 backdrop-blur-3xl shadow-2xl flex-nowrap inline-flex">
            <TabsTrigger
              value="profile"
              className="gap-2.5 rounded-full px-5 py-4 text-sm font-semibold transition-all duration-300 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-violet-500/10 data-[state=active]:ring-1 data-[state=active]:ring-border/50 data-[state=active]:scale-105 hover:bg-white/40 dark:hover:bg-white/10 text-muted-foreground font-heading"
            >
              <User className="size-4" strokeWidth={2.5} />
              <span>Profile</span>
            </TabsTrigger>

            <TabsTrigger
              value="notifications"
              className="gap-2.5 rounded-full px-5 py-4 text-sm font-semibold transition-all duration-300 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-violet-500/10 data-[state=active]:ring-1 data-[state=active]:ring-border/50 data-[state=active]:scale-105 hover:bg-white/40 dark:hover:bg-white/10 text-muted-foreground font-heading"
            >
              <Bell className="size-4" strokeWidth={2.5} />
              <span>Notifications</span>
            </TabsTrigger>
            <TabsTrigger
              value="security"
              className="gap-2.5 rounded-full px-5 py-4 text-sm font-semibold transition-all duration-300 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-violet-500/10 data-[state=active]:ring-1 data-[state=active]:ring-border/50 data-[state=active]:scale-105 hover:bg-white/40 dark:hover:bg-white/10 text-muted-foreground font-heading"
            >
              <Shield className="size-4" strokeWidth={2.5} />
              <span>Security</span>
            </TabsTrigger>
            <TabsTrigger
              value="developer"
              className="gap-2.5 rounded-full px-5 py-4 text-sm font-semibold transition-all duration-300 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-violet-500/10 data-[state=active]:ring-1 data-[state=active]:ring-border/50 data-[state=active]:scale-105 hover:bg-white/40 dark:hover:bg-white/10 text-muted-foreground font-heading"
            >
              <Code className="size-4" strokeWidth={2.5} />
              <span>Developer</span>
            </TabsTrigger>
            <TabsTrigger
              value="activity"
              className="gap-2.5 rounded-full px-5 py-4 text-sm font-semibold transition-all duration-300 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-lg data-[state=active]:shadow-violet-500/10 data-[state=active]:ring-1 data-[state=active]:ring-border/50 data-[state=active]:scale-105 hover:bg-white/40 dark:hover:bg-white/10 text-muted-foreground font-heading"
            >
              <Activity className="size-4" strokeWidth={2.5} />
              <span>Activity</span>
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
