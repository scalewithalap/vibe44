/**
 * =============================================================================
 * CONVERSATIONS
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

"use client";

import { useState, useEffect } from "react";
import {
  MessageSquare,
  TrendingUp,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import { ConversationsPanel } from "@/components/super-admin/conversations/conversations-panel";
import { AdminPageShell } from "@/components/super-admin/common/page-shell";
import { AdminStatsCard } from "@/components/super-admin/common/stats-card";
import { createClient } from "@/lib/supabase/client";
import { useTranslations } from "next-intl";

interface ConversationStats {
  total: number;
  active: number;
  resolved: number;
  escalated: number;
}

/**
 * =============================================================================
 * ADMIN CONVERSATIONS PAGE
 * =============================================================================
 *
 * Monitoring dashboard for AI-user interactions.
 *
 * ARCHITECTURE:
 * - **Client-Side Data**: Fetches ticket stats from `/api/super-admin/support-tickets`.
 * - **Glassmorphism 2.0**: Stats cards use standard glassmorphic style.
 */
export default function AdminConversationsPage() {
  const t = useTranslations("SuperAdmin.conversations");
  const tCommon = useTranslations("Common");

  const [stats, setStats] = useState<ConversationStats>({
    total: 0,
    active: 0,
    resolved: 0,
    escalated: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/super-admin/conversations");
      if (res.ok) {
        const data = await res.json();
        // Compute stats from AI conversation data
        const conversations = data.conversations || [];
        const total = conversations.length;
        const active = conversations.filter(
          (c: { status: string }) => c.status === "active",
        ).length;
        const resolved = conversations.filter(
          (c: { status: string }) => c.status === "resolved",
        ).length;
        const escalated = conversations.filter(
          (c: { status: string }) => c.status === "escalated",
        ).length;

        setStats({ total, active, resolved, escalated });
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    // Subscribe to real-time updates via broadcast channel
    const supabase = createClient();
    const channel = supabase
      .channel("admin-conversations-updates")
      .on("broadcast", { event: "new_conversation" }, () => {
        fetchStats();
      })
      .on("broadcast", { event: "new_message" }, () => {
        fetchStats();
      })
      .on("broadcast", { event: "conversation_escalated" }, () => {
        fetchStats();
      })
      .on("broadcast", { event: "new_offline_ticket" }, () => {
        fetchStats();
      })
      .subscribe();

    // Also subscribe to postgres_changes for INSERT, DELETE, UPDATE on ai_conversations
    // This ensures stats update for all operations including delete
    const dbChannel = supabase
      .channel("admin-stats-realtime")
      .on(
        "postgres_changes",
        {
          event: "*", // Listen to all events (INSERT, DELETE, UPDATE)
          schema: "public",
          table: "ai_conversations",
        },
        () => {
          fetchStats();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(dbChannel);
    };
  }, []);

  return (
    <AdminPageShell title={t("title")} description={t("description")}>
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <AdminStatsCard
          title={t("stats.total")}
          value={stats.total}
          icon={MessageSquare}
          loading={loading}
          subtitle={t("stats.fromSupport")}
        />
        <AdminStatsCard
          title={tCommon("Status.active")}
          value={stats.active}
          icon={TrendingUp}
          loading={loading}
          trend="neutral"
          trendValue={t("stats.live")}
          className="bg-blue-500/5 border-blue-200/20"
        />
        <AdminStatsCard
          title={tCommon("Status.resolved")}
          value={stats.resolved}
          icon={CheckCircle}
          loading={loading}
          trend="up"
          trendValue={tCommon("done")}
          className="bg-emerald-500/5 border-emerald-200/20"
        />
        <AdminStatsCard
          title={t("stats.escalated")}
          value={stats.escalated}
          icon={AlertTriangle}
          loading={loading}
          trend="down"
          trendValue={t("stats.actionReq")}
          className="bg-amber-500/5 border-amber-200/20"
        />
      </div>

      {/* Conversations Panel */}
      <ConversationsPanel />
    </AdminPageShell>
  );
}
