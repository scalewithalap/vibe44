/**
 * =============================================================================
 * WAITLIST SIGNUP FORM
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

/**
 * =============================================================================
 * WAITLIST SIGNUP FORM - SPLIT SCREEN
 * =============================================================================
 *
 * A modern split-screen waitlist form used when config.features.waitlist is true.
 * - Left panel: Branding and waitlist-specific headline
 * - Right panel: Form to capture Full Name (optional) and Email (required)
 *
 * Displays a success state after successful submission.
 */

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { m, AnimatePresence } from "motion/react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";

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
import { useTranslations, useLocale } from "next-intl";
import { addToWaitlist } from "@/app/actions/waitlist";
import { config } from "@/lib/config";
import { ThemeToggle } from "@/components/global/theme-toggle";
import { LocaleSwitcher } from "@/components/global/locale-switcher";

// =============================================================================
// COMPONENT
// =============================================================================

export function WaitlistSignupForm() {
  const t = useTranslations("Waitlist");
  const tAuth = useTranslations("Auth");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);

  // Show toast when redirected from OAuth/magic link with waitlist error
  React.useEffect(() => {
    const errorParam = searchParams.get("error");
    if (errorParam === "waitlist_not_approved") {
      toast.error(tAuth("callbackErrors.waitlist_not_approved"), {
        duration: 5000,
      });
      window.history.replaceState({}, "", "/signup");
    }
  }, [searchParams, tAuth]);

  // We reuse some Auth translations for common elements (like "Back to Login")
  // and specific Waitlist translations for the rest.

  const formSchema = z.object({
    fullName: z.string().min(2, {
      message: tAuth("nameLength"),
    }),
    email: z.email({
      message: tAuth("validEmail"),
    }),
  });

  type FormData = z.infer<typeof formSchema>;

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  async function onSubmit(values: FormData) {
    setIsLoading(true);

    try {
      const result = await addToWaitlist(
        values.email,
        values.fullName,
        "waitlist_page",
        locale,
      );

      if (!result.success && result.error) {
        toast.error(result.error);
        return;
      }

      // Success!
      setIsSuccess(true);
      toast.success(t("joinSuccess"));
    } catch {
      toast.error(tAuth("error"));
    } finally {
      setIsLoading(false);
    }
  }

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
        title={t("waitlistSignupTitle")}
        highlight={t("waitlistHighlight")}
        description={t("waitlistSignupDesc")}
      />

      {/* Right Panel - Form / Success State */}
      <m.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="relative flex w-[calc(100%-2rem)] sm:w-[calc(100%-4rem)] max-w-lg lg:max-w-none lg:w-1/2 flex-col justify-center bg-white/50 dark:bg-white/5 lg:bg-background lg:dark:bg-background backdrop-blur-2xl lg:backdrop-blur-none px-6 py-10 sm:px-10 sm:py-14 lg:px-16 xl:px-24 overflow-hidden rounded-3xl lg:rounded-none border border-white/20 dark:border-white/10 lg:border-none shadow-2xl lg:shadow-none my-8 lg:my-0 z-10"
      >
        {/* Absolute Toggles */}
        <div className="absolute top-2 right-2 flex items-center z-50 gap-2">
          {config.features.i18n && <LocaleSwitcher />}
          <ThemeToggle />
        </div>
        {/* Ambient Gradient Orb */}
        <div className="absolute -top-[5%] left-[10%] h-[600px] w-[600px] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-lg mx-auto">
          <AnimatePresence mode="wait">
            {!isSuccess ? (
              <m.div
                key="form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {/* Header */}
                <div className="flex flex-col items-center justify-center text-center lg:items-start lg:text-left mb-8 w-full">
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
                    {t("joinHeading")}
                  </h1>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {t("joinDescription")}
                  </p>
                </div>

                {/* Form */}
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4"
                  >
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <FloatingLabelInput
                              id="fullName"
                              required
                              label={t("namePlaceholder")}
                              className="h-12 border-input rounded-lg"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="mt-0.5 ml-0.5" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <FloatingLabelInput
                              id="email"
                              required
                              type="email"
                              label={tAuth("yourEmail")}
                              className="h-12 border-input rounded-lg"
                              {...field}
                              onChange={(e) => {
                                field.onChange(e);
                                form.clearErrors("email");
                              }}
                            />
                          </FormControl>
                          <FormMessage className="mt-0.5 ml-0.5" />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="w-full h-12 text-base font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-white hover:text-primary hover:border-primary hover:border-2 shadow-lg hover:shadow-primary/20 mt-4"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <span className="flex items-center gap-1">
                          {t("joining")}
                          <span className="ml-0.5 animate-spin">⏳</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          {t("joinButton")}
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      )}
                    </Button>
                  </form>
                </Form>

                <div className="mt-8 text-center text-sm">
                  <span className="text-muted-foreground">
                    {t("alreadyApproved")}{" "}
                  </span>
                  <Link
                    href="/login"
                    className="font-medium text-primary hover:underline underline-offset-4"
                  >
                    {tAuth("logInHere")}
                  </Link>
                </div>
              </m.div>
            ) : (
              <m.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center text-center py-12"
              >
                <div className="rounded-full bg-green-500/10 p-4 mb-6">
                  <CheckCircle2 className="h-12 w-12 text-green-500" />
                </div>
                <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground mb-2">
                  {t("successHeading")}
                </h2>
                <p className="text-muted-foreground text-balance max-w-sm mb-8">
                  {t("successDescription")}
                </p>
                <Button
                  asChild
                  variant="outline"
                  className="h-11 px-8 rounded-lg"
                >
                  <Link href="/">{t("backToHome")}</Link>
                </Button>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </m.div>
    </div>
  );
}
