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
import { useTranslations } from "next-intl";
import { addToWaitlist } from "@/app/actions/waitlist";

// =============================================================================
// COMPONENT
// =============================================================================

export function WaitlistSignupForm() {
  const t = useTranslations("Waitlist");
  const tAuth = useTranslations("Auth");
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);

  // We reuse some Auth translations for common elements (like "Back to Login")
  // and specific Waitlist translations for the rest.

  const formSchema = z.object({
    fullName: z.string().optional(),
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
      );

      if (!result.success && result.error) {
        toast.error(result.error);
        return;
      }

      // Success!
      setIsSuccess(true);
      toast.success(
        t("joinSuccess", { fallback: "You've been added to the waitlist!" }),
      );
    } catch {
      toast.error(tAuth("error"));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full">
      {/* Left Panel - Branding */}
      <AuthBranding
        title={t("waitlistSignupTitle", { fallback: "Request Early Access" })}
        highlight={t("waitlistHighlight", { fallback: "Join the Waitlist" })}
        description={t("waitlistSignupDesc", {
          fallback:
            "We're currently in closed beta. Join the waitlist and we'll let you know as soon as a spot opens up.",
        })}
      />

      {/* Right Panel - Form / Success State */}
      <m.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="relative flex w-full lg:w-1/2 flex-col justify-center bg-background px-6 py-12 sm:px-12 lg:px-16 xl:px-24 overflow-hidden"
      >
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
                <div className="flex items-start justify-between mb-8">
                  <div>
                    <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
                      {t("joinHeading", { fallback: "Join the Waitlist" })}
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {t("joinDescription", {
                        fallback:
                          "Enter your details below to secure your spot.",
                      })}
                    </p>
                  </div>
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
                              label={t("namePlaceholder", {
                                fallback: "Your Full Name (optional)",
                              })}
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
                          {t("joining", { fallback: "Joining..." })}
                          <span className="ml-0.5 animate-spin">⏳</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          {t("joinButton", { fallback: "Join Waitlist" })}
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      )}
                    </Button>
                  </form>
                </Form>

                <div className="mt-8 text-center text-sm">
                  <span className="text-muted-foreground">
                    {t("alreadyApproved", {
                      fallback: "Already approved?",
                    })}{" "}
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
                <div className="rounded-full bg-green-500/20 p-4 mb-6">
                  <CheckCircle2 className="h-12 w-12 text-green-500" />
                </div>
                <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground mb-2">
                  {t("successHeading", { fallback: "You're on the list!" })}
                </h2>
                <p className="text-muted-foreground text-balance max-w-sm mb-8">
                  {t("successDescription", {
                    fallback:
                      "Thanks for your interest. We'll send you an email as soon as your account is approved.",
                  })}
                </p>
                <Button
                  asChild
                  variant="outline"
                  className="h-11 px-8 rounded-lg"
                >
                  <Link href="/">
                    {t("backToHome", { fallback: "Back to Home" })}
                  </Link>
                </Button>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </m.div>
    </div>
  );
}
