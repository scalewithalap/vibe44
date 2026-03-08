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

import { useState, useEffect, useCallback, useRef, useTransition } from "react";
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
  const handleStopRef = useRef<() => void>(() => {});

  const handleStop = useCallback(() => {
    startTransition(async () => {
      const result = await stopImpersonationAction();
      if (result.success) {
        toast.success(t("stopSuccess"));
        // Force hard refresh to clear any cached data
        window.location.href = "/super-admin/users";
      } else {
        toast.error(t("stopError"));
      }
    });
  }, [startTransition, t]);

  // Keep ref in sync with latest handleStop
  useEffect(() => {
    handleStopRef.current = handleStop;
  }, [handleStop]);

  // Countdown timer — uses ref to avoid stale closure and interval recreation
  useEffect(() => {
    if (remainingMs <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1000;
        if (next <= 0) {
          clearInterval(interval);
          handleStopRef.current(); // Auto-stop on expiry via ref
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [remainingMs]);

  // Format time as MM:SS
  const minutes = Math.floor(timeLeft / 60000);
  const seconds = Math.floor((timeLeft % 60000) / 1000);
  const formattedTime = `${minutes}:${seconds.toString().padStart(2, "0")}`;

  if (timeLeft <= 0) return null;

  return (
    <AnimatePresence>
      <m.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -50, opacity: 0 }}
        className="fixed top-0 left-0 right-0 z-100 flex items-center justify-center gap-4 bg-amber-500/10 border-b border-amber-500/20 backdrop-blur-xl px-4 py-2 text-sm font-medium text-amber-500 shadow-lg shadow-amber-500/5 key-impersonation-banner"
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          <span>{t("banner", { email: targetEmail })}</span>
        </div>

        <div className="flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-mono">
          <Clock className="h-3 w-3" />
          <span>{formattedTime}</span>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleStop}
          disabled={isPending}
          className="h-7 px-3 text-xs hover:bg-amber-500/20 hover:text-amber-500"
        >
          {t("stop")}
          {isPending ? (
            <span className="ml-1 h-3 w-3 animate-spin inline-flex items-center justify-center">
              ⏳
            </span>
          ) : null}
        </Button>
      </m.div>
    </AnimatePresence>
  );
}
