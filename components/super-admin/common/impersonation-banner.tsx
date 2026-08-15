/**
 * =============================================================================
 * IMPERSONATION BANNER
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import {
  useState,
  useEffect,
  useCallback,
  useTransition,
  useLayoutEffect,
} from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Clock } from "lucide-react";
import { stopImpersonationAction } from "@/app/actions/impersonation";
import { toast } from "sonner";
import { m, AnimatePresence } from "motion/react";
import { useTranslations } from "next-intl";

interface ImpersonationBannerProps {
  targetEmail: string;
  remainingMs: number;
}

/**
 * Impersonation Banner component.
 */
export function ImpersonationBanner({
  targetEmail,
  remainingMs,
}: ImpersonationBannerProps) {
  const t = useTranslations("SuperAdmin.Impersonation");
  const [isPending, startTransition] = useTransition();
  const [timeLeft, setTimeLeft] = useState(remainingMs);
  const [hasStopped, setHasStopped] = useState(false);

  const handleStop = useCallback(() => {
    if (hasStopped) return;
    setHasStopped(true);

    startTransition(async () => {
      const result = await stopImpersonationAction();
      if (result.success) {
        toast.success(t("stopSuccess"));
        // Force hard refresh to clear any cached data
        window.location.assign("/super-admin/users");
      } else {
        toast.error(t("stopError"));
      }
    });
  }, [hasStopped, startTransition, t]);

  // Countdown timer — uses ref to avoid stale closure and interval recreation
  useEffect(() => {
    if (remainingMs <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 100;
        if (next <= 0) {
          clearInterval(interval);
          return 0;
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [remainingMs]);

  // Handle auto-stop on expiry
  useEffect(() => {
    if (timeLeft === 0 && remainingMs > 0 && !hasStopped && !isPending) {
      handleStop();
    }
  }, [timeLeft, handleStop, remainingMs, hasStopped, isPending]);

  const isVisible = timeLeft > 0 && !hasStopped;

  // Sync layout height variable instantly on visibility change
  // useLayoutEffect ensures this happens before the browser paints the first frame of the exit animation
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--topbar-height", isVisible ? "48px" : "0px");

    // Clean up on unmount just in case
    return () => {
      if (!isVisible) {
        root.style.setProperty("--topbar-height", "0px");
      }
    };
  }, [isVisible]);

  // Format time as MM:SS
  const minutes = Math.floor(timeLeft / 60000);
  const seconds = Math.floor((timeLeft % 60000) / 1000);
  const formattedTime = `${minutes}:${seconds.toString().padStart(2, "0")}`;

  return (
    <>
      {/* SSR Support: Set the variable immediately if rendered on server */}
      {isVisible && (
        <style
          dangerouslySetInnerHTML={{
            __html: `:root { --topbar-height: 48px; }`,
          }}
        />
      )}
      <AnimatePresence>
        {isVisible && (
          <m.div
            initial={{ y: -48, opacity: 0, height: 48 }}
            animate={{ y: 0, opacity: 1, height: 48 }}
            exit={{
              y: -48,
              opacity: 0,
              height: 0,
              transition: {
                height: { duration: 0.1, ease: "circIn" },
                opacity: { duration: 0.1 },
                y: { duration: 0.2 },
              },
            }}
            className="sticky top-0 w-full z-100 flex items-center justify-center gap-6 bg-amber-50/80 dark:bg-amber-950/20 backdrop-blur-2xl border-b border-amber-500/20 px-4 shadow-lg shadow-amber-500/5 transition-all duration-500 key-impersonation-banner overflow-hidden"
          >
            {/* Crystal Shine Overlay */}
            <div className="absolute inset-0 bg-linear-to-r from-amber-500/5 via-transparent to-amber-500/5 pointer-events-none" />

            <div className="relative z-10 flex items-center gap-8">
              <div className="flex items-center gap-2.5">
                <m.div
                  animate={{
                    scale: [1, 1.1, 1],
                    opacity: [1, 0.8, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <AlertTriangle className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400" />
                </m.div>
                <span className="font-heading text-sm font-semibold tracking-tight text-amber-900 dark:text-amber-100 uppercase">
                  {t("banner", { email: targetEmail })}
                </span>
              </div>

              <div className="flex items-center gap-1.5 rounded-full bg-amber-500/10 dark:bg-amber-400/10 border border-amber-500/20 px-3 py-1 text-[11px] font-mono font-bold text-amber-700 dark:text-amber-400 shadow-inner">
                <Clock className="h-3.5 w-3.5" />
                <span>{formattedTime}</span>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleStop}
                disabled={isPending}
                className="group relative h-8 px-4 font-heading text-xs font-bold text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 dark:hover:bg-amber-400/10 border border-amber-500/20 rounded-lg transition-all duration-300"
              >
                <span className="relative z-10">{t("stop")}</span>
                {isPending ? (
                  <span className="ml-2 h-3.5 w-3.5 animate-spin inline-flex items-center justify-center">
                    ⏳
                  </span>
                ) : null}
                <div className="absolute inset-0 rounded-lg bg-amber-500/0 group-hover:bg-amber-500/5 transition-colors" />
              </Button>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
