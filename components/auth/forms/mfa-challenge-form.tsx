/**
 * =============================================================================
 * MFA CHALLENGE
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

/**
 * =============================================================================
 * MFA CHALLENGE COMPONENT
 * =============================================================================
 *
 * Shown during login when the user has MFA enabled.
 * After password authentication succeeds but AAL is still aal1,
 * this component prompts for the TOTP code to upgrade to aal2.
 *
 * Uses the browser Supabase client directly (not a server action) because
 * the session was established by the browser client's signInWithPassword(),
 * and server actions may not have the session cookies synced yet.
 *
 * =============================================================================
 */

import { useState, useRef } from "react";
import { ShieldCheck, ArrowLeft, LogIn } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
} from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { m } from "motion/react";

// =============================================================================
// CONSTANTS
// =============================================================================

/** Maximum incorrect TOTP attempts before session lockout */
const MAX_FAILED_ATTEMPTS = 3;

// =============================================================================
// TYPES
// =============================================================================

interface MfaChallengeProps {
  factorId: string;
  onVerified: () => void;
  onCancel: () => void;
}

// =============================================================================
// COMPONENT
// =============================================================================

/**
 * Mfa Challenge component.
 *
 * Includes brute-force protection: after MAX_FAILED_ATTEMPTS incorrect codes,
 * the aal1 session is destroyed and the user is redirected to /login.
 */
export function MfaChallenge({
  factorId,
  onVerified,
  onCancel,
}: MfaChallengeProps) {
  const t = useTranslations("Auth");
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const failedAttempts = useRef(0);

  const handleVerify = async () => {
    if (code.length !== 6) return;

    setVerifying(true);

    try {
      // Use browser client directly — session was established by browser's
      // signInWithPassword(), so mfa.challengeAndVerify must run on the
      // same client to access the session context.
      const supabase = createClient();
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId,
        code,
      });

      if (error) {
        failedAttempts.current += 1;

        // ── BRUTE FORCE LOCKOUT ────────────────────────────────────────
        if (failedAttempts.current >= MAX_FAILED_ATTEMPTS) {
          // Destroy the aal1 session so the attacker can't retry
          await supabase.auth.signOut();
          // Hard redirect with error param — toast is shown on /login page
          window.location.assign("/login?error=mfa_locked");
          return;
        }

        toast.error(error.message || t("mfaInvalid"));
        setCode("");
      } else {
        onVerified();
      }
    } catch {
      failedAttempts.current += 1;

      if (failedAttempts.current >= MAX_FAILED_ATTEMPTS) {
        const supabase = createClient();
        await supabase.auth.signOut();
        window.location.assign("/login?error=mfa_locked");
        return;
      }

      toast.error(t("mfaInvalid"));
      setCode("");
    }

    setVerifying(false);
  };

  return (
    <m.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className="flex flex-col items-center gap-6 w-full"
    >
      {/* Mobile Logo */}
      <div className="flex justify-center -mb-2 lg:hidden w-full">
        <Image
          src="/logo.png"
          alt="Logo"
          width={170}
          height={32}
          priority
          className="dark:hidden object-contain"
          style={{ width: "auto", height: "auto" }}
        />
        <Image
          src="/logo-light.png"
          alt="Logo"
          width={170}
          height={32}
          priority
          className="hidden dark:block object-contain"
          style={{ width: "auto", height: "auto" }}
        />
      </div>

      {/* Icon */}
      <div className="relative flex size-16 items-center justify-center rounded-2xl border border-white/20 dark:border-white/10 bg-white/50 dark:bg-white/5 shadow-2xl backdrop-blur-xl">
        <div className="absolute inset-0 rounded-2xl bg-linear-to-tr from-primary/20 via-primary/5 to-transparent opacity-50" />
        <ShieldCheck className="relative z-10 size-8 text-primary" />
      </div>

      {/* Heading */}
      <div className="text-center space-y-2">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
          {t("mfaTitle")}
        </h2>
        <p className="text-sm text-muted-foreground max-w-xs">{t("mfaDesc")}</p>
      </div>

      {/* OTP Input */}
      <m.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="flex justify-center w-full"
      >
        <InputOTP
          maxLength={6}
          value={code}
          onChange={setCode}
          onComplete={handleVerify}
          autoFocus
        >
          <InputOTPGroup>
            <InputOTPSlot
              index={0}
              className="w-12 h-14 text-base sm:text-lg bg-white/50 dark:bg-white/5 border border-white/20 dark:border-white/10 backdrop-blur-md"
            />
            <InputOTPSlot
              index={1}
              className="w-12 h-14 text-base sm:text-lg bg-white/50 dark:bg-white/5 border border-white/20 dark:border-white/10 backdrop-blur-md"
            />
            <InputOTPSlot
              index={2}
              className="w-12 h-14 text-base sm:text-lg bg-white/50 dark:bg-white/5 border border-white/20 dark:border-white/10 backdrop-blur-md"
            />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot
              index={3}
              className="w-12 h-14 text-base sm:text-lg bg-white/50 dark:bg-white/5 border border-white/20 dark:border-white/10 backdrop-blur-md"
            />
            <InputOTPSlot
              index={4}
              className="w-12 h-14 text-base sm:text-lg bg-white/50 dark:bg-white/5 border border-white/20 dark:border-white/10 backdrop-blur-md"
            />
            <InputOTPSlot
              index={5}
              className="w-12 h-14 text-base sm:text-lg bg-white/50 dark:bg-white/5 border border-white/20 dark:border-white/10 backdrop-blur-md"
            />
          </InputOTPGroup>
        </InputOTP>
      </m.div>

      {/* Verify button */}
      <m.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="w-full flex justify-center mt-2"
      >
        <Button
          onClick={handleVerify}
          disabled={code.length !== 6 || verifying}
          className="w-full group relative overflow-hidden transition-all duration-300 hover:shadow-[0_0_2rem_-0.5rem_var(--color-primary)] font-heading"
          size="lg"
        >
          <div className="absolute inset-0 bg-linear-to-r from-primary/80 via-primary to-primary/80 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          <span className="relative flex items-center justify-center">
            {verifying ? (
              <>
                <span className="mr-1 animate-spin">⏳</span>
                {t("mfaVerifying")}
              </>
            ) : (
              <>
                {t("mfaVerify")}
                <LogIn className="ml-1 w-5 h-5" />
              </>
            )}
          </span>
        </Button>
      </m.div>

      {/* Back link */}
      <m.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        onClick={onCancel}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group"
      >
        <ArrowLeft className="size-3.5 group-hover:-translate-x-1 transition-transform" />
        {t("mfaUseDifferent")}
      </m.button>
    </m.div>
  );
}
