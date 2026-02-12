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
import { Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { m } from "motion/react";
import Link from "next/link";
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
import { AuthBranding } from "@/components/auth/auth-branding";

// =============================================================================
// SCHEMA
// =============================================================================

import { useTranslations } from "next-intl";

// =============================================================================
// COMPONENT
// =============================================================================
// COMPONENT
// =============================================================================

export function ForgotPasswordForm() {
  const t = useTranslations("Auth");
  const [isLoading, setIsLoading] = React.useState(false);

  const formSchema = z.object({
    email: z.string().email({
      message: t("validEmail"),
    }),
  });

  type FormData = z.infer<typeof formSchema>;

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: FormData) {
    setIsLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(
        values.email,
        {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        },
      );

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success(t("resetLinkSent"));
      toast.info(t("checkEmailReset"));
    } catch {
      toast.error(t("error"));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full">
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
        className="flex w-full lg:w-1/2 flex-col justify-center bg-primary/10 px-6 py-12 sm:px-12 lg:px-16 xl:px-24"
      >
        <div className="w-full max-w-md mx-auto">
          <Link
            href="/login"
            className="flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("backToLogin")}
          </Link>

          <div className="mb-8">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
              {t("resetPasswordTitle")}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("enterVerifiedEmail")}
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <FloatingLabelInput
                        id="email"
                        type="email"
                        label={t("emailLabel")}
                        className="h-12 border-input rounded-lg"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-white hover:text-primary transition-all duration-300 shadow-lg hover:shadow-primary/20"
                disabled={isLoading}
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t("sendResetLink")}
              </Button>
            </form>
          </Form>
        </div>
      </m.div>

      {/* Right Panel - Branding */}
      <AuthBranding
        title={t("brandingTitle")}
        highlight={t("brandingHighlight")}
        description={t("brandingDesc")}
      />
    </div>
  );
}
