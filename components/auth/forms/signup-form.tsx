/**
 * =============================================================================
 * SIGNUP FORM
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

/**
 * =============================================================================
 * SIGNUP FORM - SPLIT SCREEN
 * =============================================================================
 *
 * A modern split-screen signup form with:
 * - Left panel: Branding, headline, and testimonial
 * - Right panel: Registration form with OAuth options
 *
 * @see "components/auth/social-buttons.tsx" for OAuth provider configuration.
 */

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { m } from "motion/react";
import Link from "next/link";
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
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { PasswordStrengthMeter } from "@/components/auth/common/password-strength-meter";
import { SocialButtons } from "@/components/auth/common/oauth-buttons";
import { AuthBranding } from "@/components/auth/common/auth-pages-branding";

// =============================================================================
// SCHEMA
// =============================================================================

import { useTranslations } from "next-intl";

// =============================================================================
// COMPONENT
// =============================================================================

// =============================================================================
// COMPONENT
// =============================================================================

/**
 * Signup Form component.
 */
export function SignupForm() {
  const t = useTranslations("Auth");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const formSchema = z
    .object({
      fullName: z.string().min(2, {
        message: t("nameLength"),
      }),
      email: z.email({
        message: t("validEmail"),
      }),
      password: z.string().min(8, {
        message: t("passwordLength"),
      }),
      confirmPassword: z.string(),
      terms: z.literal(true, {
        message: t("acceptTerms"),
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
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      terms: undefined as unknown as true,
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  async function onSubmit(values: FormData) {
    setIsLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: values.email.trim(),
        password: values.password,
        options: {
          data: { full_name: values.fullName },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/verified`,
        },
      });

      if (error) {
        toast.error(t("error"));
        return;
      }

      // Supabase returns a fake user with empty identities when email already exists
      if (data?.user?.identities && data.user.identities.length === 0) {
        toast.error(t("emailAlreadyInUse"));
        return;
      }

      toast.success(t("checkEmailConfirm"));
      form.reset();
      router.push("/login");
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
        title={t("launchBigIdea")}
        highlight={t("ideaToday")}
        description={t("shipFaster")}
      />

      {/* Right Panel - Form */}
      <m.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="relative flex w-full lg:w-1/2 flex-col justify-center bg-background px-4 py-8 sm:px-12 lg:px-16 xl:px-24 overflow-hidden"
      >
        {/* Ambient Gradient Orb */}
        <div className="absolute -top-[5%] left-[10%] h-[600px] w-[600px] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-lg mx-auto">
          {/* Header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
                {t("claimAccess")}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {t("getStartedFree")}
              </p>
            </div>
          </div>

          {/* Social Auth */}
          <SocialButtons isLoading={isLoading} action="signup" />

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-background px-4 text-muted-foreground">
                {t("orContinueWith")}
              </span>
            </div>
          </div>

          {/* Form */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <FloatingLabelInput
                        id="fullName"
                        label={t("yourFullName")}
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
                        type="email"
                        label={t("yourEmail")}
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
                          label={t("createPassword")}
                          className="h-12 border-input rounded-lg pr-10"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            form.trigger("password");
                            const confirmPass =
                              form.getValues("confirmPassword");
                            if (confirmPass) {
                              if (e.target.value !== confirmPass) {
                                form.setError("confirmPassword", {
                                  type: "manual",
                                  message: t("passwordsNoMatch"),
                                });
                              } else {
                                form.clearErrors("confirmPassword");
                              }
                            }
                          }}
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
                    <FormMessage className="mt-0.5 ml-0.5" />
                    {field.value?.length > 0 && (
                      <div className="mt-2">
                        <PasswordStrengthMeter password={field.value} />
                      </div>
                    )}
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
                          label={t("confirmYourPassword")}
                          className="h-12 border-input rounded-lg pr-10"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            if (e.target.value !== form.getValues("password")) {
                              form.setError("confirmPassword", {
                                type: "manual",
                                message: t("passwordsNoMatch"),
                              });
                            } else {
                              form.clearErrors("confirmPassword");
                            }
                          }}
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
                    <FormMessage className="mt-0.5 ml-0.5" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="terms"
                render={({ field }) => (
                  <div className="flex flex-col gap-1 ml-0.5">
                    <FormItem className="flex flex-row items-start space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value === true}
                          onCheckedChange={(checked) =>
                            field.onChange(checked === true ? true : undefined)
                          }
                          className={cn(
                            "mt-0.5 data-[state=checked]:bg-primary data-[state=checked]:border-primary border-muted-foreground",
                            field.value === true
                              ? "bg-primary border-primary"
                              : "bg-transparent",
                          )}
                        />
                      </FormControl>

                      <p className="text-sm text-muted-foreground font-normal text-balance ml-2.5">
                        {t("bySigningUp")}{" "}
                        <Link
                          href="/terms"
                          target="_blank"
                          className="font-semibold text-primary hover:underline"
                        >
                          {tCommon("legal.termsOfService")}
                        </Link>{" "}
                        {t("and")}{" "}
                        <Link
                          href="/privacy"
                          target="_blank"
                          className="font-semibold text-primary hover:underline"
                        >
                          {tCommon("legal.privacyPolicy")}
                        </Link>
                        .
                      </p>
                    </FormItem>
                    <FormMessage />
                  </div>
                )}
              />

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-white hover:text-primary hover:border-primary hover:border-2 shadow-lg hover:shadow-primary/20"
                disabled={isLoading}
              >
                {isLoading && (
                  <span className="flex items-center gap-1">
                    {t("creatingAccount")}
                    <span className="ml-0.5 animate-spin">⏳</span>
                  </span>
                )}
                {!isLoading && (
                  <span className="flex items-center gap-2">
                    {t("createAccount")}
                    <ArrowRight className="h-4 w-4" />
                  </span>
                )}
              </Button>
            </form>
          </Form>

          <div className="mt-8 text-center text-sm">
            <span className="text-muted-foreground">{t("hasAccount")} </span>
            <Link
              href="/login"
              className="font-medium text-primary hover:underline underline-offset-4"
            >
              {t("logInHere")}
            </Link>
          </div>
        </div>
      </m.div>
    </div>
  );
}
