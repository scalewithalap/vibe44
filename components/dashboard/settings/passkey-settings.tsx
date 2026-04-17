"use client";

/**
 * =============================================================================
 * PASSKEY SETTINGS COMPONENT
 * =============================================================================
 *
 * Passkey management in Settings → Security tab.
 * Register, rename, and delete WebAuthn passkeys.
 *
 * Uses @simplewebauthn/browser for client-side WebAuthn ceremonies.
 * =============================================================================
 */

import { useTranslations, useFormatter } from "next-intl";
import { useState, useEffect, useCallback } from "react";
import {
  Fingerprint,
  Plus,
  Trash2,
  Pencil,
  Smartphone,
  Monitor,
  X,
  CornerDownLeft,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useCSRF } from "@/components/providers/csrf-provider";
import { startRegistration } from "@simplewebauthn/browser";
import {
  listPasskeys,
  deletePasskey,
  renamePasskey,
} from "@/app/actions/passkeys";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { Button } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";

// =============================================================================
// TYPES
// =============================================================================

interface PasskeyInfo {
  id: string;
  friendlyName: string | null;
  deviceType: string;
  backedUp: boolean;
  createdAt: string;
  lastUsedAt: string | null;
}

// =============================================================================
// COMPONENT
// =============================================================================

/**
 * Passkey Settings component.
 */
