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
// SVG SANITIZER (defense-in-depth for upstream Supabase QR response)
// =============================================================================

/** Allowlisted SVG elements safe for QR code rendering. */
const SVG_ALLOWED_ELEMENTS = new Set([
  "svg",
  "rect",
  "circle",
  "ellipse",
  "line",
  "polyline",
  "polygon",
  "path",
  "g",
  "defs",
  "use",
  "title",
  "desc",
]);

/** Allowlisted SVG attributes safe for rendering. */
const SVG_ALLOWED_ATTRS = new Set([
  "viewbox",
  "xmlns",
  "width",
  "height",
  "fill",
  "stroke",
  "stroke-width",
  "d",
  "x",
  "y",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "points",
  "transform",
  "style",
  "class",
  "id",
  "x1",
  "y1",
  "x2",
  "y2",
  "opacity",
  "shape-rendering",
]);

/**
 * Strip dangerous elements/attributes from SVG strings.
 * Prevents XSS from <script>, <foreignObject>, event handlers, and javascript: URIs.
 */
function sanitizeSvg(svgString: string): string {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, "image/svg+xml");

    // Check for parse errors
    const parseError = doc.querySelector("parsererror");
    if (parseError) return "";

    function sanitizeNode(node: Element): void {
      const tagName = node.tagName.toLowerCase();

      // Remove disallowed elements entirely
      if (!SVG_ALLOWED_ELEMENTS.has(tagName)) {
        node.remove();
        return;
      }

      // Strip disallowed attributes (event handlers, javascript: URIs, etc.)
      const attrs = Array.from(node.attributes);
      for (const attr of attrs) {
        const name = attr.name.toLowerCase();
        if (
          !SVG_ALLOWED_ATTRS.has(name) ||
          name.startsWith("on") ||
          attr.value.includes("javascript:")
        ) {
          node.removeAttribute(attr.name);
        }
      }

      // Recurse into children
      const children = Array.from(node.children);
      for (const child of children) {
        sanitizeNode(child);
      }
    }

    const svg = doc.documentElement;
    sanitizeNode(svg);
    return svg.outerHTML;
  } catch {
    return "";
  }
}

// =============================================================================
// COMPONENT
// =============================================================================

/**
 * Mfa Settings component.
 */
export function MfaSettings() {
  const t = useTranslations("Dashboard.Security.Mfa");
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
      toast.error(tActions("mfaStatusError"));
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
    if (!factorId) return;
    setDisabling(true);

    try {
      // Get the currently enrolled factors to unenroll
      const factors = await listMfaFactors();
      let success = true;

      for (const factor of factors) {
        const result = await unenrollMfa(factor.id);
        if (!result.success) {
          toast.error(result.error || t("toasts.disableFailed"));
          success = false;
          break;
        }
      }

      if (success) {
        toast.success(t("toasts.disabled"));
        setMfaEnabled(false);
        setFactorId(null);
      }
    } catch {
      toast.error(tActions("mfaListError"));
      console.error("MFA disable error");
    } finally {
      setDisabling(false);
      setShowDisableDialog(false);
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
                {t("title")}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {mfaEnabled
                  ? t("descriptionEnabled")
                  : t("descriptionDisabled")}
              </p>
              {mfaEnabled && (
                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400 ring-1 ring-emerald-500/20">
                  <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {t("active")}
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
              {t("buttons.disable")}
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={handleStartEnrollment}
              className="border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/10"
            >
              <Shield className="mr-2 size-4" />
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
        <DialogContent className="max-w-md border-white/10 bg-zinc-900/95 backdrop-blur-2xl">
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
              {/* QR Code — sanitized to prevent SVG-based XSS */}
              <div
                className="rounded-xl bg-white p-4"
                dangerouslySetInnerHTML={{
                  __html: sanitizeSvg(enrollData.qrCode),
                }}
              />

              {/* Manual entry secret */}
              <div className="w-full space-y-2">
                <p className="text-xs text-muted-foreground text-center">
                  {t("enrollment.manualEntry")}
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
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    {t("buttons.verifying")}
                  </>
                ) : (
                  t("buttons.verify")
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
              {t("disableDialog.title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("disableDialog.description")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10">
              {t("buttons.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDisableMfa}
              disabled={disabling}
              className="bg-red-600 hover:bg-red-500 text-white"
            >
              {disabling ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  {t("buttons.disabling")}
                </>
              ) : (
                t("buttons.disable")
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
