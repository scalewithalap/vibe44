"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { isDevMode, config } from "@/lib/config";
import { AlertTriangle, RefreshCw, Home, Bug } from "lucide-react";
import { m } from "motion/react";
import { Button } from "@/components/ui/button";
import { GlowCard } from "@/components/ui/glow-card";
import { log } from "@/lib/system/logger";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

type DatafastTracker = (
  eventName: string,
  properties: Record<string, string | undefined>,
) => void;

/**
 * Premium Protected Error component.
 * Implements "Glassmorphism 2.0" with immersive backgrounds and motion.
 */
export default function ProtectedError({ error, reset }: ErrorProps) {
  const t = useTranslations("DashboardError");
  const tCommon = useTranslations("Common");

  useEffect(() => {
    // Report to Sentry
    Sentry.captureException(error);

    // Log error to console in development
    log.error("[ProtectedError]", error);

    // Track error for analytics (if available)
    const datafast =
      typeof window !== "undefined"
        ? (window as Window & { datafast?: DatafastTracker }).datafast
        : undefined;
    if (typeof datafast === "function") {
      datafast("error", {
        error_context: "protected_dashboard",
        error_type: error.name,
        message: error.message?.slice(0, 255),
        digest: error.digest || "unknown",
      });
    }
  }, [error]);

  return (
    <div className="relative h-full min-h-screen w-full flex items-center justify-center overflow-hidden rounded-3xl bg-background/50 px-4">
      {/* Animated Blob 1 (Top-Right) */}
      <m.div
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, -90, 0],
          x: [0, -50, 0],
          y: [0, 50, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear",
        }}
        className="absolute -top-40 -right-40 size-[500px] rounded-full bg-red-500/10 blur-[120px]"
      />

      {/* Animated Blob 2 (Bottom-Left) */}
      <m.div
        animate={{
          scale: [1, 1.1, 1],
          rotate: [0, 90, 0],
          x: [0, 30, 0],
          y: [0, -60, 0],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "linear",
        }}
        className="absolute -bottom-40 -left-40 size-[500px] rounded-full bg-violet-500/10 blur-[120px]"
      />

      <div className="relative z-10 w-full max-w-lg">
        <GlowCard
          color="rose"
          className="text-center shadow-2xl backdrop-blur-3xl border-white/10 p-8 md:p-12"
        >
          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Integrated Warning Display */}
            <div className="relative mb-2 flex flex-col items-center">
              <m.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
                className="relative"
              >
                <div className="flex items-center justify-center size-24 md:size-32 rounded-3xl bg-red-500/10 border border-red-500/20 backdrop-blur-md shadow-2xl text-red-500 mb-4">
                  <AlertTriangle className="size-12 md:size-16" />
                </div>
              </m.div>
            </div>

            {/* Typography */}
            <m.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-foreground mb-2"
            >
              {t("title")}
            </m.h1>

            <m.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mx-auto mb-6 max-w-sm text-sm md:text-base leading-relaxed text-muted-foreground font-body"
            >
              {t("description")}
            </m.p>

            {/* Error Details (Dev Mode Only) */}
            {isDevMode() && (
              <m.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.45 }}
                className="mb-8 rounded-2xl bg-black/5 dark:bg-white/5 border border-white/5 p-4 text-left overflow-hidden"
              >
                <div className="flex items-center gap-2 mb-2 text-rose-500">
                  <Bug className="size-4" />
                  <span className="text-xs font-bold font-heading uppercase tracking-widest">
                    Dashboard Debug HUD
                  </span>
                </div>
                <p className="text-sm font-medium font-mono text-foreground wrap-break-word">
                  {error.name}: {error.message}
                </p>
                {error.digest && (
                  <p className="mt-2 text-[10px] font-mono text-muted-foreground opacity-60">
                    Trace ID: {error.digest}
                  </p>
                )}
              </m.div>
            )}

            {/* Actions */}
            <m.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col gap-4"
            >
              <Button
                onClick={reset}
                size="lg"
                className="group relative h-14 w-full overflow-hidden rounded-2xl bg-red-600 text-lg font-bold text-white shadow-lg transition-all hover:scale-[1.02] hover:bg-red-500 hover:shadow-red-500/25 active:scale-[0.98]"
              >
                <RefreshCw className="size-5 transition-transform group-hover:rotate-180 duration-500" />
                {tCommon("tryAgain")}
              </Button>

              <div className="grid grid-cols-2 gap-4">
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-14 rounded-2xl border-border/50 bg-background/50 text-sm font-semibold backdrop-blur-sm transition-all hover:bg-accent hover:text-accent-foreground"
                >
                  <Link href="/dashboard">
                    <Home className="size-4" />
                    {tCommon("dashboard")}
                  </Link>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-14 rounded-2xl border-border/50 bg-background/50 text-sm font-semibold backdrop-blur-sm transition-all hover:bg-accent hover:text-accent-foreground"
                >
                  <Link href={`mailto:${config.app.supportEmail}`}>
                    <Bug className="size-4" />
                    {t("report")}
                  </Link>
                </Button>
              </div>
            </m.div>
          </m.div>
        </GlowCard>
      </div>
    </div>
  );
}
