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
import { Check, Copy, Plus, Trash2, Loader2, Key } from "lucide-react";
import { toast } from "sonner";
import { useCSRF } from "@/components/providers/csrf-provider";
import { useTranslations, useFormatter } from "next-intl";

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

  // Fetch keys on mount
  const fetchKeys = useCallback(async () => {
    try {
      const res = await fetch("/api/developer/keys");
      if (res.ok) {
        const data = await res.json();
        setKeys(data);
      }
    } catch (error) {
      console.error("Failed to fetch API keys:", error);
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
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div
      className="rounded-3xl border border-white/80 p-6 backdrop-blur-2xl transition-all duration-500 hover:scale-[1.01] hover:bg-white/80 shadow-xl relative overflow-hidden group"
      style={{
        boxShadow: `0 8px 32px -8px rgba(6, 182, 212, 0.2)`,
        background: `linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.6) 60%, rgba(6, 182, 212, 0.1) 100%)`,
      }}
    >
      {/* Iridescent Shine Effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        style={{
          background: `linear-gradient(105deg, transparent 40%, rgba(6, 182, 212, 0.1) 45%, white 50%, rgba(6, 182, 212, 0.1) 55%, transparent 60%)`,
          backgroundSize: "200% 100%",
          animation: "shimmer 2s infinite linear",
        }}
      />

      {/* Subtle Mesh Gradient Background */}
      <div
        className="absolute -top-20 -right-20 h-64 w-64 rounded-full opacity-20 blur-3xl transition-transform duration-700 group-hover:scale-150"
        style={{ background: "#06b6d4" }} // Cyan-500
      />

      <div className="flex items-center gap-4 mb-6 relative z-10">
        <div className="flex items-center justify-center p-3 rounded-2xl bg-white/50 shadow-sm border border-white/50 backdrop-blur-md group-hover:rotate-12 transition-transform duration-500">
          <Key className="size-6 text-cyan-600" strokeWidth={2.5} />
        </div>
        <div>
          <h3 className="text-xl font-bold font-heading text-slate-900 tracking-tight">
            {t("cardTitle")}
          </h3>
          <p className="text-sm font-semibold tracking-wide text-slate-500 uppercase font-heading">
            {t("cardDesc")}
          </p>
        </div>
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
              className="flex items-center justify-between p-3 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-colors"
            >
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium font-body">{k.name}</span>
                <code className="text-xs font-mono text-muted-foreground bg-black/20 px-1 py-0.5 rounded">
                  {k.keyHint}
                </code>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground hidden sm:block font-body">
                  {formatKeyDate(k.createdAt)}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hover:bg-white/10"
                  onClick={() => copyToClipboard(k.keyHint, k.id)}
                >
                  {copiedId === k.id ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hover:bg-destructive/20 text-muted-foreground hover:text-destructive"
                  onClick={() => handleDelete(k.id)}
                  disabled={deleting === k.id}
                >
                  {deleting === k.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
      <CardFooter className="flex justify-between border-t border-slate-200/50 pt-4 relative z-10">
        <span className="text-xs text-muted-foreground flex items-center font-body">
          {t("usageLimit", { count: keys.length, max: 10 })}
        </span>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              className="h-9 gap-1 shadow-lg shadow-primary/20 bg-primary/90 hover:bg-primary backdrop-blur-md transition-all font-medium font-heading"
              disabled={keys.length >= 10}
            >
              <Plus className="h-3.5 w-3.5" />
              {t("buttons.createNew")}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] border-white/10 bg-white/60 dark:bg-black/80 backdrop-blur-xl">
            {createdKey ? (
              <>
                <DialogHeader>
                  <DialogTitle>{t("title")}</DialogTitle>
                  <DialogDescription className="font-body">
                    {t("copyKeyDesc")}
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <Label className="font-body">{t("yourKey")}</Label>
                  <div className="flex items-center gap-2 mt-2">
                    <code className="flex-1 p-3 bg-black/40 rounded-lg text-sm font-mono break-all border border-white/10">
                      {createdKey.key}
                    </code>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => copyToClipboard(createdKey.key, "new")}
                    >
                      {copiedId === "new" ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    onClick={resetCreateDialog}
                    className="h-9 gap-1 shadow-lg shadow-primary/20 bg-primary/90 hover:bg-primary backdrop-blur-md transition-all font-medium font-heading"
                  >
                    {tCommon("done")}
                  </Button>
                </DialogFooter>
              </>
            ) : (
              <>
                <DialogHeader>
                  <DialogTitle>{t("createTitle")}</DialogTitle>
                  <DialogDescription className="font-body">
                    {t("createDesc")}
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <Label htmlFor="key-name" className="font-body">
                    {t("keyNameLabel")}
                  </Label>
                  <Input
                    id="key-name"
                    placeholder={t("placeholder")}
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    className="mt-2 bg-white/5 border-white/10 font-body"
                    disabled={creating}
                  />
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setCreateOpen(false)}
                    disabled={creating}
                    className="font-heading"
                  >
                    {t("buttons.cancel")}
                  </Button>
                  <Button
                    onClick={handleCreate}
                    disabled={creating}
                    className="h-9 gap-1 shadow-lg shadow-primary/20 bg-primary/90 hover:bg-primary backdrop-blur-md transition-all font-medium font-heading"
                  >
                    {creating && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {t("buttons.create")}
                  </Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
      </CardFooter>
    </div>
  );
}
