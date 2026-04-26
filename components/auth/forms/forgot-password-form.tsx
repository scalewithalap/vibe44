/**
 * =============================================================================
 * FORGOT PASSWORD FORM
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

/**
 * =============================================================================
 * FORGOT PASSWORD FORM - SPLIT SCREEN
 * =============================================================================
 *
 * A modern split-screen forgot password form with:
 * - Left panel: Reset request form
 * - Right panel: Branding, headline, and testimonial
 */

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { m } from "motion/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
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
import { AuthBranding } from "@/components/auth/common/auth-pages-branding";

// =============================================================================
// SCHEMA
// =============================================================================

import { useTranslations } from "next-intl";
import { isI18nEnabled } from "@/lib/config/app";
import { ThemeToggle } from "@/components/global/theme-toggle";
import { LocaleSwitcher } from "@/components/global/locale-switcher";
// COMPONENT
// =============================================================================
// COMPONENT
// =============================================================================

/**
 * Forgot Password Form component.
 */
export function ForgotPasswordForm() {
  const t = useTranslations("Auth");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isEmailSent, setIsEmailSent] = React.useState(false);

  const formSchema = z.object({
    email: z.email({
      message: t("validEmail"),
    }),
  });

  type FormData = z.infer<typeof formSchema>;

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
    mode: "onChange",
    reValidateMode: "onChange",
  });

  async function onSubmit(values: FormData) {
    setIsLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(
        values.email.trim(),
        {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        },
      );

      if (error) {
        toast.error(error.message);
        return;
      }

      setIsEmailSent(true);
      toast.success(t("resetLinkSent"));
    } catch {
      toast.error(t("error"));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full relative items-center justify-center lg:items-stretch lg:justify-normal overflow-hidden">
      {/* Mobile Ambient Background */}
      <div className="absolute inset-0 lg:hidden pointer-events-none">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="absolute top-[10%] left-[10%] h-[300px] w-[300px] rounded-full bg-primary/20 blur-[100px]" />
        <div className="absolute bottom-[10%] right-[10%] h-[300px] w-[300px] rounded-full bg-primary/20 blur-[100px]" />
      </div>

      {/* Left Panel - Branding */}
      <AuthBranding
        title={t("resetPasswordTitle")}
        highlight=""
        description={t("enterVerifiedEmail")}
      />

      {/* Right Panel - Form */}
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

        <div className="relative z-10 w-full max-w-md mx-auto">
          <button
            type="button"
            onClick={async () => {
              const supabase = createClient();
              await supabase.auth.signOut();
              router.push("/login");
            }}
            className="flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("backToLogin")}
          </button>

          <div className="flex flex-col items-center justify-center text-center lg:items-start lg:text-left mb-4 w-full">
            <div className="flex justify-center mb-6 lg:hidden">
              <Image
                src="/logo.png"
                alt="Logo"
                width={170}
                height={32}
                priority
                className="dark:hidden object-contain"
                style={{ width: "auto", height: "auto" }}
              />
              <Image
                src="/logo-light.png"
                alt="Logo"
                width={170}
                height={32}
                priority
                className="hidden dark:block object-contain"
                style={{ width: "auto", height: "auto" }}
              />
            </div>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
              {t("resetPasswordTitle")}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("enterVerifiedEmail")}
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <FloatingLabelInput
                        id="email"
                        type="email"
                        label={tCommon("Labels.email")}
                        className="h-12 border-input rounded-lg"
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          setIsEmailSent(false);
                          form.clearErrors("email");
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                    {isEmailSent && (
                      <m.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-start text-sm ml-1 font-medium text-violet-800 dark:text-green-400 mt-2"
                      >
                        {t("resetLinkSent")}
                      </m.p>
                    )}
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-white hover:text-primary transition-all duration-300 shadow-lg hover:shadow-primary/20"
                disabled={isLoading || isEmailSent}
              >
                {t("sendResetLink")}
                {isLoading && <span className="ml-0.5 animate-spin">⏳</span>}
              </Button>
            </form>
          </Form>
        </div>
      </m.div>
    </div>
  );
}
