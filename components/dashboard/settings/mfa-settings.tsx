/**
 * =============================================================================
 * MFA SETTINGS
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

/**
 * =============================================================================
 * MFA SETTINGS COMPONENT
 * =============================================================================
 *
 * TOTP MFA management in Settings → Security tab.
 * Enable/Disable MFA with QR code enrollment dialog.
 *
 * Design: Glassmorphism 2.0 card with Shield icon.
 * =============================================================================
 */

import { useTranslations } from "next-intl";
import { useState, useEffect, useCallback } from "react";
import {
  Shield,
  ShieldCheck,
  ShieldOff,
  Copy,
  Check,
  CornerDownLeft,
} from "lucide-react";
import { toast } from "sonner";
import {
  enrollMfa,
  verifyMfaEnrollment,
  getMfaStatus,
  listMfaFactors,
  unenrollMfa,
} from "@/app/actions/mfa";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
} from "@/components/ui/input-otp";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { AlertCircle } from "lucide-react";
import { createBrowserClient } from "@/lib/auth/client";

// =============================================================================
// COMPONENT
// =============================================================================

/**
 * Mfa Settings component.
 */
export function MfaSettings() {
  const t = useTranslations("Security.Mfa");
  const tActions = useTranslations("serverActions");
  const [loading, setLoading] = useState(true);
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [factorId, setFactorId] = useState<string | null>(null);

  // Enrollment state
  const [enrolling, setEnrolling] = useState(false);
  const [enrollData, setEnrollData] = useState<{
    factorId: string;
    qrCode: string;
    secret: string;
  } | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [secretCopied, setSecretCopied] = useState(false);

  // Disable state
  const [showDisableDialog, setShowDisableDialog] = useState(false);
  const [disabling, setDisabling] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const tVerify = useTranslations("Security.Verification");

  // ───────────────────────────────────────────────────────────────────────────
  // Load MFA status
  // ───────────────────────────────────────────────────────────────────────────

  const loadStatus = useCallback(async () => {
    try {
      const status = await getMfaStatus();
      if (status) {
        setMfaEnabled(status.hasTotpFactor);
        setFactorId(status.factorId ?? null);
      }
    } catch (error) {
      toast.error(tActions("mfaStatusError"));
      log.error("Failed to load MFA status:", error);
      captureError(error, "mfa_status_load_failed");
    } finally {
      setLoading(false);
    }
  }, [tActions]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  // ───────────────────────────────────────────────────────────────────────────
  // Enable MFA
  // ───────────────────────────────────────────────────────────────────────────

  const handleStartEnrollment = async () => {
    setEnrolling(true);
    const result = await enrollMfa();

    if (
      !result.success ||
      !result.qrCode ||
      !result.secret ||
      !result.factorId
    ) {
      toast.error(result.error || t("toasts.enrollStartFailed"));
      setEnrolling(false);
      return;
    }

    setEnrollData({
      factorId: result.factorId,
      qrCode: result.qrCode,
      secret: result.secret,
    });
  };

  const handleVerifyEnrollment = async () => {
    if (!enrollData || verifyCode.length !== 6) return;

    setVerifying(true);
    const result = await verifyMfaEnrollment(enrollData.factorId, verifyCode);

    if (result.success) {
      toast.success(t("toasts.enabled"));
      setMfaEnabled(true);
      setFactorId(enrollData.factorId);
      handleCloseEnrollment();
      await loadStatus();
    } else {
      toast.error(result.error || t("toasts.invalidCode"));
    }

    setVerifying(false);
  };

  const handleCloseEnrollment = () => {
    setEnrolling(false);
    setEnrollData(null);
    setVerifyCode("");
    setSecretCopied(false);
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Disable MFA
  // ───────────────────────────────────────────────────────────────────────────

  const handleDisableMfa = async () => {
    if (!factorId || !password) return;
    setDisabling(true);
    setError(null);

    try {
      const supabase = createBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user?.email) {
        throw new Error("User not found");
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password,
      });

      if (signInError) {
        if (signInError.message.includes("rate_limit")) {
          setError(tVerify("errors.tooManyAttempts"));
        } else {
          setError(tVerify("errors.incorrectPassword"));
        }
        setDisabling(false);
        return;
      }

      // Get the currently enrolled factors to unenroll concurrently
      const factors = await listMfaFactors();
      const results = await Promise.allSettled(
        factors.map((factor) => unenrollMfa(factor.id)),
      );

      const failed = results.find(
        (r) =>
          r.status === "rejected" ||
          (r.status === "fulfilled" && !r.value.success),
      );

      if (failed) {
        const errorMsg =
          failed.status === "fulfilled"
            ? failed.value.error
            : t("toasts.disableFailed");
        toast.error(errorMsg || t("toasts.disableFailed"));
      } else {
        toast.success(t("toasts.disabled"));
        setMfaEnabled(false);
        setFactorId(null);
        setPassword("");
        setShowDisableDialog(false);
      }
    } catch (error) {
      toast.error(tActions("mfaListError"));
      log.error("MFA disable error:", error);
      captureError(error, "mfa_disable_failed");
    } finally {
      setDisabling(false);
    }
  };

  const handleCopySecret = async () => {
    if (!enrollData?.secret) return;
    await navigator.clipboard.writeText(enrollData.secret);
    setSecretCopied(true);
    setTimeout(() => setSecretCopied(false), 2000);
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Render
  // ───────────────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="rounded-2xl border border-border/50 bg-background/50 backdrop-blur-xl p-6">
        <div className="flex items-center justify-center py-8">
          <span className="animate-spin text-2xl">⏳</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* MFA STATUS CARD */}
      <div className="rounded-2xl border border-border/50 bg-background/50 backdrop-blur-xl p-6 transition-all duration-500 hover:bg-background/80">
        <div className="flex items-center justify-between">
          <div className="flex items-start gap-4">
            <div
              className={`flex size-12 items-center justify-center rounded-xl ${
                mfaEnabled
                  ? "bg-primary/10 text-primary"
                  : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-500"
              }`}
            >
              {mfaEnabled ? (
                <ShieldCheck className="size-6" />
              ) : (
                <Shield className="size-6" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  {t("title")}
                </h3>
                {mfaEnabled && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs text-emerald-500 font-semibold ring-1 ring-emerald-500/50">
                    <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {t("active")}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {mfaEnabled
                  ? t("descriptionEnabled")
                  : t("descriptionDisabled")}
              </p>
            </div>
          </div>

          {mfaEnabled ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDisableDialog(true)}
              className="bg-red-500/10 text-red-500 hover:bg-red-500/20 hover:text-red-700"
            >
              <ShieldOff className="ml-0.5 size-4" />
              {t("buttons.disable")}
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={handleStartEnrollment}
              className="bg-emerald-500/5 text-emerald-600 hover:text-emerald-700 dark:text-emerald-500 hover:bg-emerald-500/10 font-semibold"
            >
              <Shield className="ml-0.5 size-4" />
              {t("buttons.enable")}
            </Button>
          )}
        </div>
      </div>

      {/* ENROLLMENT DIALOG */}
      <Dialog
        open={enrolling}
        onOpenChange={(open) => !open && handleCloseEnrollment()}
      >
        <DialogContent
          className="max-w-md border-border/50 bg-background/80 backdrop-blur-2xl"
          onKeyDown={(e) => {
            if (e.key === "Enter" && verifyCode.length === 6 && !verifying) {
              e.preventDefault();
              handleVerifyEnrollment();
            }
          }}
        >
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              {t("enrollment.title")}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {t("enrollment.description")}
            </DialogDescription>
          </DialogHeader>

          {enrollData ? (
            <div className="flex flex-col items-center gap-6 py-4">
              {/* QR Code — Support raw SVG data URIs by encoding the XML content */}
              <div className="rounded-xl bg-white dark:bg-white/5 p-2 flex items-center justify-center">
                <Image
                  src={
                    enrollData.qrCode.startsWith("data:image/svg+xml;utf-8,")
                      ? `data:image/svg+xml;utf-8,${encodeURIComponent(
                          enrollData.qrCode.replace(
                            "data:image/svg+xml;utf-8,",
                            "",
                          ),
                        )}`
                      : enrollData.qrCode
                  }
                  alt="MFA QR Code"
                  width={250}
                  height={250}
                  className="block"
                  style={{ width: "auto", height: "auto" }}
                />
              </div>

              {/* Manual entry secret */}
              <div className="w-full space-y-2">
                <div className="flex flex-col items-start gap-1 rounded-lg bg-white/5 px-3 py-2 border border-white/10">
                  <p className="text-sm text-muted-foreground text-center">
                    {t("enrollment.manualEntry")}
                  </p>
                  <div className="flex items-center justify-between w-full">
                    <code className="flex-1 text-md font-mono text-foreground tracking-wider truncate">
                      {enrollData.secret}
                    </code>
                    <button
                      onClick={handleCopySecret}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {secretCopied ? (
                        <Check className="size-4 text-emerald-400" />
                      ) : (
                        <Copy className="size-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* OTP Input */}
              <div className="space-y-3 w-full flex flex-col items-center">
                <p className="text-sm text-muted-foreground">
                  {t("enrollment.enterCode")}
                </p>
                <InputOTP
                  maxLength={6}
                  value={verifyCode}
                  onChange={setVerifyCode}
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

              <Button
                onClick={handleVerifyEnrollment}
                disabled={verifyCode.length !== 6 || verifying}
                className="w-full bg-indigo-600 hover:bg-indigo-500"
              >
                {verifying ? (
                  <>
                    {t("buttons.verifying")}
                    <span className="ml-0.5 animate-spin">⏳</span>
                  </>
                ) : (
                  <>
                    {t("buttons.verify")}
                    <CornerDownLeft strokeWidth={3} />
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-center py-12">
              <span className="animate-spin text-3xl">⏳</span>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* DISABLE CONFIRMATION DIALOG */}
      <Dialog 
        open={showDisableDialog} 
        onOpenChange={(open) => {
          setShowDisableDialog(open);
          if (!open) {
            setPassword("");
            setError(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={(e) => { e.preventDefault(); handleDisableMfa(); }}>
            <DialogHeader>
              <DialogTitle className="font-heading">
                {t("disableDialog.title")}
              </DialogTitle>
              <DialogDescription>
                {t("disableDialog.description")}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-6">
              <FloatingLabelInput
                id="disable-mfa-password"
                type="password"
                label={tVerify("passwordLabel")}
                placeholder={tVerify("passwordPlaceholder")}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                autoFocus
                required
              />
              {error && (
                <div className="flex items-center gap-2 text-sm font-medium text-destructive">
                  <AlertCircle className="size-4" />
                  <p>{error}</p>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowDisableDialog(false)}
                disabled={disabling}
              >
                {tVerify("cancel")}
              </Button>
              <Button 
                type="submit" 
                disabled={disabling || !password}
                className="bg-red-600 hover:bg-red-500 text-white"
              >
                {disabling ? (
                  <>
                    {tVerify("verifying")}
                    <span className="ml-0.5 animate-spin">⏳</span>
                  </>
                ) : (
                  <>
                    {t("buttons.disable")}
                    <CornerDownLeft strokeWidth={3} className="ml-2 size-4" />
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
