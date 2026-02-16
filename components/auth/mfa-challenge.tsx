/**
 * =============================================================================
 * MFA CHALLENGE
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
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
 * =============================================================================
 */

import { useState } from "react";
import { ShieldCheck, Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { challengeAndVerifyMfa } from "@/app/actions/mfa";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
} from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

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
 */
export function MfaChallenge({
  factorId,
  onVerified,
  onCancel,
}: MfaChallengeProps) {
  const t = useTranslations("Auth");
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);

  const handleVerify = async () => {
    if (code.length !== 6) return;

    setVerifying(true);
    const result = await challengeAndVerifyMfa(factorId, code);

    if (result.success) {
      toast.success(t("mfaSuccess"));
      onVerified();
    } else {
      toast.error(result.error || t("mfaInvalid"));
      setCode("");
    }

    setVerifying(false);
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {/* Icon */}
      <div className="flex size-16 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-400">
        <ShieldCheck className="size-8" />
      </div>

      {/* Heading */}
      <div className="text-center space-y-2">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
          {t("mfaTitle")}
        </h2>
        <p className="text-sm text-muted-foreground max-w-xs">{t("mfaDesc")}</p>
      </div>

      {/* OTP Input */}
      <div className="flex justify-center">
        <InputOTP
          maxLength={6}
          value={code}
          onChange={setCode}
          onComplete={handleVerify}
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </div>

      {/* Verify button */}
      <Button
        onClick={handleVerify}
        disabled={code.length !== 6 || verifying}
        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white"
        size="lg"
      >
        {verifying ? (
          <>
            <Loader2 className="mr-2 size-4 animate-spin" />
            {t("mfaVerifying")}
          </>
        ) : (
          t("mfaVerify")
        )}
      </Button>

      {/* Back link */}
      <button
        onClick={onCancel}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="size-3.5" />
        {t("mfaUseDifferent")}
      </button>
    </div>
  );
}
