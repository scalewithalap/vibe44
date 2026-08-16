/**
 * =============================================================================
 * RESET PASSWORD FORM
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

/**
 * =============================================================================
 * RESET PASSWORD FORM - SPLIT SCREEN
 * =============================================================================
 *
 * A modern split-screen reset password form with:
 * - Left panel: New password form
 * - Right panel: Branding, headline, and testimonial
 */

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Eye, EyeOff, CheckCircle2, XCircle, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { m } from "motion/react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { PasswordStrengthMeter } from "@/components/auth/common/password-strength-meter";
import { AuthBranding } from "@/components/auth/common/auth-pages-branding";

import { useTranslations } from "next-intl";
import { isI18nEnabled } from "@/lib/config/app";
import { ThemeToggle } from "@/components/global/theme-toggle";
import { LocaleSwitcher } from "@/components/global/locale-switcher";

// =============================================================================
// COMPONENT
// =============================================================================

/**
 * Reset Password Form component.
 */
export function ResetPasswordForm() {
  const t = useTranslations("Auth");
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);
  const [isVerifying, setIsVerifying] = React.useState(true);
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const formSchema = z
    .object({
      password: z.string().min(8, {
        message: t("passwordLength"),
      }),
      confirmPassword: z.string().min(8, {
        message: t("passwordLength"),
      }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t("passwordsNoMatch"),
      path: ["confirmPassword"],
    });

  type FormData = z.infer<typeof formSchema>;

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
    reValidateMode: "onChange",
  });

  // Verify the user session exists (set by /auth/callback)
  React.useEffect(() => {
    const checkSession = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("AuthSessionMissingError");
      }
      setIsVerifying(false);
    };

    checkSession();
  }, []);

  async function onSubmit(values: FormData) {
    setIsLoading(true);
    setError(null);

    try {
      // Use the server-side API route instead of browser client's updateUser().
      // The recovery session was established server-side during PKCE code exchange
      // in /auth/callback, so the server Supabase client has reliable cookie access.
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: values.password }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        // Recoverable validation errors (e.g. same password) — stay on the form
        if (res.status === 400) {
          toast.error(data.error || t("error"));
          return;
        }

        // Fatal session/auth errors — kill the stale recovery session
        // so the user isn't left authenticated on page refresh.
        const supabase = createClient();
        await supabase.auth.signOut();
        toast.error(data.error || t("error"));
        setError("AuthSessionMissingError");
        return;
      }

      setSuccess(true);
      toast.success(t("passwordUpdated"));

      // Sign out the recovery session so user logs in fresh
      const supabase = createClient();
      await supabase.auth.signOut();

      setTimeout(() => {
        router.push("/login");
      }, 3000);
    } catch {
      toast.error(t("error"));
    } finally {
      setIsLoading(false);
    }
  }

  // ─── UNIFIED RENDER ───────────────────────────────────────────────────
  return (
    <div className="flex min-h-screen w-full relative items-center justify-center lg:items-stretch lg:justify-normal overflow-hidden">
      {/* Mobile Ambient Background */}
      <div className="absolute inset-0 lg:hidden pointer-events-none">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="absolute top-[10%] right-[10%] h-[300px] w-[300px] rounded-full bg-primary/20 blur-[100px]" />
        <div className="absolute bottom-[10%] left-[10%] h-[300px] w-[300px] rounded-full bg-primary/20 blur-[100px]" />
      </div>

      {/* Left Panel - Branding */}
      <AuthBranding
        title={t("secureWorkspace")}
        highlight={t("workspace")}
        description={t("secureDesc")}
      />

      {/* Right Panel - Content */}
      <m.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="relative flex w-[calc(100%-2rem)] sm:w-[calc(100%-4rem)] max-w-lg lg:max-w-none lg:w-1/2 flex-col justify-center bg-white/50 dark:bg-white/5 lg:bg-background lg:dark:bg-background backdrop-blur-2xl lg:backdrop-blur-none px-6 py-10 sm:px-10 sm:py-14 lg:px-16 xl:px-24 overflow-hidden rounded-3xl lg:rounded-none border border-white/20 dark:border-white/10 lg:border-none shadow-2xl lg:shadow-none my-8 lg:my-0 z-10"
      >
        {/* Absolute Toggles */}
        <div className="absolute top-2 right-2 flex items-center z-50 gap-2">
          {isI18nEnabled() && <LocaleSwitcher />}
          <ThemeToggle />
        </div>

        {/* Ambient Gradient Orb */}
        <div className="absolute top-[-5%] left-[-10%] h-[600px] w-[600px] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />

        {isVerifying ? (
          // Verifying State
          <div className="relative z-10 w-full max-w-md mx-auto text-center space-y-4">
            <span className="animate-spin text-4xl inline-block">⏳</span>
            <p className="text-muted-foreground">{t("verifying")}</p>
          </div>
        ) : error === "AuthSessionMissingError" ? (
          // Error State
          <div className="relative z-10 w-full max-w-md mx-auto text-center space-y-6">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
              <XCircle className="h-10 w-10 text-destructive" />
            </div>
            <h1 className="font-heading text-2xl font-bold">
              {t("invalidLink")}
            </h1>
            <p className="text-muted-foreground">{t("sessionExpired")}</p>
            <div className="space-y-3">
              <Button asChild size="lg" className="w-full">
                <Link href="/forgot-password">{t("requestNewLink")}</Link>
              </Button>
              <Button asChild variant="ghost" className="w-full">
                <Link href="/login">{t("backToLogin")}</Link>
              </Button>
            </div>
          </div>
        ) : success ? (
          // Success State
          <div className="relative z-10 w-full max-w-md mx-auto text-center space-y-6">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
              <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>
            <h1 className="font-heading text-2xl font-bold">
              {t("passwordUpdated")}
            </h1>
            <p className="text-muted-foreground">{t("passwordUpdatedDesc")}</p>
            <Button asChild size="lg" className="w-full">
              <Link href="/login">{t("goToLogin")}</Link>
            </Button>
          </div>
        ) : (
          // Default State: Form
          <div className="relative z-10 w-full max-w-md mx-auto">
            <button
              type="button"
              onClick={async () => {
                const supabase = createClient();
                await supabase.auth.signOut();
                router.push("/login");
              }}
              className="flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors mb-4"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("backToLogin")}
            </button>

            <div className="flex flex-col items-center justify-center text-center lg:items-start lg:text-left mb-4 w-full">
              <div className="flex justify-center mb-6 lg:hidden">
                <Image
                  src="/logo.png"
                  alt="Logo"
                  width={150}
                  height={25}
                  priority
                  className="dark:hidden object-contain"
                  style={{ width: "auto", height: "auto" }}
                />
                <Image
                  src="/logo-light.png"
                  alt="Logo"
                  width={150}
                  height={25}
                  priority
                  className="hidden dark:block object-contain"
                  style={{ width: "auto", height: "auto" }}
                />
              </div>
              <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
                {t("setNewPassword")}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("chooseStrongPassword")}
              </p>
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <div className="relative">
                        <FormControl>
                          <FloatingLabelInput
                            id="password"
                            type={showPassword ? "text" : "password"}
                            label={t("newPassword")}
                            className="h-12 border-input rounded-lg pr-10"
                            {...field}
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-12 w-10 px-3 hover:bg-transparent"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          )}
                        </Button>
                      </div>
                      {field.value?.length > 0 && (
                        <div className="mt-2 text-xs">
                          <PasswordStrengthMeter password={field.value} />
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <div className="relative">
                        <FormControl>
                          <FloatingLabelInput
                            id="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            label={t("confirmPassword")}
                            className="h-12 border-input rounded-lg pr-10"
                            {...field}
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-12 w-10 px-3 hover:bg-transparent"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          )}
                        </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-white hover:text-primary transition-all duration-300 shadow-lg hover:shadow-primary/20"
                  disabled={isLoading}
                >
                  {t("updatePassword")}
                  {isLoading && <span className="ml-0.5 animate-spin">⏳</span>}
                </Button>
              </form>
            </Form>
          </div>
        )}
      </m.div>
    </div>
  );
}
