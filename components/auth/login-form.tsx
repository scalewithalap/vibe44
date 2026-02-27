/**
 * =============================================================================
 * LOGIN FORM
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

/**
 * =============================================================================
 * LOGIN FORM - SPLIT SCREEN
 * =============================================================================
 *
 * A modern split-screen login form with:
 * - Left panel: Login form with OAuth, Magic Link, and Passkey options
 * - Right panel: Branding, headline, and testimonial
 * - MFA challenge screen when TOTP factor is enrolled
 *
 * @see "components/auth/social-buttons.tsx" for OAuth provider configuration.
 */

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Loader2,
  Eye,
  EyeOff,
  Sparkles,
  Fingerprint,
  MailIcon,
} from "lucide-react";
import { toast } from "sonner";
import { m } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { startAuthentication } from "@simplewebauthn/browser";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { SocialButtons } from "@/components/auth/social-buttons";
import { AuthBranding } from "@/components/auth/auth-branding";
import { MfaChallenge } from "@/components/auth/mfa-challenge";
import { useTranslations } from "next-intl";
import { config } from "@/lib/config";

// =============================================================================
// COMPONENT
// =============================================================================

/**
 * Login Form component.
 */
export function LoginForm() {
  const t = useTranslations("Auth");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isMagicLinkLoading, setIsMagicLinkLoading] = React.useState(false);
  const [isMagicLinkSent, setIsMagicLinkSent] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [isPasskeyLoading, setIsPasskeyLoading] = React.useState(false);

  // MFA challenge state
  const [showMfaChallenge, setShowMfaChallenge] = React.useState(false);
  const [mfaFactorId, setMfaFactorId] = React.useState<string | null>(null);

  const formSchema = z.object({
    email: z.email({
      message: t("validEmail"),
    }),
    password: z.string().min(8, {
      message: t("passwordLength"),
    }),
    remember: z.boolean().default(false).optional(),
  });

  type FormData = z.infer<typeof formSchema>;

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      remember: false,
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  // Auto-detect pending MFA on page load (e.g., after a page refresh during
  // the MFA challenge step). The middleware now allows AAL1 users with MFA
  // enrolled to stay on /login instead of redirecting to /dashboard.
  React.useEffect(() => {
    const checkPendingMfa = async () => {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      // No session = normal login page, nothing to do
      if (!session) return;

      const { data: aalData } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

      if (
        aalData &&
        aalData.nextLevel === "aal2" &&
        aalData.currentLevel !== aalData.nextLevel
      ) {
        const { data: factorsData } = await supabase.auth.mfa.listFactors();
        const verifiedTotp = factorsData?.totp?.find(
          (f) => f.status === "verified",
        );

        if (verifiedTotp) {
          setMfaFactorId(verifiedTotp.id);
          setShowMfaChallenge(true);
        }
      }
    };

    checkPendingMfa();
  }, []);

  async function onSubmit(values: FormData) {
    setIsLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      // Check MFA status using the SAME browser client that just signed in.
      // Previously this used a server action (getMfaStatus) which reads cookies
      // from the original request headers — those are stale and don't include
      // the session that was just established by signInWithPassword().
      try {
        const { data: aalData, error: aalError } =
          await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

        if (!aalError && aalData) {
          // If nextLevel is aal2 but currentLevel is aal1, MFA challenge is needed
          if (
            aalData.nextLevel === "aal2" &&
            aalData.currentLevel !== aalData.nextLevel
          ) {
            // Get the verified TOTP factor ID for the challenge screen
            const { data: factorsData } = await supabase.auth.mfa.listFactors();
            const verifiedTotp = factorsData?.totp?.find(
              (f) => f.status === "verified",
            );

            if (verifiedTotp) {
              setMfaFactorId(verifiedTotp.id);
              setShowMfaChallenge(true);
              return;
            }
          }
        }
      } catch {
        // MFA check failed — proceed with normal login.
        // MFA will be enforced on next request via middleware/RLS.
      }

      toast.success(t("welcomeBack"));
      // Hard navigation ensures middleware runs with fresh auth cookies.
      // router.push() does client-side nav which can cause stale cookie issues.
      window.location.href = "/dashboard";
    } catch {
      toast.error(t("error"));
    } finally {
      setIsLoading(false);
    }
  }

  async function handleMagicLinkLogin() {
    const email = form.getValues("email").trim();
    const result = z.email().safeParse(email);

    if (!result.success) {
      setIsMagicLinkSent(false);
      form.setError("email", {
        type: "manual",
        message: t("magicLinkError"),
      });
      return;
    }

    setIsMagicLinkLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: false,
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success(t("checkEmailMagic"));
      setIsMagicLinkSent(true);
    } catch {
      toast.error(t("error"));
    } finally {
      setIsMagicLinkLoading(false);
    }
  }

  async function handlePasskeyLogin() {
    setIsPasskeyLoading(true);
    try {
      // Phase 1: Get authentication options
      const optionsRes = await fetch("/api/auth/passkey/authenticate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phase: "options" }),
      });

      if (!optionsRes.ok) {
        const err = await optionsRes.json();
        throw new Error(err.error || t("passkeyOptionsFailed"));
      }

      const options = await optionsRes.json();

      // Phase 2: Start WebAuthn ceremony
      const credential = await startAuthentication({ optionsJSON: options });

      // Phase 3: Verify on server
      const verifyRes = await fetch("/api/auth/passkey/authenticate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phase: "verify", response: credential }),
      });

      if (!verifyRes.ok) {
        const err = await verifyRes.json();
        throw new Error(err.error || t("passkeyVerifyFailed"));
      }

      const { tokenHash, email, type } = await verifyRes.json();

      // Phase 4: Exchange token for Supabase session
      const supabase = createClient();
      const { error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type,
      });

      if (error) {
        // Fallback: try with email + recovery type
        const { error: retryError } = await supabase.auth.verifyOtp({
          email,
          token: tokenHash,
          type: "recovery",
        });
        if (retryError) {
          throw new Error(retryError.message);
        }
      }

      toast.success(t("welcomeBack"));
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t("passkeyFailed");
      if (
        !message.includes("cancelled") &&
        !message.includes("canceled") &&
        !message.includes("abort")
      ) {
        toast.error(message);
      }
    } finally {
      setIsPasskeyLoading(false);
    }
  }

  // ─── MFA Challenge Screen ──────────────────────────────────────────────
  if (showMfaChallenge && mfaFactorId) {
    return (
      <div className="flex min-h-screen w-full">
        <m.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="flex w-full lg:w-1/2 flex-col items-center justify-center bg-primary/10 px-6 py-12 sm:px-12 lg:px-16 xl:px-24"
        >
          <div className="w-full max-w-md mx-auto">
            <MfaChallenge
              factorId={mfaFactorId}
              onVerified={() => {
                toast.success(t("welcomeBack"));
                router.push("/dashboard");
                router.refresh();
              }}
              onCancel={() => {
                setShowMfaChallenge(false);
                setMfaFactorId(null);
                // Sign out to clear the aal1 session
                const supabase = createClient();
                supabase.auth.signOut();
              }}
            />
          </div>
        </m.div>
        <AuthBranding
          title={t("shipNextSaaS")}
          highlight={t("minutesWithAI")}
          description={t("joinHighGrowth")}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full">
      {/* Left Panel - Form */}
      <m.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="relative flex w-full lg:w-1/2 flex-col justify-center bg-background px-6 py-12 sm:px-12 lg:px-16 xl:px-24 overflow-hidden"
      >
        {/* Ambient Gradient Orb */}
        <div className="absolute -top-[5%] -left-[10%] h-[600px] w-[600px] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-lg mx-auto">
          {/* Header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
                {t("welcomeBack", { company: config.app.shortName })}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {t("enterCredentials")}
              </p>
            </div>
          </div>

          {/* Social Auth */}
          <SocialButtons
            isLoading={isLoading || isMagicLinkLoading || isPasskeyLoading}
            action="login"
          />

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
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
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
                        className="h-12 bg-background border-input rounded-lg"
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          setIsMagicLinkSent(false);
                          form.clearErrors("email");
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                    {isMagicLinkSent && (
                      <m.p
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-[0.8rem] font-medium text-green-600 dark:text-green-400 mt-2"
                      >
                        {t("checkEmailMagic")}
                      </m.p>
                    )}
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
                          label={t("passwordLabel")}
                          className="h-12 bg-background border-input rounded-lg pr-10"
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
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex items-center justify-between">
                <FormField
                  control={form.control}
                  name="remember"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          className={cn(
                            "data-[state=checked]:bg-primary data-[state=checked]:border-primary border-muted-foreground",
                            field.value
                              ? "bg-primary border-primary"
                              : "bg-transparent",
                          )}
                        />
                      </FormControl>
                      <FormLabel className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        {t("rememberMe")}
                      </FormLabel>
                    </FormItem>
                  )}
                />
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-primary hover:underline hover:text-primary/80"
                >
                  {t("forgotPassword")}
                </Link>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-base font-bold rounded-lg bg-primary text-primary-foreground hover:bg-white hover:text-primary transition-all duration-300 shadow-lg hover:shadow-primary/20"
                disabled={isLoading || isMagicLinkLoading || isPasskeyLoading}
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <MailIcon className="mr-1 h-5 w-5" />
                )}
                {t("signInEmail")}
              </Button>

              {/* Magic Link */}
              <Button
                type="button"
                variant="outline"
                className="w-full h-12 border-input text-primary-foreground bg-muted-foreground hover:bg-primary-foreground text-[17px] hover:text-muted-foreground rounded-lg font-semibold transition-all duration-300"
                disabled={isLoading || isMagicLinkLoading || isPasskeyLoading}
                onClick={handleMagicLinkLogin}
              >
                {isMagicLinkLoading ? (
                  <Loader2 className="mr-1 h-5 w-5 animate-spin" />
                ) : (
                  <Sparkles className="mr-1 h-5 w-5" />
                )}
                {t("signInMagic")}
              </Button>

              {/* Passkey */}
              <Button
                type="button"
                className="w-full h-12 text-base font-bold rounded-lg hover:bg-primary hover:text-primary-foreground bg-white text-primary transition-all duration-300 shadow-lg hover:shadow-primary/20"
                disabled={isLoading || isMagicLinkLoading || isPasskeyLoading}
                onClick={handlePasskeyLogin}
              >
                {isPasskeyLoading ? (
                  <Loader2 className="mr-1 h-5 w-5 animate-spin" />
                ) : (
                  <Fingerprint className="mr-1 h-5 w-5" />
                )}
                {t("signInPasskey")}
              </Button>
            </form>
          </Form>

          <div className="mt-8 text-center text-sm">
            <span className="text-muted-foreground">{t("noAccount")} </span>
            <Link
              href="/signup"
              className="font-medium text-primary hover:underline underline-offset-4"
            >
              {t("signupButton")}
            </Link>
          </div>
        </div>
      </m.div>

      {/* Right Panel - Branding */}
      <AuthBranding
        title={t("shipNextSaaS")}
        highlight={t("minutesWithAI")}
        description={t("joinHighGrowth")}
      />
    </div>
  );
}
