/**
 * =============================================================================
 * SETTINGS FORM
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useState, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { toast } from "sonner";
import { useCSRF } from "@/components/providers/csrf-provider";
import { AvatarUpload } from "@/components/dashboard/settings/avatar-upload";
import { GlowCard } from "@/components/ui/glow-card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Mail, User, CornerDownLeft, AlertTriangle } from "lucide-react";
import { GOALS_MAP } from "@/lib/constants/onboarding";
import { useTranslations } from "next-intl";
import { getSettingsSchemas, type ProfileFormValues } from "@/lib/validations";
import { useRouter } from "next/navigation";

interface SettingsFormProps {
  initialData?: {
    username?: string;
    email?: string;
    fullName?: string;
    bio?: string;
    avatarUrl?: string | null;
    authProvider?: string;
    experienceLevel?: string | null;
    goals?: string[] | null;
    productUsage?: string | null;
    urls?: { value: string };
    isImpersonating?: boolean;
  };
}

/**
 * @component SettingsForm
 * @description The primary profile configuration interface. Manages user Identity (Avatar, Name, Bio) and Contact Info.
 * Integrates `react-hook-form` with `zod` for validation.
 *
 * UX/UI Features:
 * - **Glassmorphism**: Uses "Crystal Prismatic" card styling with iridescent effects.
 * - **Typography**: Enforces `font-heading` for labels and `font-body` for inputs.
 * - **Interactive**: Hover states with scale and shine animations.
 *
 * @prop {object} initialData - Initial form values
 */
