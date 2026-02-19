/**
 * =============================================================================
 * SUPPORT NOTIFICATION TOAST
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import * as React from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Bell, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

interface SupportNotification {
  conversationId: string;
  userEmail: string;
  userName: string;
  messagePreview: string;
  timestamp: string;
}

// Create notification sound once
let notificationSound: HTMLAudioElement | null = null;
if (typeof window !== "undefined") {
  notificationSound = new Audio(
    "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleAUQUIHO2bV0Fx5Lgtrvlk4NAEM2hL+4gFguPXK+4siLeR0ccY/Xv4Q9HCh7tOSgTQonPXG+4JJYFAtQ",
  );
  notificationSound.volume = 0.5;
}

function playNotificationSound() {
  if (notificationSound) {
    notificationSound.currentTime = 0;
    notificationSound.play().catch(() => {
      // Ignore errors (e.g., user hasn't interacted with page yet)
    });
  }
}

/**
 * Admin Support Notification Toast
 *
 * Subscribes to Supabase broadcast channel for real-time support notifications.
 * Shows toast with sound when escalated conversations receive new messages.
 */
export function AdminSupportNotifications() {
  const router = useRouter();
  const supabase = createClient();
  const t = useTranslations("SuperAdmin.notifications");

  React.useEffect(() => {
    const channel = supabase
      .channel("admin-support-notifications")
      .on("broadcast", { event: "new_escalation" }, (payload) => {
        const notification = payload.payload as SupportNotification;

        // Play sound
        playNotificationSound();

        // Show toast with action
        toast.custom(
          (id) => (
            <div className="flex items-start gap-3 w-full max-w-md bg-background/95 backdrop-blur-xl border border-amber-500/30 rounded-lg p-4 shadow-lg">
              <div className="shrink-0 p-2 rounded-full bg-amber-500/20">
                <Bell className="h-5 w-5 text-amber-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  {t("newSupportRequest")}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {notification.userName} ({notification.userEmail})
                </p>
                <p className="text-xs text-foreground/80 mt-1 line-clamp-2">
                  {notification.messagePreview}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs gap-1"
                    onClick={() => {
                      router.push(
                        `/super-admin/conversations?id=${notification.conversationId}`,
                      );
                      toast.dismiss(id);
                    }}
                  >
                    <MessageCircle className="h-3 w-3" />
                    {t("view")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => toast.dismiss(id)}
                  >
                    {t("dismiss")}
                  </Button>
                </div>
              </div>
            </div>
          ),
          {
            duration: 10000, // 10 seconds
            position: "top-right",
          },
        );
      })
      .on("broadcast", { event: "new_support_message" }, (payload) => {
        const notification = payload.payload as SupportNotification;

        // Play sound
        playNotificationSound();

        // Show simpler toast for follow-up messages
        toast.info(
          t("newMessage", {
            name: notification.userName,
            preview: notification.messagePreview.slice(0, 50),
          }),
          {
            duration: 5000,
            action: {
              label: t("view"),
              onClick: () =>
                router.push(
                  `/super-admin/conversations?id=${notification.conversationId}`,
                ),
            },
            icon: <MessageCircle className="h-4 w-4" />,
          },
        );
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, router, t]);

  // This component renders nothing - it's just for the subscription
  return null;
}
