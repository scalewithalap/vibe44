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
  Eye,
  EyeOff,
  Sparkles,
  Fingerprint,
  MailIcon,
  AlertCircle,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { m } from "motion/react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isI18nEnabled, isWaitlistEnabled } from "@/lib/config/app";
import { startAuthentication } from "@simplewebauthn/browser";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import OAuthButtons from "@/components/auth/common/oauth-buttons";
import { AuthBranding } from "@/components/auth/common/auth-pages-branding";
import { MfaChallenge } from "@/components/auth/forms/mfa-challenge-form";
import { useTranslations } from "next-intl";
import { ThemeToggle } from "@/components/global/theme-toggle";
import { LocaleSwitcher } from "@/components/global/locale-switcher";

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
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isMagicLinkLoading, setIsMagicLinkLoading] = React.useState(false);
  const [isMagicLinkSent, setIsMagicLinkSent] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [isPasskeyLoading, setIsPasskeyLoading] = React.useState(false);

  // Callback error state (e.g., expired magic link, denied OAuth)
  const [callbackError, setCallbackError] = React.useState<string | null>(null);

  // MFA challenge state
  const [showMfaChallenge, setShowMfaChallenge] = React.useState(false);
  const [mfaFactorId, setMfaFactorId] = React.useState<string | null>(null);

  // Hard redirect state to satisfy React Compiler purity rules
  const [pendingRedirect, setPendingRedirect] = React.useState<string | null>(
    null,
  );

  const formSchema = z.object({
    email: z.email({
      message: t("validEmail"),
    }),
    password: z.string().min(8, {
      message: t("passwordLength"),
    }),
  });

  type FormData = z.infer<typeof formSchema>;

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  // ─── Read callback error from URL on mount ────────────────────────────
  React.useEffect(() => {
    const errorParam = searchParams.get("error");
    if (errorParam) {
      // MFA lockout: show toast instead of banner (arrives after hard redirect)
      // Delay slightly so the Toaster provider is fully mounted after navigation
      if (errorParam === "mfa_locked") {
        setTimeout(() => toast.error(t("mfaLocked"), { duration: 5000 }), 100);
      } else {
        setCallbackError(errorParam);
      }
      // Clean the URL so the error doesn't persist on manual refresh
      window.history.replaceState({}, "", "/login");
    }
  }, [searchParams, t]);

  // Auto-detect pending MFA on page load (e.g., after a page refresh during
  // the MFA challenge step). The middleware now allows AAL1 users with MFA
  // enrolled to stay on /login instead of redirecting to /dashboard.
  React.useEffect(() => {
    const checkPendingMfa = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // No user = normal login page, nothing to do
      if (!user) return;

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

  // Handle hard redirects in an effect to satisfy React Compiler's immutability rules.
  // Full page refreshes are necessary for auth cookie synchronization.
  React.useEffect(() => {
    if (pendingRedirect) {
      window.location.href = pendingRedirect;
    }
  }, [pendingRedirect]);

  async function onSubmit(values: FormData) {
    setIsLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      // ─── WAITLIST GATING ────────────────────────────────────────────
      if (isWaitlistEnabled()) {
        const { checkWaitlistApproval } =
          await import("@/app/actions/waitlist");
        const { approved } = await checkWaitlistApproval(values.email);

        if (!approved) {
          await supabase.auth.signOut();
          toast.error(t("callbackErrors.waitlist_not_approved"), {
            duration: 5000,
          });
          setIsLoading(false);
          // Wait 5 seconds so the user can read the toast, then redirect
          setTimeout(() => {
            setPendingRedirect("/signup");
          }, 5000);
          return;
        }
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

      const userName =
        data.user?.user_metadata?.full_name || data.user?.email || "";
      toast.success(t("welcomeBackUser", { name: userName }));
      // Hard navigation ensures middleware runs with fresh auth cookies.
      // router.push() does client-side nav which can cause stale cookie issues.
      setPendingRedirect("/dashboard");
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
      // ─── WAITLIST GATING ──────────────────────────────────────────
      // Block magic link send for unapproved users and auto-add to waitlist
      if (isWaitlistEnabled()) {
        const { checkWaitlistApproval } =
          await import("@/app/actions/waitlist");
        const { approved } = await checkWaitlistApproval(email);

        if (!approved) {
          toast.error(t("callbackErrors.waitlist_not_approved"), {
            duration: 5000,
          });
          setIsMagicLinkLoading(false);
          // Wait 5 seconds so the user can read the toast, then redirect
          setTimeout(() => {
            setPendingRedirect("/signup");
          }, 5000);
          return;
        }
      }

      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: isWaitlistEnabled(),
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

      // ── MFA check (same pattern as password login) ──────────────────
      try {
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
            return;
          }
        }
      } catch {
        // MFA check failed — middleware will enforce
      }

      // ─── WAITLIST GATING ────────────────────────────────────────────
      if (isWaitlistEnabled()) {
        const { checkWaitlistApproval } =
          await import("@/app/actions/waitlist");
        const { approved } = await checkWaitlistApproval(email);

        if (!approved) {
          await supabase.auth.signOut();
          toast.error(t("callbackErrors.waitlist_not_approved"), {
            duration: 5000,
          });
          setIsPasskeyLoading(false);
          // Wait 5 seconds so the user can read the toast, then redirect
          setTimeout(() => {
            setPendingRedirect("/signup");
          }, 5000);
          return;
        }
      }

      const { data: userData } = await supabase.auth.getUser();
      const userName =
        userData.user?.user_metadata?.full_name || userData.user?.email || "";
      toast.success(t("welcomeBackUser", { name: userName }));
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t("passkeyFailed");
      const lowerMessage = message.toLowerCase();
      if (
        !lowerMessage.includes("cancelled") &&
        !lowerMessage.includes("canceled") &&
        !lowerMessage.includes("abort")
      ) {
        toast.error(t("passkeyFailed"));
      }
    } finally {
      setIsPasskeyLoading(false);
    }
  }

  // ─── MFA Challenge Screen ──────────────────────────────────────────────
  if (showMfaChallenge && mfaFactorId) {
    return (
      <div className="flex min-h-screen w-full relative items-center justify-center lg:items-stretch lg:justify-normal overflow-hidden">
        {/* Mobile Ambient Background */}
        <div className="absolute inset-0 lg:hidden pointer-events-none">
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
          <div className="absolute top-[10%] left-[10%] h-[300px] w-[300px] rounded-full bg-primary/20 blur-[100px]" />
        </div>
        <m.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="relative flex w-[calc(100%-2rem)] sm:w-[calc(100%-4rem)] max-w-lg lg:max-w-none lg:w-1/2 flex-col items-center justify-center bg-white/50 dark:bg-white/5 lg:bg-primary/10 lg:dark:bg-primary/10 backdrop-blur-2xl lg:backdrop-blur-none px-6 py-10 sm:px-10 sm:py-14 lg:px-16 xl:px-24 rounded-3xl lg:rounded-none border border-white/20 dark:border-white/10 lg:border-none shadow-2xl lg:shadow-none my-8 lg:my-0 z-10"
        >
          {/* Absolute Toggles */}
          <div className="absolute top-4 right-4 flex items-center z-50 gap-2">
            <ThemeToggle />
            {isI18nEnabled() && <LocaleSwitcher />}
          </div>
          <div className="w-full max-w-md mx-auto">
            <MfaChallenge
              factorId={mfaFactorId}
              onVerified={async () => {
                const supabase = createClient();
                const { data: userData } = await supabase.auth.getUser();
                const userName =
                  userData.user?.user_metadata?.full_name ||
                  userData.user?.email ||
                  "";
                toast.success(t("welcomeBackUser", { name: userName }));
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
    <div className="flex min-h-screen w-full relative items-center justify-center lg:items-stretch lg:justify-normal overflow-hidden">
      {/* Mobile Ambient Background */}
      <div className="absolute inset-0 lg:hidden pointer-events-none">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="absolute top-[10%] right-[10%] h-[300px] w-[300px] rounded-full bg-primary/20 blur-[100px]" />
        <div className="absolute bottom-[10%] left-[10%] h-[300px] w-[300px] rounded-full bg-primary/20 blur-[100px]" />
      </div>
      {/* Left Panel - Form */}
      <m.div
        initial={{ opacity: 0, x: -20 }}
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

        <div className="relative z-10 w-full max-w-lg mx-auto">
          {/* Callback Error Banner */}
          {callbackError && (
            <m.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="mb-6 flex items-center rounded-lg border-2 border-red-500/30 bg-red-500/5 px-4 py-2 text-sm dark:text-red-500 text-red-600 font-semibold"
            >
              <AlertCircle className="mr-2 h-4 w-4 shrink-0" />
              <p className="flex-1">
                {(() => {
                  const knownCodes = [
                    "otp_expired",
                    "access_denied",
                    "auth_code_error",
                    "email_not_verified",
                    "waitlist_not_approved",
                  ] as const;
                  type KnownCode = (typeof knownCodes)[number];
                  const isKnown = knownCodes.includes(
                    callbackError as KnownCode,
                  );
                  // If waitlist is off, suppress the waitlist-specific message
                  const key: KnownCode =
                    isKnown &&
                    !(
                      callbackError === "waitlist_not_approved" &&
                      !isWaitlistEnabled()
                    )
                      ? (callbackError as KnownCode)
                      : "auth_code_error";
                  return t(`callbackErrors.${key}` as Parameters<typeof t>[0]);
                })()}
              </p>
              <button
                type="button"
                onClick={() => setCallbackError(null)}
                className="ml-2 shrink-0 rounded-md p-0.5 hover:bg-destructive/10 transition-colors"
                aria-label="Dismiss"
              >
                <X className="h-4 w-4" />
              </button>
            </m.div>
          )}

          {/* Header */}
          <div className="flex flex-col items-center justify-center text-center lg:items-start lg:text-left mb-8 w-full">
            <div className="flex justify-center mb-6 lg:hidden">
              <Image
                src="/logo.png"
                alt="Logo"
                width={170}
                height={32}
                priority
                loading="eager"
                className="dark:hidden object-contain"
                style={{ width: "auto", height: "auto" }}
              />
              <Image
                src="/logo-light.png"
                alt="Logo"
                width={170}
                height={32}
                priority
                loading="eager"
                className="hidden dark:block object-contain"
                style={{ width: "auto", height: "auto" }}
              />
            </div>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
              {t("welcomeBack")}
            </h1>
            <p className="mt-2 text-md text-muted-foreground">
              {t("enterCredentials")}
            </p>
          </div>

          {/* Social Auth */}
          <OAuthButtons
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
                        onKeyDown={(e) => {
                          if (
                            e.key === "Enter" &&
                            !form.getValues("password")
                          ) {
                            e.preventDefault();
                            handleMagicLinkLogin();
                          }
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

              <div className="flex justify-end -mt-2.5">
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-primary hover:underline hover:text-primary/80"
                >
                  {t("forgotPassword")}
                </Link>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold rounded-lg bg-primary text-primary-foreground hover:text-primary hover:bg-primary/5 transition-all duration-300 shadow-lg hover:border hover:border-primary hover:shadow-primary/20 tracking-tight"
                disabled={isLoading || isMagicLinkLoading || isPasskeyLoading}
              >
                {!isLoading && <MailIcon className="mr-1 h-5 w-5" />}
                {t("signInEmail")}
                {isLoading && <span className="ml-0.5 animate-spin">⏳</span>}
              </Button>

              {/* Magic Link */}
              <Button
                type="button"
                variant="outline"
                className="w-full h-12 text-base font-semibold rounded-lg hover:bg-primary hover:text-primary-foreground text-primary bg-primary/5 transition-all duration-300 shadow-lg border border-primary hover:shadow-primary/20 tracking-tight"
                disabled={isLoading || isMagicLinkLoading || isPasskeyLoading}
                onClick={handleMagicLinkLogin}
              >
                {!isMagicLinkLoading && <Sparkles className="mr-1 h-5 w-5" />}
                {t("signInMagic")}
                {isMagicLinkLoading && (
                  <span className="ml-0.5 animate-spin">⏳</span>
                )}
              </Button>

              {/* Passkey */}
              <Button
                type="button"
                variant="secondary"
                className="w-full h-12 text-base font-semibold rounded-lg bg-primary text-primary-foreground hover:text-primary hover:bg-primary/5 transition-all duration-300 shadow-lg hover:border hover:border-primary hover:shadow-primary/20 tracking-tight"
                disabled={isLoading || isMagicLinkLoading || isPasskeyLoading}
                onClick={handlePasskeyLogin}
              >
                {!isPasskeyLoading && <Fingerprint className="mr-1 h-5 w-5" />}
                {t("signInPasskey")}
                {isPasskeyLoading && (
                  <span className="ml-0.5 animate-spin">⏳</span>
                )}
              </Button>
            </form>
          </Form>

          <div className="mt-8 text-center text-sm">
            <span className="text-muted-foreground">
              {isWaitlistEnabled()
                ? t("notOnWaitlist")
                : t("noAccount")}{" "}
            </span>
            <Link
              href="/signup"
              className="font-medium text-primary hover:underline underline-offset-4"
            >
              {isWaitlistEnabled() ? t("applyNow") : t("signupButton")}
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
