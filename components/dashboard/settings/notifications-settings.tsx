/**
 * =============================================================================
 * SETTINGS NOTIFICATIONS
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Bell } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { GlowCard } from "@/components/ui/glow-card";
import { useTranslations } from "next-intl";
import { useCSRF } from "@/components/providers/csrf-provider";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { SettingsSkeleton } from "./settings-skeleton";

interface NotificationPreferences {
  marketingEmails: boolean;
  securityEmails: boolean;
  productUpdates: boolean;
  weeklyDigest: boolean;
}

/**
 * @component SettingsNotifications
 * @description Manages user email preference subscriptions.
 *
 * Features:
 * - **Real-time Updates**: Toggles update backend immediately via PATCH.
 * - **Optimistic UI**: Updates local state before server confirmation.
 * - **Visuals**: "Crystal Prismatic" card style with Amber/Orange theme.
 */
export function SettingsNotifications() {
  const t = useTranslations("Dashboard.Settings.Notifications");
  const tCommon = useTranslations("Common");
  const { csrfFetch } = useCSRF();
  // --- STATE ---
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<NotificationPreferences>({
    marketingEmails: false,
    securityEmails: true,
    productUpdates: true,
    weeklyDigest: false,
  });

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch("/api/user/notifications");
        if (res.ok) {
          const data = await res.json();
          setNotifications(data);
        }
      } catch (error) {
        log.error("Failed to fetch notifications:", error);
        captureError(error, "notifications_fetch_failed");
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const handleNotificationChange = async (
    key: keyof NotificationPreferences,
    value: boolean,
  ) => {
    setNotifications((prev) => ({ ...prev, [key]: value }));

    try {
      await csrfFetch("/api/user/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: value }),
      });
      toast.success(t("toasts.updateSuccess"));
    } catch {
      setNotifications((prev) => ({ ...prev, [key]: !value }));
      toast.error(t("toasts.updateFailed"));
    }
  };

  if (loading) {
    return <SettingsSkeleton rows={4} />;
  }

  return (
    <GlowCard color="amber">

      <div className="flex items-center gap-4 mb-6 relative z-10">
        <div className="flex items-center justify-center p-3 rounded-2xl bg-background/80 shadow-sm border border-border/50 backdrop-blur-md group-hover:rotate-12 transition-transform duration-500">
          <Bell className="size-6 text-amber-600" strokeWidth={2.5} />
        </div>
        <div>
          <h3 className="text-xl font-bold font-heading text-foreground tracking-tight">
            {t("title")}
          </h3>
          <p className="text-sm font-semibold tracking-wide text-muted-foreground uppercase font-heading">
            {t("subtitle")}
          </p>
        </div>
      </div>

      <CardContent className="space-y-6 p-0 relative z-10">
        <div className="flex items-center justify-between space-x-2 rounded-xl p-4 transition-colors hover:bg-muted/50">
          <Label
            htmlFor="security"
            className="flex flex-col cursor-pointer items-start"
          >
            <span className="font-heading text-lg font-semibold text-foreground leading-none">
              {t("security.title")}
            </span>
            <span className="font-body text-muted-foreground text-sm text-pretty pr-8">
              {t("security.description")}
            </span>
          </Label>
          <Switch
            id="security"
            checked={notifications.securityEmails}
            onCheckedChange={(c) =>
              handleNotificationChange("securityEmails", c)
            }
            disabled
          />
        </div>
        <Separator className="bg-border/50" />
        <div className="flex items-center justify-between space-x-2 rounded-xl p-4 transition-colors hover:bg-muted/50">
          <Label
            htmlFor="marketing"
            className="flex flex-col cursor-pointer items-start"
          >
            <span className="font-heading text-lg font-semibold text-foreground leading-none">
              {t("marketing.title")}
            </span>
            <span className="font-body text-muted-foreground text-sm text-pretty pr-8">
              {t("marketing.description")}
            </span>
          </Label>
          <Switch
            id="marketing"
            checked={notifications.marketingEmails}
            onCheckedChange={(c) =>
              handleNotificationChange("marketingEmails", c)
            }
          />
        </div>
        <Separator className="bg-border/50" />
        <div className="flex items-center justify-between space-x-2 rounded-xl p-4 transition-colors hover:bg-muted/50">
          <Label
            htmlFor="updates"
            className="flex flex-col cursor-pointer items-start"
          >
            <span className="font-heading text-lg font-semibold text-foreground leading-none">
              {tCommon("nav.productUpdates")}
            </span>
            <span className="font-body text-muted-foreground text-sm text-pretty pr-8">
              {t("updates.description")}
            </span>
          </Label>
          <Switch
            id="updates"
            checked={notifications.productUpdates}
            onCheckedChange={(c) =>
              handleNotificationChange("productUpdates", c)
            }
          />
        </div>
        <Separator className="bg-border/50" />
        <div className="flex items-center justify-between space-x-2 rounded-xl p-4 transition-colors hover:bg-muted/50">
          <Label
            htmlFor="digest"
            className="flex flex-col cursor-pointer items-start"
          >
            <span className="font-heading text-lg font-semibold text-foreground leading-none">
              {t("digest.title")}
            </span>
            <span className="font-body text-muted-foreground text-sm text-pretty pr-8">
              {t("digest.description")}
            </span>
          </Label>
          <Switch
            id="digest"
            checked={notifications.weeklyDigest}
            onCheckedChange={(c) => handleNotificationChange("weeklyDigest", c)}
          />
        </div>
      </CardContent>
    </GlowCard>
  );
}
