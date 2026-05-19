/**
 * =============================================================================
 * EMAIL CONFIRMATION PAGE
 * =============================================================================
 *
 * Intermediate page between the email confirmation link and OTP verification.
 * This prevents email prefetchers/scanners from consuming the OTP token.
 *
 * Flow:
 * 1. Email link → /confirm-email?token_hash=...&type=signup
 * 2. Prefetcher loads this page (just HTML, no auto-verification) → safe
 * 3. Real user clicks "Confirm Email" button → POST /auth/confirm
 * 4. Server verifies OTP → redirects to /verified
 *
 * @see app/auth/confirm/route.ts for the server-side verification
 * =============================================================================
 */

"use client";

import { useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle, Mail, Loader2 } from "lucide-react";
import { m } from "motion/react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { AuthBranding } from "@/components/auth/common/auth-pages-branding";
import Link from "next/link";

export default function ConfirmEmailPage() {
  const t = useTranslations("Auth");
  const searchParams = useSearchParams();
  const router = useRouter();

  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = useCallback(async () => {
    if (!tokenHash || !type) {
      setError(t("confirmExpired"));
      return;
    }

    setIsVerifying(true);
    setError(null);

    try {
      const response = await fetch("/auth/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token_hash: tokenHash, type }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        // If the OTP is expired or consumed, show a specific message
        setError(t("confirmExpired"));
        return;
      }

      setIsVerified(true);

      // Short delay so the user sees the success state before redirect
      setTimeout(() => {
        router.replace("/verified");
      }, 1500);
    } catch {
      setError(t("confirmExpired"));
    } finally {
      setIsVerifying(false);
    }
  }, [tokenHash, type, t, router]);

  // Missing params — invalid or expired link
  const hasValidParams = Boolean(tokenHash && type);

  return (
    <div className="flex min-h-screen w-full relative items-center justify-center lg:items-stretch lg:justify-normal overflow-hidden">
      {/* Mobile Ambient Background */}
      <div className="absolute inset-0 lg:hidden pointer-events-none">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="absolute top-[10%] left-[10%] h-[300px] w-[300px] rounded-full bg-primary/20 blur-[100px]" />
        <div className="absolute bottom-[10%] right-[10%] h-[300px] w-[300px] rounded-full bg-primary/20 blur-[100px]" />
      </div>

      {/* Left Panel - Branding */}
      <AuthBranding
        title={t("shipNextSaaS")}
        highlight={t("minutesWithAI")}
        description={t("joinHighGrowth")}
      />

      {/* Right Panel - Content */}
      <m.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="relative flex w-[calc(100%-2rem)] sm:w-[calc(100%-4rem)] max-w-lg lg:max-w-none lg:w-1/2 flex-col items-center justify-center bg-white/50 dark:bg-white/5 lg:bg-background lg:dark:bg-background backdrop-blur-2xl lg:backdrop-blur-none px-6 py-10 sm:px-10 sm:py-14 lg:px-16 xl:px-24 overflow-hidden rounded-3xl lg:rounded-none border border-white/20 dark:border-white/10 lg:border-none shadow-2xl lg:shadow-none my-8 lg:my-0 z-10"
      >
        {/* Ambient Gradient Orb */}
        <div className="absolute top-[-5%] left-[-10%] h-[600px] w-[600px] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-md mx-auto text-center space-y-6">
          {/* Success State */}
          {isVerified ? (
            <>
              <m.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 25,
                }}
                className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 dark:bg-emerald-500/20"
              >
                <CheckCircle2 className="h-10 w-10 text-emerald-500" />
              </m.div>
              <h1 className="font-heading text-3xl font-bold bg-clip-text text-transparent bg-linear-to-r from-foreground to-foreground/70">
                {t("confirmSuccess")}
              </h1>
              <p className="text-muted-foreground">{t("verifiedDesc")}</p>
              <div className="flex items-center justify-center gap-2 text-md font-medium text-foreground pt-4">
                <span>{t("verifiedRedirecting")}</span>
                <span className="animate-spin text-xl">⏳</span>
              </div>
            </>
          ) : (
            <>
              {/* Icon */}
              <m.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 25,
                  delay: 0.1,
                }}
                className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 dark:bg-primary/20"
              >
                <Mail className="h-10 w-10 text-primary" />
              </m.div>

              <h1 className="font-heading text-3xl font-bold bg-clip-text text-transparent bg-linear-to-r from-foreground to-foreground/70">
                {t("confirmTitle")}
              </h1>
              <p className="text-muted-foreground">{t("confirmDesc")}</p>

              {/* Error State */}
              {error && (
                <m.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="flex items-center rounded-lg border-2 border-red-500/30 bg-red-500/5 px-4 py-3 text-sm dark:text-red-500 text-red-600 font-semibold"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <p className="flex-1 text-left">{error}</p>
                </m.div>
              )}

              {/* Confirm Button */}
              {hasValidParams && !error ? (
                <Button
                  onClick={handleConfirm}
                  disabled={isVerifying}
                  className="w-full h-12 text-base font-semibold rounded-lg bg-primary text-primary-foreground hover:text-primary hover:bg-primary/5 transition-all duration-300 shadow-lg hover:border hover:border-primary hover:shadow-primary/20 tracking-tight"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      {t("confirmVerifying")}
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-5 w-5" />
                      {t("confirmButton")}
                    </>
                  )}
                </Button>
              ) : (
                <div className="space-y-4">
                  {!hasValidParams && !error && (
                    <m.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center rounded-lg border-2 border-red-500/30 bg-red-500/5 px-4 py-3 text-sm dark:text-red-500 text-red-600 font-semibold"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <p className="flex-1 text-left">{t("confirmExpired")}</p>
                    </m.div>
                  )}
                  <Button asChild variant="outline" className="w-full h-12">
                    <Link href="/signup">{t("confirmResend")}</Link>
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </m.div>
    </div>
  );
}
