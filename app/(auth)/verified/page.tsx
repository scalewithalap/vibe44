/**
 * =============================================================================
 * VERIFIED PAGE
 * =============================================================================
 *
 * Intermediate page after email verification. Signs the user out client-side
 * (clearing all auth cookies cleanly) then redirects to /login.
 *
 * WHY: The auth callback route exchanges the PKCE code for a session, which
 * sets auth cookies. Server-side signOut() in the same request conflicts with
 * those cookies. This page handles sign-out in a clean, separate client-side
 * request to avoid the race condition.
 *
 * @see app/auth/callback/route.ts for the PKCE code exchange
 * =============================================================================
 */

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { m } from "motion/react";
import { AuthBranding } from "@/components/auth/common/auth-pages-branding";

export default function VerifiedPage() {
  const router = useRouter();
  const t = useTranslations("Auth");

  useEffect(() => {
    let active = true;
    let timerId: NodeJS.Timeout | undefined;

    async function signOutAndRedirect() {
      const supabase = createClient();
      await supabase.auth.signOut();

      if (!active) return;

      // Add a slight delay so the user can read the success message briefly
      // before being abruptly redirected.
      timerId = setTimeout(() => {
        if (active) {
          router.replace("/login");
        }
      }, 2500);
    }

    signOutAndRedirect();

    return () => {
      active = false;
      if (timerId) {
        clearTimeout(timerId);
      }
    };
  }, [router]);

  return (
    <div className="flex min-h-screen w-full">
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
        className="relative flex w-full lg:w-1/2 flex-col justify-center bg-background px-6 py-12 sm:px-12 lg:px-16 xl:px-24 overflow-hidden"
      >
        {/* Ambient Gradient Orb */}
        <div className="absolute -top-[5%] -left-[10%] h-[600px] w-[600px] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-md mx-auto text-center space-y-6">
          <m.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 400,
              damping: 25,
              delay: 0.1,
            }}
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 dark:bg-emerald-500/20"
          >
            <CheckCircle2 className="h-10 w-10 text-emerald-500" />
          </m.div>

          <h1 className="font-heading text-3xl font-bold bg-clip-text text-transparent bg-linear-to-r from-foreground to-foreground/70">
            {t("verifiedTitle")}
          </h1>
          <p className="text-muted-foreground">{t("verifiedDesc")}</p>

          <div className="flex items-center justify-center gap-2 text-md font-medium text-foreground pt-4">
            <span>{t("verifiedRedirecting")}</span>
            <span className="animate-spin text-xl">⏳</span>
          </div>
        </div>
      </m.div>
    </div>
  );
}
