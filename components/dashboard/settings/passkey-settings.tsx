/**
 * =============================================================================
 * PASSKEY SETTINGS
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
 * PASSKEY SETTINGS COMPONENT
 * =============================================================================
 *
 * Passkey management in Settings → Security tab.
 * Register, rename, and delete WebAuthn passkeys.
 *
 * Uses @simplewebauthn/browser for client-side WebAuthn ceremonies.
 * =============================================================================
 */

import { useState, useEffect, useCallback } from "react";
import {
  Fingerprint,
  Plus,
  Trash2,
  Pencil,
  Loader2,
  Smartphone,
  Monitor,
  Check,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { startRegistration } from "@simplewebauthn/browser";
import {
  listPasskeys,
  deletePasskey,
  renamePasskey,
} from "@/app/actions/passkeys";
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
    } catch {
      console.error("Failed to load passkeys");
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
      const optionsRes = await fetch("/api/auth/passkey/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phase: "options" }),
      });

      if (!optionsRes.ok) {
        const err = await optionsRes.json();
        throw new Error(err.error || "Failed to get registration options");
      }

      const options = await optionsRes.json();

      // Phase 2: Start WebAuthn ceremony in browser
      const credential = await startRegistration({ optionsJSON: options });

      // Phase 3: Verify on server
      const verifyRes = await fetch("/api/auth/passkey/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phase: "verify",
          response: credential,
          friendlyName: `Passkey ${passkeyList.length + 1}`,
        }),
      });

      if (!verifyRes.ok) {
        const err = await verifyRes.json();
        throw new Error(err.error || "Registration verification failed");
      }

      toast.success("Passkey registered successfully!");
      await loadPasskeys();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to register passkey";
      // Don't show error if user cancelled the ceremony
      if (
        !message.includes("cancelled") &&
        !message.includes("canceled") &&
        !message.includes("abort")
      ) {
        toast.error(message);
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
      toast.success("Passkey removed");
      await loadPasskeys();
    } else {
      toast.error(result.error || "Failed to delete passkey");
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
      toast.success("Passkey renamed");
      await loadPasskeys();
    } else {
      toast.error(result.error || "Failed to rename");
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

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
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
          <Loader2 className="size-6 animate-spin text-white/20" />
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-2xl p-6 transition-all duration-500 hover:bg-white/[0.07]">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-start gap-4">
            <div className="flex size-12 items-center justify-center rounded-xl bg-violet-500/20 text-violet-400">
              <Fingerprint className="size-6" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-semibold text-foreground">
                Passkeys
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Sign in with biometrics, security keys, or your device&apos;s
                built-in authenticator.
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRegister}
            disabled={registering}
            className="border-violet-500/30 text-violet-400 hover:bg-violet-500/10"
          >
            {registering ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Registering...
              </>
            ) : (
              <>
                <Plus className="mr-2 size-4" />
                Add Passkey
              </>
            )}
          </Button>
        </div>

        {/* Passkey List */}
        {passkeyList.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 py-8 text-center">
            <Fingerprint className="mx-auto size-10 text-white/10 mb-3" />
            <p className="text-sm text-muted-foreground">
              No passkeys registered yet.
            </p>
            <p className="mt-1 text-xs text-muted-foreground/60">
              Add a passkey to enable passwordless sign-in.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {passkeyList.map((passkey) => (
              <div
                key={passkey.id}
                className="flex items-center justify-between rounded-xl border border-white/5 bg-white/2 px-4 py-3 transition-colors hover:bg-white/4"
              >
                <div className="flex items-center gap-3">
                  {passkey.deviceType === "multiDevice" ? (
                    <Monitor className="size-5 text-violet-400/60" />
                  ) : (
                    <Smartphone className="size-5 text-violet-400/60" />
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
                          className="text-emerald-400 hover:text-emerald-300"
                        >
                          <Check className="size-4" />
                        </button>
                        <button
                          onClick={cancelRename}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm font-medium text-foreground">
                        {passkey.friendlyName || "Unnamed passkey"}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Added {formatDate(passkey.createdAt)}
                      {passkey.lastUsedAt
                        ? ` · Last used ${formatDate(passkey.lastUsedAt)}`
                        : " · Never used"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => startRename(passkey)}
                    className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
                    title="Rename"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(passkey)}
                    className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-400"
                    title="Delete"
                  >
                    <Trash2 className="size-3.5" />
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
        <AlertDialogContent className="border-white/10 bg-zinc-900/95 backdrop-blur-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading">
              Remove Passkey?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Remove &ldquo;{deleteTarget?.friendlyName || "this passkey"}
              &rdquo;? You won&apos;t be able to use it to sign in anymore.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-500 text-white"
            >
              {deleting ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Removing...
                </>
              ) : (
                "Remove Passkey"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
