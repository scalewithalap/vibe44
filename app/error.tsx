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
 * Premium Global Error component.
 * Implements "Glassmorphism 2.0" with immersive backgrounds and motion.
 */
export default function GlobalError({ error, reset }: ErrorProps) {
  const t = useTranslations("GlobalError");
  const tCommon = useTranslations("Common");

  useEffect(() => {
    // Report to Sentry
    Sentry.captureException(error);

    // Log error to console in development
    log.error("[GlobalError]", error);

    // Track error for analytics (if available)
    const datafast =
      typeof window !== "undefined"
        ? (window as Window & { datafast?: DatafastTracker }).datafast
        : undefined;
    if (typeof datafast === "function") {
      datafast("error", {
        error_type: error.name,
        message: error.message?.slice(0, 255),
        digest: error.digest || "unknown",
      });
    }
  }, [error]);

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-background px-4">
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

      {/* Animated Blob 3 (Center) */}
      <m.div
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.05, 0.15, 0.05],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[600px] rounded-full bg-rose-500/5 blur-[140px]"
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
            {/* Massive Integrated 500 Display */}
            <div className="relative mb-2 flex flex-col items-center">
              <m.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
                className="relative"
              >
                <span className="font-heading text-8xl md:text-9xl font-black tracking-tighter text-transparent bg-clip-text bg-linear-to-br from-red-500 via-rose-500 to-red-500/20 drop-shadow-[0_10px_40px_rgba(244,63,94,0.2)]">
                  500
                </span>

                {/* Floating Icon Badge */}
                <m.div
                  animate={{ y: [0, -8, 0], rotate: [0, 5, -5, 0] }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute -top-6 -right-6 md:-right-8 size-14 md:size-16 flex items-center justify-center rounded-2xl bg-background/60 border border-white/10 backdrop-blur-md shadow-2xl text-rose-500"
                >
                  <AlertTriangle className="size-7 md:size-8" />
                </m.div>
              </m.div>
            </div>

            {/* Typography */}
            <m.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-2"
            >
              {t("title")}
            </m.h1>

            <m.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mx-auto mb-6 max-w-sm text-base md:text-lg leading-relaxed text-muted-foreground font-body"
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
                    Debug Information
                  </span>
                </div>
                <p className="text-sm font-medium font-mono text-foreground wrap-break-word">
                  {error.name}: {error.message}
                </p>
                {error.digest && (
                  <p className="mt-2 text-[10px] font-mono text-muted-foreground opacity-60">
                    ID: {error.digest}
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
                className="group relative h-14 w-full overflow-hidden rounded-2xl bg-rose-600 text-lg font-bold text-white shadow-lg transition-all hover:scale-[1.02] hover:bg-rose-500 hover:shadow-rose-500/25 active:scale-[0.98]"
              >
                <RefreshCw className="size-5 transition-transform group-hover:rotate-180 duration-500" />
                {tCommon("tryAgain")}
              </Button>

              <div className="grid grid-cols-2 gap-4">
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-14 rounded-2xl border-border/50 bg-background/50 text-base font-semibold backdrop-blur-sm transition-all hover:bg-accent hover:text-accent-foreground"
                >
                  <Link href="/">
                    <Home className="size-4" />
                    {t("home")}
                  </Link>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-14 rounded-2xl border-border/50 bg-background/50 text-base font-semibold backdrop-blur-sm transition-all hover:bg-accent hover:text-accent-foreground"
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
