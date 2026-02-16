"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { toast } from "sonner";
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
import { Label } from "@/components/ui/label";
import { Mail, User } from "lucide-react";
import { GOALS_MAP } from "@/lib/constants/onboarding";

const profileFormSchema = z.object({
  username: z
    .string()
    .min(2, {
      message: "Username must be at least 2 characters.",
    })
    .max(30, {
      message: "Username must not be longer than 30 characters.",
    }),
  email: z.email({
    message: "Please enter a valid email.",
  }),
  bio: z.string().max(160).min(4),
  urls: z
    .object({
      value: z.string().url({ message: "Please enter a valid URL." }),
    })
    .optional(),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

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
  const [saving, setSaving] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteConfirmEmail, setDeleteConfirmEmail] = useState("");

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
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
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: data.username,
          tagline: data.bio,
        }),
      });

      if (res.ok) {
        toast.success("Profile updated successfully");
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to update profile");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  const handleDeleteAccount = async () => {
    if (deleteConfirmEmail !== initialData?.email) {
      toast.error("Email confirmation does not match");
      return;
    }

    setDeletingAccount(true);
    try {
      const res = await fetch("/api/user/delete-account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmEmail: deleteConfirmEmail }),
      });

      if (res.ok) {
        toast.success("Account deleted. Redirecting...");
        window.location.href = "/login";
      } else {
        toast.error("Failed to delete account");
        setDeletingAccount(false);
      }
    } catch {
      toast.error("Something went wrong");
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
                  <div className="flex items-center justify-center p-3 rounded-2xl bg-white/50 shadow-sm border border-white/50 backdrop-blur-md group-hover:rotate-12 transition-transform duration-500">
                    <User
                      className="size-6 text-violet-600"
                      strokeWidth={2.5}
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold font-heading text-slate-900 tracking-tight">
                      Profile
                    </h3>
                    <p className="text-sm font-semibold font-heading tracking-wide text-slate-500 uppercase">
                      Publically Available Information
                    </p>
                  </div>
                </div>
                <div className="space-y-6 relative">
                  <AvatarUpload
                    url={initialData?.avatarUrl}
                    fallback={
                      initialData?.fullName?.slice(0, 2)?.toUpperCase() || "CN"
                    }
                  />
                  <FormField
                    control={form.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <FloatingLabelInput
                            id="username"
                            label="Full Name"
                            placeholder="vibecoder"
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
                            label="Bio"
                            placeholder="I code things."
                            {...field}
                            className="bg-white/50 dark:bg-black/20 border-black/5 dark:border-white/10 focus:bg-white/80 dark:focus:bg-black/40 transition-all font-medium font-body h-12"
                          />
                        </FormControl>
                        <FormDescription className="font-body">
                          Tell us a little about yourself.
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
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </GlowCard>
            </div>

            {/* RIGHT COL: Other Info */}
            <div className="space-y-6">
              <GlowCard color="emerald" className="h-full">
                <div className="mb-6 relative flex items-center gap-4 z-10">
                  <div className="flex items-center justify-center p-3 rounded-2xl bg-white/50 shadow-sm border border-white/50 backdrop-blur-md group-hover:rotate-12 transition-transform duration-500">
                    <Mail
                      className="size-6 text-emerald-600"
                      strokeWidth={2.5}
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold font-heading text-slate-900 tracking-tight">
                      Other Info
                    </h3>
                    <p className="text-sm font-semibold font-heading tracking-wide text-slate-500 uppercase">
                      Unchangeable Information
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
                            label="Email"
                            placeholder="m@example.com"
                            {...field}
                            disabled
                            className="bg-black/5 dark:bg-white/5 border-transparent text-muted-foreground cursor-not-allowed font-body h-12"
                          />
                        </FormControl>
                        <FormDescription className="font-body">
                          Email cannot be changed manually.
                        </FormDescription>
                        <FormMessage className="font-body" />
                      </FormItem>
                    )}
                  />

                  {/* Auth Provider */}
                  <div className="flex items-center justify-between py-2 border-t border-border/10">
                    <span className="text-sm font-medium text-slate-600 font-body">
                      Signed in via
                    </span>
                    <span className="text-sm font-semibold text-slate-900 capitalize font-heading">
                      {initialData?.authProvider || "Email"}
                    </span>
                  </div>

                  {/* Onboarding Data Inline */}
                  {(initialData?.experienceLevel ||
                    initialData?.goals ||
                    initialData?.productUsage) && (
                    <div className="space-y-3 pt-4 border-t border-border/10">
                      <p className="text-xs font-semibold font-heading tracking-wide text-slate-500 uppercase">
                        Your Preferences
                      </p>
                      {initialData?.experienceLevel && (
                        <div className="flex items-center justify-between py-1">
                          <span className="text-sm font-medium text-slate-600 font-body">
                            Experience
                          </span>
                          <span className="text-sm font-semibold text-slate-900 capitalize font-heading">
                            {initialData.experienceLevel}
                          </span>
                        </div>
                      )}
                      {initialData?.productUsage && (
                        <div className="flex items-center justify-between py-1">
                          <span className="text-sm font-medium text-slate-600 font-body">
                            Usage
                          </span>
                          <span className="text-sm font-semibold text-slate-900 capitalize font-heading">
                            {initialData.productUsage}
                          </span>
                        </div>
                      )}
                      {initialData?.goals && initialData.goals.length > 0 && (
                        <div className="space-y-1 pt-2">
                          <span className="text-sm font-medium text-slate-600 font-body">
                            Goals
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

      {/* DANGER ZONE */}
      <div
        className="rounded-3xl border border-rose-500/30 bg-rose-50/50 p-6 backdrop-blur-xl transition-all hover:bg-rose-100/50 relative overflow-hidden group"
        style={{
          boxShadow: `0 8px 32px -8px rgba(244, 63, 94, 0.15)`,
        }}
      >
        <div className="absolute inset-0 bg-white/40 backdrop-blur-3xl -z-10" />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between relative z-10">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-rose-700 font-heading tracking-tight">
              Danger Zone
            </h3>
            <p className="text-sm font-semibold tracking-wide text-rose-500 uppercase font-heading">
              Permanent Actions
            </p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="destructive"
                className="bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/20 border-0 font-heading"
              >
                Delete Account
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-white dark:bg-zinc-950 border-border/40 text-foreground sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Delete Account</DialogTitle>
                <DialogDescription className="text-muted-foreground font-body">
                  This action cannot be undone. This will permanently delete
                  your account and remove your data from our servers.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2 py-4">
                <FloatingLabelInput
                  id="delete-confirm"
                  label={`Type "${initialData?.email}" to confirm`}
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
                    deletingAccount || deleteConfirmEmail !== initialData?.email
                  }
                  className="w-full bg-red-600 hover:bg-red-700 font-heading"
                >
                  {deletingAccount && (
                    <span className="mr-2 animate-spin">⏳</span>
                  )}
                  Delete Account
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