export function SettingsForm({ initialData }: SettingsFormProps) {
  const t = useTranslations("Dashboard.Settings");
  const tValidations = useTranslations("Validations");
  const tCommon = useTranslations("Common");
  const { csrfFetch } = useCSRF();
  const router = useRouter();

  // Get localized schemas
  const schemas = getSettingsSchemas(tValidations);

  const [saving, setSaving] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteConfirmEmail, setDeleteConfirmEmail] = useState("");

  const fullName = initialData?.fullName;

  // Memoize avatar fallback to avoid re-computing on every render
  const avatarFallback = useMemo(() => {
    if (!fullName) return "AP";
    return fullName
      .split(" ")
      .filter(Boolean)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  }, [fullName]);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(schemas.profile),
    defaultValues: {
      username: initialData?.username || initialData?.fullName || "",
      email: initialData?.email || "",
      bio: initialData?.bio || "",
      urls: initialData?.urls,
    },
    mode: "onChange",
  });

  async function onSubmit(data: ProfileFormValues) {
    setSaving(true);
    try {
      const res = await csrfFetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: data.username,
          tagline: data.bio,
        }),
      });

      if (res.ok) {
        toast.success(t("toasts.profileUpdated"));
        router.refresh();
      } else {
        const err = await res.json();
        toast.error(err.error || t("toasts.updateFailed"));
      }
    } catch {
      toast.error(tCommon("error"));
    } finally {
      setSaving(false);
    }
  }

  const handleDeleteAccount = async () => {
    if (deleteConfirmEmail !== initialData?.email) {
      toast.error(t("toasts.emailMismatch"));
      return;
    }

    setDeletingAccount(true);
    try {
      const res = await csrfFetch("/api/user/delete-account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmEmail: deleteConfirmEmail }),
      });

      if (res.ok) {
        toast.success(t("toasts.accountDeleted"));
        window.location.href = "/login";
      } else {
        toast.error(t("toasts.deleteFailed"));
        setDeletingAccount(false);
      }
    } catch {
      toast.error(tCommon("error"));
      setDeletingAccount(false);
    }
  };

  return (
    <div className="space-y-8">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            {/* LEFT COL: IDENTITY */}
            <div className="space-y-6">
              <GlowCard color="violet" className="h-full">
                <div className="mb-6 relative flex items-center gap-4 z-10">
                  <div className="flex items-center justify-center p-3 rounded-2xl bg-background/80 shadow-sm border border-border/50 backdrop-blur-md group-hover:rotate-12 transition-transform duration-500">
                    <User
                      className="size-6 text-violet-600"
                      strokeWidth={2.5}
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold font-heading text-foreground tracking-tight">
                      {t("profile.title")}
                    </h3>
                    <p className="text-sm font-semibold font-heading tracking-wide text-muted-foreground uppercase">
                      {t("profile.desc")}
                    </p>
                  </div>
                </div>
                <div className="space-y-6 relative">
                  <AvatarUpload
                    url={initialData?.avatarUrl}
                    fallback={avatarFallback}
                    onUpdate={() => router.refresh()}
                  />
                  <FormField
                    control={form.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <FloatingLabelInput
                            id="username"
                            label={t("profile.fullName")}
                            placeholder={t("profile.placeholders.username")}
                            {...field}
                            className="bg-white/50 dark:bg-black/20 border-black/5 dark:border-white/10 focus:bg-white/80 dark:focus:bg-black/40 transition-all font-medium font-body h-12"
                          />
                        </FormControl>
                        <FormMessage className="font-body" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="bio"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <FloatingLabelInput
                            id="bio"
                            label={t("profile.bio")}
                            placeholder={t("profile.placeholders.bio")}
                            {...field}
                            className="bg-white/50 dark:bg-black/20 border-black/5 dark:border-white/10 focus:bg-white/80 dark:focus:bg-black/40 transition-all font-medium font-body h-12"
                          />
                        </FormControl>
                        <FormDescription className="font-body">
                          {t("profile.bioDesc")}
                        </FormDescription>
                        <FormMessage className="font-body" />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    disabled={saving}
                    className="w-full h-10 gap-1 shadow-lg shadow-primary/20 bg-primary/90 hover:bg-primary backdrop-blur-md transition-all font-medium font-heading"
                  >
                    {saving ? tCommon("saving") : t("profile.save")}
                  </Button>
                </div>
              </GlowCard>
            </div>

            {/* RIGHT COL: Other Info */}
            <div className="space-y-6">
              <GlowCard color="emerald" className="h-full">
                <div className="mb-6 relative flex items-center gap-4 z-10">
                  <div className="flex items-center justify-center p-3 rounded-2xl bg-background/80 shadow-sm border border-border/50 backdrop-blur-md group-hover:rotate-12 transition-transform duration-500">
                    <Mail
                      className="size-6 text-emerald-600"
                      strokeWidth={2.5}
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold font-heading text-foreground tracking-tight">
                      {tCommon("otherInfo")}
                    </h3>
                    <p className="text-sm font-semibold font-heading tracking-wide text-muted-foreground uppercase">
                      {t("otherInfo.desc")}
                    </p>
                  </div>
                </div>
                <div className="space-y-6 relative">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <FloatingLabelInput
                            id="email"
                            label={t("otherInfo.email")}
                            placeholder={tCommon("enterEmail")}
                            {...field}
                            disabled
                            className="bg-black/5 dark:bg-white/5 border-transparent text-muted-foreground cursor-not-allowed font-body h-12"
                          />
                        </FormControl>
                        <FormDescription className="font-body">
                          {t("otherInfo.emailDesc")}
                        </FormDescription>
                        <FormMessage className="font-body" />
                      </FormItem>
                    )}
                  />

                  {/* Auth Provider — hidden during impersonation */}
                  {!initialData?.isImpersonating && (
                    <div className="flex items-center justify-between py-2 border-t border-border/10">
                      <span className="text-sm font-medium text-muted-foreground font-body">
                        {t("otherInfo.signedInVia")}
                      </span>
                      <span className="text-sm font-semibold text-foreground capitalize font-heading">
                        {initialData?.authProvider ||
                          t("otherInfo.emailProvider")}
                      </span>
                    </div>
                  )}

                  {/* Onboarding Data Inline */}
                  {(initialData?.experienceLevel ||
                    initialData?.goals ||
                    initialData?.productUsage) && (
                    <div className="space-y-3 pt-4 border-t border-border/10">
                      <p className="text-xs font-semibold font-heading tracking-wide text-slate-500 uppercase">
                        {t("otherInfo.preferences")}
                      </p>
                      {initialData?.experienceLevel && (
                        <div className="flex items-center justify-between py-1">
                          <span className="text-sm font-medium text-muted-foreground font-body">
                            {t("otherInfo.experience")}
                          </span>
                          <span className="text-sm font-semibold text-foreground capitalize font-heading">
                            {initialData.experienceLevel}
                          </span>
                        </div>
                      )}
                      {initialData?.productUsage && (
                        <div className="flex items-center justify-between py-1">
                          <span className="text-sm font-medium text-muted-foreground font-body">
                            {t("otherInfo.usage")}
                          </span>
                          <span className="text-sm font-semibold text-foreground capitalize font-heading">
                            {initialData.productUsage}
                          </span>
                        </div>
                      )}
                      {initialData?.goals && initialData.goals.length > 0 && (
                        <div className="py-1 flex justify-between items-center">
                          <span className="text-sm font-medium text-slate-600 font-body">
                            {t("otherInfo.goals")}
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {initialData.goals.map((goal) => (
                              <div
                                key={goal}
                                className="px-3 py-1 rounded-full bg-emerald-100/50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-semibold border border-emerald-200/50 dark:border-emerald-500/20 font-heading capitalize"
                              >
                                {GOALS_MAP[goal] || goal.replace(/_/g, " ")}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </GlowCard>
            </div>
          </div>
        </form>
      </Form>

      {!initialData?.isImpersonating && (
        <div
          className="rounded-3xl border border-rose-500/30 bg-rose-500/5 p-6 backdrop-blur-xl transition-all hover:bg-rose-500/10 relative overflow-hidden group/danger"
          style={{
            boxShadow: `0 8px 32px -8px rgba(244, 63, 94, 0.15)`,
          }}
        >
          <div className="absolute -top-12 -right-12 h-32 w-32 bg-rose-500/10 rounded-full blur-3xl group-hover/danger:scale-150 transition-transform duration-700" />

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between relative z-10">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-rose-500 font-heading tracking-tight flex items-center gap-2">
                <AlertTriangle className="size-5" />
                {t("deleteAccount.dangerZoneTitle")}
              </h3>
              <p className="text-sm font-semibold tracking-wide text-muted-foreground uppercase font-heading">
                {t("deleteAccount.dangerZoneDesc")}
              </p>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="destructive"
                  className="bg-red-700 hover:bg-red-600 text-white hover:text-slate-900 shadow-lg shadow-red-600/20 border-0 font-heading font-semibold"
                >
                  {t("deleteAccount.button")}
                </Button>
              </DialogTrigger>
              <DialogContent
                className="bg-white dark:bg-zinc-950 border-border/40 text-foreground sm:max-w-md"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (
                      !deletingAccount &&
                      deleteConfirmEmail === initialData?.email
                    ) {
                      handleDeleteAccount();
                    }
                  }
                }}
              >
                <DialogHeader>
                  <DialogTitle>{t("deleteAccount.title")}</DialogTitle>
                  <DialogDescription className="text-muted-foreground font-body">
                    {t("deleteAccount.description")}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-2 py-4">
                  <FloatingLabelInput
                    id="delete-confirm"
                    label={t("deleteAccount.confirmPlaceholder", {
                      email: initialData?.email || "email",
                    })}
                    value={deleteConfirmEmail}
                    onChange={(e) => setDeleteConfirmEmail(e.target.value)}
                    placeholder={initialData?.email}
                    className="bg-black/5 dark:bg-white/5 border-transparent text-foreground focus:bg-white dark:focus:bg-white/10 font-body h-12"
                  />
                </div>
                <DialogFooter>
                  <Button
                    variant="destructive"
                    onClick={handleDeleteAccount}
                    disabled={
                      deletingAccount ||
                      deleteConfirmEmail !== initialData?.email
                    }
                    className="w-full bg-red-700 hover:bg-red-600 text-white hover:text-slate-900 text-md"
                  >
                    {t("deleteAccount.button")}
                    {!deletingAccount && <CornerDownLeft strokeWidth={3} />}
                    {deletingAccount && (
                      <span className="ml-0.5 animate-spin">⏳</span>
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      )}
    </div>
  );
}
