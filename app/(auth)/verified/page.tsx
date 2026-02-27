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
import { CheckCircle2, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { m } from "motion/react";
import { GlowCard } from "@/components/ui/glow-card";

export default function VerifiedPage() {
  const router = useRouter();
  const t = useTranslations("Auth");

  useEffect(() => {
    async function signOutAndRedirect() {
      const supabase = createClient();
      await supabase.auth.signOut();

      // Add a slight delay so the user can read the success message briefly
      // before being abruptly redirected.
      setTimeout(() => {
        router.replace("/login");
      }, 2500);
    }
    signOutAndRedirect();
  }, [router]);

  return (
    <div className="flex w-full flex-col items-center justify-center p-4">
      <m.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="w-full max-w-sm"
      >
        <GlowCard color="emerald" className="p-8 text-center">
          <m.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 400,
              damping: 25,
              delay: 0.1,
            }}
            className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10"
          >
            <CheckCircle2 className="h-8 w-8 text-emerald-500" />
          </m.div>

          <h1 className="font-heading mb-2 text-2xl text-foreground">
            {t("verifiedTitle")}
          </h1>
          <p className="font-body mb-8 text-sm text-muted-foreground">
            {t("verifiedDesc")}
          </p>

          <div className="flex items-center justify-center gap-2 text-sm text-foreground/80">
            <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
            <span>{t("verifiedRedirecting")}</span>
          </div>
        </GlowCard>
      </m.div>
    </div>
  );
}
