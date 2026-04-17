/**
 * =============================================================================
 * API KEYS CARD
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Check,
  Copy,
  Plus,
  Trash2,
  Key,
  XCircle,
  AlertTriangle,
  CornerDownLeft,
} from "lucide-react";
import { toast } from "sonner";
import { useCSRF } from "@/components/providers/csrf-provider";
import { useTranslations, useFormatter } from "next-intl";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  keyHint: string;
  scopes: string;
  isActive: boolean;
  createdAt: string;
  expiresAt: string | null;
}

interface NewKeyResponse extends ApiKey {
  key: string; // Full key only shown on creation
}

// =============================================================================
// COMPONENT
// =============================================================================

/**
 * @component ApiKeysCard
 * @description Allows developers to create, copy, and delete API keys.
 *
 * Features:
 * - **Secure Creation**: Generates keys server-side.
 * - **Copy-Once UI**: Keys are only visible immediately after creation.
 * - **Visuals**: "Crystal Prismatic" style with Cyan/Blue theme.
 * - **Typography**: Enforces `font-mono` for keys and `font-body` for metadata.
 * - **Consistency**: Buttons match the "Add Widget" dashboard aesthetic.
 */
export function ApiKeysCard() {
  const t = useTranslations("Dashboard.ApiKeys");
  const tCommon = useTranslations("Common");
  const format = useFormatter();
  // --- STATE ---
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const { csrfFetch } = useCSRF();

  // Create dialog state
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [createdKey, setCreatedKey] = useState<NewKeyResponse | null>(null);

  // Revoke confirmation state
  const [revokeConfirmOpen, setRevokeConfirmOpen] = useState(false);
  const [keyToRevoke, setKeyToRevoke] = useState<ApiKey | null>(null);

  // Fetch keys on mount
  const fetchKeys = useCallback(async () => {
    try {
      const res = await fetch("/api/developer/keys");
      if (res.ok) {
        const data = await res.json();
        setKeys(data);
      }
    } catch (error) {
      log.error("Failed to fetch API keys:", error);
      captureError(error, "api_keys_fetch_failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  // Copy key to clipboard
  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success(t("toasts.copied"));
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Delete key
  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      const res = await csrfFetch(`/api/developer/keys/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setKeys(keys.filter((k) => k.id !== id));
        toast.success(t("toasts.revoked"));
      } else {
        const data = await res.json();
        toast.error(data.error || t("toasts.deleteFailed"));
      }
    } catch {
      toast.error(tCommon("error"));
    } finally {
      setDeleting(null);
    }
  };

  // Create new key
  const handleCreate = async () => {
    if (!newKeyName.trim()) {
      toast.error(t("toasts.nameRequired"));
      return;
    }
    setCreating(true);
    try {
      const res = await csrfFetch("/api/developer/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newKeyName }),
      });
      if (res.ok) {
        const data: NewKeyResponse = await res.json();
        setCreatedKey(data);
        fetchKeys(); // Refresh list
        toast.success(t("toasts.created"));
      } else {
        const err = await res.json();
        toast.error(err.error || t("toasts.createFailed"));
      }
    } catch {
      toast.error(tCommon("error"));
    } finally {
      setCreating(false);
    }
  };

  // Reset create dialog
  const resetCreateDialog = () => {
    setNewKeyName("");
    setCreatedKey(null);
    setCreateOpen(false);
  };

  // Format date
  const formatKeyDate = (dateString: string) => {
    return format.dateTime(new Date(dateString), {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <Card className="border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm">
        <CardContent className="flex items-center justify-center py-12">
          <span className="animate-spin">⏳</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <div
      className="rounded-3xl border border-black/20 dark:border-white/20 p-6 backdrop-blur-2xl transition-all hover:bg-white/80 shadow-xl relative overflow-hidden group"
      style={{
        boxShadow: `0 8px 32px -8px var(--primary-shadow, rgba(var(--primary), 0.2))`,
        background: `linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.6) 60%, var(--primary-glow, rgba(var(--primary), 0.1)) 100%)`,
      }}
    >
      {/* Subtle Mesh Gradient Background */}
      <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full opacity-20 blur-3xl transition-transform duration-700 group-hover:scale-150 bg-primary" />

      <div className="flex items-center justify-between gap-4 mb-6 relative z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center p-3 rounded-2xl bg-white/50 dark:bg-black/50 shadow-sm border border-white/50 dark:border-black/20 backdrop-blur-md group-hover:rotate-12 transition-transform duration-500">
            <Key className="size-6 text-primary" strokeWidth={2.5} />
          </div>
          <div>
            <h3 className="text-xl font-bold font-heading text-foreground tracking-tight">
              {t("cardTitle")}
            </h3>
            <p className="text-sm font-semibold tracking-wide text-muted-foreground uppercase font-heading">
              {t("cardDesc")}
            </p>
          </div>
        </div>

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              className="h-10 px-4 gap-1 shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 text-primary-foreground backdrop-blur-md transition-all font-semibold font-heading rounded-lg"
              disabled={keys.length >= 10}
            >
              <Plus className="h-4 w-4" />
              {t("buttons.createNew")}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[550px] border-white/10 bg-white/60 dark:bg-black/80 backdrop-blur-xl rounded-2xl">
            {createdKey ? (
              <div className="space-y-4">
                <DialogHeader>
                  <DialogTitle className="text-xl font-heading font-bold">
                    {t("title")}
                  </DialogTitle>
                  <DialogDescription className="font-body text-sm">
                    {t("copyKeyDesc")}
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <Label className="font-body text-sm font-medium mb-2 block">
                    {t("yourKey")}
                  </Label>
                  <div className="flex items-center gap-2 mt-2">
                    <code className="flex-1 px-3 py-2 bg-slate-100 dark:bg-slate-900 text-primary rounded-lg text-md font-mono break-all border border-white/10 shadow-inner">
                      {createdKey.key}
                    </code>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-10 w-10 rounded-lg border-border bg-white/5 hover:bg-white/10"
                      onClick={() => copyToClipboard(createdKey.key, "new")}
                    >
                      {copiedId === "new" ? (
                        <Check className="h-5 w-5 text-green-700 dark:text-green-300" />
                      ) : (
                        <Copy className="h-5 w-5" />
                      )}
                    </Button>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    onClick={resetCreateDialog}
                    className="h-10 w-full gap-2 shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 text-primary-foreground transition-all font-bold font-heading rounded-xl"
                  >
                    <Check className="h-4 w-4" />
                    {tCommon("done")}
                  </Button>
                </DialogFooter>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCreate();
                }}
                className="space-y-4"
              >
                <DialogHeader>
                  <DialogTitle className="text-xl font-heading font-bold">
                    {t("createTitle")}
                  </DialogTitle>
                  <DialogDescription className="font-body text-sm">
                    {t("createDesc")}
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <Label
                    htmlFor="key-name"
                    className="font-body text-sm font-medium mb-2 block"
                  >
                    {t("keyNameLabel")}
                  </Label>
                  <Input
                    id="key-name"
                    placeholder={t("placeholder")}
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    className="h-10 bg-white/40 border-border focus:border-primary focus:ring-primary/20 font-body rounded-lg shadow-sm transition-all"
                    disabled={creating}
                    autoFocus
                  />
                </div>
                <DialogFooter className="gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setCreateOpen(false)}
                    disabled={creating}
                    className="h-10 px-4 font-heading font-semibold hover:bg-secondary rounded-lg"
                  >
                    {t("buttons.cancel")}
                  </Button>
                  <Button
                    type="submit"
                    disabled={creating}
                    className="h-10 px-6 gap-2 shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 text-primary-foreground transition-all font-bold font-heading rounded-lg"
                  >
                    {creating ? (
                      <>
                        <span className="ml-0.5 animate-spin">⏳</span>
                        {t("buttons.creating")}
                      </>
                    ) : (
                      <>
                        {t("buttons.create")}
                        <CornerDownLeft strokeWidth={3} />
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>
      <CardContent className="space-y-4 relative z-10">
        {keys.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Key className="h-10 w-10 text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground font-body">
              {t("empty.title")}
            </p>
            <p className="text-xs text-muted-foreground/70 font-body">
              {t("empty.desc")}
            </p>
          </div>
        ) : (
          keys.map((k) => (
            <div
              key={k.id}
              className="flex items-center justify-between px-4 py-2 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-colors"
            >
              <div className="flex flex-col">
                <p className="text-md font-medium font-body flex items-center gap-1">
                  {k.name}{" "}
                  <span className="text-xs text-muted-foreground">
                    {t("createdOn", {
                      date: formatKeyDate(k.createdAt),
                    })}
                  </span>
                </p>
                <p className="text-sm text-primary">{k.keyHint}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="destructiveOutline"
                  onClick={() => {
                    setKeyToRevoke(k);
                    setRevokeConfirmOpen(true);
                  }}
                  disabled={deleting === k.id}
                >
                  {deleting === k.id ? (
                    t("buttons.revoking")
                  ) : (
                    <span className="flex items-center gap-2">
                      <Trash2 className="h-4 w-4" /> {t("buttons.revoke")}
                    </span>
                  )}
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
      <CardFooter className="flex justify-start pt-4 relative z-10">
        <span className="text-xs text-muted-foreground flex items-center pl-0.5 font-body">
          {t("usageLimit", { count: keys.length, max: 10 })}
        </span>
      </CardFooter>

      {/* Revoke Confirmation Dialog */}
      <Dialog
        open={revokeConfirmOpen}
        onOpenChange={(open) => {
          if (!open) {
            setRevokeConfirmOpen(false);
            setKeyToRevoke(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-[450px] border-white/10 bg-white/60 dark:bg-black/80 backdrop-blur-xl rounded-2xl p-0 overflow-hidden border-none shadow-2xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (keyToRevoke) {
                handleDelete(keyToRevoke.id);
                setRevokeConfirmOpen(false);
                setKeyToRevoke(null);
              }
            }}
          >
            <div className="p-8 space-y-6">
              <DialogHeader>
                <div className="h-14 w-14 rounded-2xl bg-destructive/10 flex items-center justify-center mb-2">
                  <AlertTriangle className="size-8 text-destructive" />
                </div>
                <DialogTitle className="text-2xl font-heading font-bold text-foreground">
                  {t("revokeConfirmTitle")}
                </DialogTitle>
                <DialogDescription className="font-body text-base text-muted-foreground leading-relaxed">
                  {t.rich("revokeConfirmDesc", {
                    name: keyToRevoke?.name || "",
                    bold: (chunks) => (
                      <span className="font-bold text-foreground underline decoration-destructive/30 decoration-2 underline-offset-4">
                        {chunks}
                      </span>
                    ),
                  })}
                </DialogDescription>
              </DialogHeader>
              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setRevokeConfirmOpen(false);
                    setKeyToRevoke(null);
                  }}
                  disabled={deleting !== null}
                  className="flex-1 h-12 font-heading font-bold rounded-xl border-border hover:bg-secondary gap-2 transition-all active:scale-95"
                >
                  <XCircle className="size-4" />
                  {t("buttons.cancel")}
                </Button>
                <Button
                  type="submit"
                  disabled={deleting !== null}
                  className="flex-1 h-12 gap-2 border-red-600 text-red-600 dark:text-red-500 dark:border-red-500 hover:text-red-700 dark:hover:text-red-500 hover:bg-background dark:hover:bg-background hover:scale-105 cursor-pointer transition-all font-bold font-heading rounded-xl"
                  autoFocus
                >
                  {deleting ? (
                    <>
                      <span className="ml-0.5 animate-spin">⏳</span>
                      {t("buttons.revoking")}
                    </>
                  ) : (
                    <>
                      <Trash2 className="size-4" />
                      {t("buttons.revokeConfirm")}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
