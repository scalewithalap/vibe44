/**
 * =============================================================================
 * MFA SETTINGS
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
 * MFA SETTINGS COMPONENT
 * =============================================================================
 *
 * TOTP MFA management in Settings → Security tab.
 * Enable/Disable MFA with QR code enrollment dialog.
 *
 * Design: Glassmorphism 2.0 card with Shield icon.
 * =============================================================================
 */

import { useState, useEffect, useCallback } from "react";
import {
  Shield,
  ShieldCheck,
  ShieldOff,
  Loader2,
  Copy,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import {
  enrollMfa,
  verifyMfaEnrollment,
  getMfaStatus,
  listMfaFactors,
  unenrollMfa,
} from "@/app/actions/mfa";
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

// =============================================================================
// COMPONENT
// =============================================================================

/**
 * Mfa Settings component.
 */
export function MfaSettings() {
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
    } catch {
      console.error("Failed to load MFA status");
    } finally {
      setLoading(false);
    }
  }, []);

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
      toast.error(result.error || "Failed to start MFA enrollment");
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
      toast.success("MFA enabled successfully!");
      setMfaEnabled(true);
      setFactorId(enrollData.factorId);
      handleCloseEnrollment();
      await loadStatus();
    } else {
      toast.error(result.error || "Invalid verification code");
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
    if (!factorId) return;
    setDisabling(true);

    // Get the currently enrolled factors to unenroll
    const factors = await listMfaFactors();
    let success = true;

    for (const factor of factors) {
      const result = await unenrollMfa(factor.id);
      if (!result.success) {
        toast.error(result.error || "Failed to disable MFA");
        success = false;
        break;
      }
    }

    if (success) {
      toast.success("MFA has been disabled");
      setMfaEnabled(false);
      setFactorId(null);
    }

    setDisabling(false);
    setShowDisableDialog(false);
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
      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-2xl p-6">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="size-6 animate-spin text-white/20" />
        </div>
      </div>
    );
  }

  return (
    <>
      {/* MFA STATUS CARD */}
      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-2xl p-6 transition-all duration-500 hover:bg-white/[0.07]">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div
              className={`flex size-12 items-center justify-center rounded-xl ${
                mfaEnabled
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-white/10 text-white/40"
              }`}
            >
              {mfaEnabled ? (
                <ShieldCheck className="size-6" />
              ) : (
                <Shield className="size-6" />
              )}
            </div>
            <div>
              <h3 className="font-heading text-lg font-semibold text-foreground">
                Two-Factor Authentication
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {mfaEnabled
                  ? "Your account is protected with TOTP-based two-factor authentication."
                  : "Add an extra layer of security with an authenticator app."}
              </p>
              {mfaEnabled && (
                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400 ring-1 ring-emerald-500/20">
                  <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Active
                </span>
              )}
            </div>
          </div>

          {mfaEnabled ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDisableDialog(true)}
              className="border-red-500/20 text-red-400 hover:bg-red-500/10 hover:text-red-300"
            >
              <ShieldOff className="mr-2 size-4" />
              Disable
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={handleStartEnrollment}
              className="border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/10"
            >
              <Shield className="mr-2 size-4" />
              Enable MFA
            </Button>
          )}
        </div>
      </div>

      {/* ENROLLMENT DIALOG */}
      <Dialog
        open={enrolling}
        onOpenChange={(open) => !open && handleCloseEnrollment()}
      >
        <DialogContent className="max-w-md border-white/10 bg-zinc-900/95 backdrop-blur-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              Enable Two-Factor Authentication
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Scan the QR code below with your authenticator app, then enter the
              6-digit code to verify.
            </DialogDescription>
          </DialogHeader>

          {enrollData ? (
            <div className="flex flex-col items-center gap-6 py-4">
              {/* QR Code */}
              <div
                className="rounded-xl bg-white p-4"
                dangerouslySetInnerHTML={{ __html: enrollData.qrCode }}
              />

              {/* Manual entry secret */}
              <div className="w-full space-y-2">
                <p className="text-xs text-muted-foreground text-center">
                  Can&apos;t scan? Enter this secret manually:
                </p>
                <div className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 border border-white/10">
                  <code className="flex-1 text-xs font-mono text-foreground tracking-wider truncate">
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

              {/* OTP Input */}
              <div className="space-y-3 w-full flex flex-col items-center">
                <p className="text-sm text-muted-foreground">
                  Enter the 6-digit code from your app:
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
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify & Enable"
                )}
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="size-8 animate-spin text-white/20" />
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* DISABLE CONFIRMATION DIALOG */}
      <AlertDialog open={showDisableDialog} onOpenChange={setShowDisableDialog}>
        <AlertDialogContent className="border-white/10 bg-zinc-900/95 backdrop-blur-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading">
              Disable Two-Factor Authentication?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the extra security layer from your account. You
              can re-enable it at any time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDisableMfa}
              disabled={disabling}
              className="bg-red-600 hover:bg-red-500 text-white"
            >
              {disabling ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Disabling...
                </>
              ) : (
                "Disable MFA"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