export function PasskeySettings() {
  const t = useTranslations("Security.Passkeys");
  const format = useFormatter();
  const { csrfFetch } = useCSRF();
  const [loading, setLoading] = useState(true);
  const [passkeyList, setPasskeyList] = useState<PasskeyInfo[]>([]);
  const [registering, setRegistering] = useState(false);

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<PasskeyInfo | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Rename state
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [savingRename, setSavingRename] = useState(false);

  // ───────────────────────────────────────────────────────────────────────────
  // Load passkeys
  // ───────────────────────────────────────────────────────────────────────────

  const loadPasskeys = useCallback(async () => {
    try {
      const data = await listPasskeys();
      setPasskeyList(data);
    } catch (error) {
      log.error("Failed to load passkeys:", error);
      captureError(error, "passkey_list_load_failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPasskeys();
  }, [loadPasskeys]);

  // ───────────────────────────────────────────────────────────────────────────
  // Register new passkey
  // ───────────────────────────────────────────────────────────────────────────

  const handleRegister = async () => {
    setRegistering(true);
    try {
      // Phase 1: Get options from server
      const optionsRes = await csrfFetch("/api/auth/passkey/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phase: "options" }),
      });

      if (!optionsRes.ok) {
        const err = await optionsRes.json();
        throw new Error(err.error || t("toasts.registerOptionsFailed"));
      }

      const options = await optionsRes.json();

      // Phase 2: Start WebAuthn ceremony in browser
      const credential = await startRegistration({ optionsJSON: options });

      // Phase 3: Verify on server
      const verifyRes = await csrfFetch("/api/auth/passkey/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phase: "verify",
          response: credential,
          friendlyName: `${t("defaultName")} ${passkeyList.length + 1}`,
        }),
      });

      if (!verifyRes.ok) {
        const err = await verifyRes.json();
        throw new Error(err.error || t("toasts.verificationFailed"));
      }
      toast.success(t("toasts.registered"));
      await loadPasskeys();
    } catch (error) {
      if (error instanceof Error) {
        const message = error.message.toLowerCase();
        // Don't show error if user cancelled the ceremony (covers desktop + mobile)
        const isUserCancel =
          message.includes("cancelled") ||
          message.includes("canceled") ||
          message.includes("abort") ||
          message.includes("not allowed") ||
          message.includes("request is not allowed");
        if (!isUserCancel) {
          toast.error(t("toasts.registerFailed"));
        }
      } else {
        toast.error(t("toasts.registerFailed"));
      }
    } finally {
      setRegistering(false);
    }
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Delete passkey
  // ───────────────────────────────────────────────────────────────────────────

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    const result = await deletePasskey(deleteTarget.id);

    if (result.success) {
      toast.success(t("toasts.removed"));
      await loadPasskeys();
    } else {
      toast.error(result.error || t("toasts.removeFailed"));
    }

    setDeleting(false);
    setDeleteTarget(null);
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Rename passkey
  // ───────────────────────────────────────────────────────────────────────────

  const startRename = (passkey: PasskeyInfo) => {
    setRenamingId(passkey.id);
    setRenameValue(passkey.friendlyName || "");
  };

  const handleRename = async () => {
    if (!renamingId || !renameValue.trim()) return;
    setSavingRename(true);

    const result = await renamePasskey(renamingId, renameValue.trim());

    if (result.success) {
      toast.success(t("toasts.renamed"));
      await loadPasskeys();
    } else {
      toast.error(result.error || t("toasts.renameFailed"));
    }

    setSavingRename(false);
    setRenamingId(null);
  };

  const cancelRename = () => {
    setRenamingId(null);
    setRenameValue("");
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Render helpers
  // ───────────────────────────────────────────────────────────────────────────

  // Render helpers
  const formatKeyDate = (dateStr: string) => {
    return format.dateTime(new Date(dateStr), {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // ───────────────────────────────────────────────────────────────────────────
  // Render
  // ───────────────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-2xl p-6">
        <div className="flex items-center justify-center py-8">
          <span className="animate-spin text-2xl">⏳</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-2xl border border-border/50 bg-background/50 backdrop-blur-xl p-6 transition-all duration-500 hover:bg-background/80">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-start gap-4">
            <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Fingerprint className="size-6" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-semibold text-foreground">
                {t("title")}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("description")}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRegister}
            disabled={registering}
            className="bg-primary/5 text-primary hover:bg-primary/10 hover:text-primary font-semibold"
          >
            {registering ? (
              <>
                {t("buttons.registering")}
                <span className="ml-0.5 animate-spin">⏳</span>
              </>
            ) : (
              <>
                <Plus className="ml-0.5 size-4" />
                {t("buttons.add")}
              </>
            )}
          </Button>
        </div>

        {/* Passkey List */}
        {passkeyList.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/50 bg-background/30 py-8 text-center">
            <Fingerprint className="mx-auto size-10 text-white/10 mb-3" />
            <p className="text-sm text-muted-foreground">{t("empty.title")}</p>
            <p className="mt-1 text-xs text-muted-foreground/60">
              {t("empty.description")}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {passkeyList.map((passkey) => (
              <div
                key={passkey.id}
                className="flex items-center justify-between rounded-xl border border-border/50 bg-background/50 px-4 py-3 transition-colors hover:bg-accent/50"
              >
                <div className="flex items-center gap-3">
                  {passkey.deviceType === "multiDevice" ? (
                    <Smartphone className="size-5 text-primary" />
                  ) : (
                    <Monitor className="size-5 text-primary" />
                  )}
                  <div>
                    {renamingId === passkey.id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          className="h-7 w-40 text-sm bg-white/5 border-white/10"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleRename();
                            if (e.key === "Escape") cancelRename();
                          }}
                        />
                        <button
                          onClick={handleRename}
                          disabled={savingRename}
                          className="text-emerald-600 hover:text-emerald-400"
                        >
                          <CheckCircle className="ml-0.5 size-4" />
                        </button>
                        <button
                          onClick={cancelRename}
                          className="text-red-600 hover:text-red-400"
                        >
                          <X className="ml-0.5 size-4" />
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm font-medium text-foreground">
                        {passkey.friendlyName || t("unnamed")}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-0.5 ml-0.5">
                      {t("added", { date: formatKeyDate(passkey.createdAt) })}
                      {passkey.lastUsedAt
                        ? `  ·  ${t("lastUsed", { date: formatKeyDate(passkey.lastUsedAt) })}`
                        : `  ·  ${t("neverUsed")}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => startRename(passkey)}
                    className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-slate-400/10 hover:text-slate-800 dark:hover:text-slate-200"
                    title={t("list.renameTitle")}
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(passkey)}
                    className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-red-400/10 hover:text-red-600"
                    title={t("list.deleteTitle")}
                  >
                    <Trash2 className="ml-0.5 size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DELETE CONFIRMATION */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent
          className="border-border/50 bg-background/80 backdrop-blur-2xl"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !deleting) {
              e.preventDefault();
              handleDelete();
            }
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading">
              {t("removeDialog.title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("removeDialog.description", {
                name: deleteTarget?.friendlyName || t("thisPasskey"),
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10">
              {t("buttons.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-500 text-white"
            >
              {deleting ? (
                <>
                  {t("buttons.removing")}
                  <span className="ml-0.5 animate-spin">⏳</span>
                </>
              ) : (
                <>
                  {t("buttons.remove")}
                  <CornerDownLeft strokeWidth={3} />
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
