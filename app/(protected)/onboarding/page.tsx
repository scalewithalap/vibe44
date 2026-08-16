/* eslint-disable react-hooks/exhaustive-deps */
/**
 * =============================================================================
 * ONBOARDING
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CheckCircle2, CornerDownLeft } from "lucide-react";
import { AvatarUpload } from "@/components/dashboard/settings/avatar-upload";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { m, AnimatePresence, type Variants } from "motion/react";
import Image from "next/image";
import confetti from "canvas-confetti";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { useTranslations } from "next-intl";
import { config } from "@/lib/config";
import { useCSRF } from "@/components/providers/csrf-provider";
import { skipOnboarding } from "@/app/actions/onboarding";
import {
  GOALS,
  ROLES,
  EXPERIENCE_LEVELS,
  USAGE_TYPES,
} from "@/lib/constants/onboarding";

/** Narrow type for dynamic translation keys (template literals not inferrable at compile time). */
type DynamicT = (key: string) => string;

/**
 * =============================================================================
 * ENHANCED ONBOARDING PAGE (5 STEPS)
 * =============================================================================
 *
 * A rich, personalized onboarding flow inspired by Slack/Canva/Duolingo.
 *
 * STEPS:
 * 1. Profile (Avatar, Name, Tagline)
 * 2. Role & Experience (Role, Experience Level)
 * 3. Goals (Multi-select)
 * 4. Product Usage (Use Case)
 * 5. Completion (Celebration)
 */

export default function OnboardingPage() {
  const t = useTranslations("Onboarding");
  const tCommon = useTranslations("Common");
  const { csrfFetch } = useCSRF();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Form State
  const [fullName, setFullName] = useState("");
  const [tagline, setTagline] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [role, setRole] = useState("developer");
  const [experienceLevel, setExperienceLevel] = useState("intermediate");
  const [goals, setGoals] = useState<string[]>([]);
  const [productUsage, setProductUsage] = useState("personal");
  const [skipping, setSkipping] = useState(false);

  /** Skip onboarding entirely — logs `onboarding_skipped` activity */
  const handleSkip = useCallback(async () => {
    setSkipping(true);
    try {
      const result = await skipOnboarding("Skipped from step 1");
      if (result.success) {
        window.location.assign("/dashboard");
      } else {
        toast.error(tCommon("error"));
        setSkipping(false);
      }
    } catch {
      toast.error(tCommon("error"));
      setSkipping(false);
    }
  }, [tCommon]);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await csrfFetch("/api/user/onboarding");
        if (res.ok) {
          const data = await res.json();
          if (data.completed) {
            // Use hard navigation to force server layout re-render with sidebar
            window.location.assign("/dashboard");
          } else {
            setStep(data.currentStep || 1);
            const profileRes = await csrfFetch("/api/user/profile");
            if (profileRes.ok) {
              const profile = await profileRes.json();
              setFullName(profile.fullName || "Full Name");
              setAvatarUrl(profile.avatarUrl || null);
            }
          }
        }
      } catch {
        // Ignore error
      } finally {
        setInitialLoading(false);
      }
    };
    checkStatus();
  }, []);

  const updateStep = useCallback(
    async (newStep: number, completed = false) => {
      setLoading(true);
      try {
        // Save profile data on completion or when moving past step 4
        if (completed || step === 4) {
          const profileRes = await csrfFetch("/api/user/profile", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fullName,
              avatarUrl,
              tagline: tagline || null,
              experienceLevel,
              goals: goals.length > 0 ? goals : null,
              productUsage,
            }),
          });
          if (!profileRes.ok) throw new Error("Profile update failed");
        } else if (step === 1) {
          // Save basic profile on step 1
          const profileRes = await csrfFetch("/api/user/profile", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fullName,
              avatarUrl,
              tagline: tagline || null,
            }),
          });
          if (!profileRes.ok) {
            const errBody = await profileRes.json().catch(() => ({}));
            console.error(
              "[Onboarding Step 1] Profile PATCH failed:",
              profileRes.status,
              errBody,
            );
            throw new Error("Profile update failed");
          }
        }

        // Update step progress
        const onboardingRes = await csrfFetch("/api/user/onboarding", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ step: newStep, completed }),
        });
        if (!onboardingRes.ok) throw new Error("Onboarding update failed");

        if (completed) {
          // Trigger celebration!
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
          });

          setTimeout(() => {
            toast.success(
              t("completion.title", { name: fullName.split(" ")[0] }),
            );
            // Use hard navigation to force server layout re-render with sidebar
            window.location.assign("/dashboard");
          }, 1500);
        } else {
          setStep(newStep);
        }
      } catch {
        toast.error(tCommon("error"));
      } finally {
        if (!completed) setLoading(false);
      }
    },
    [
      step,
      fullName,
      avatarUrl,
      tagline,
      experienceLevel,
      goals,
      productUsage,
      csrfFetch,
      t,
      tCommon,
    ],
  );

  const toggleGoal = (goalId: string) => {
    setGoals((prev) =>
      prev.includes(goalId)
        ? prev.filter((g) => g !== goalId)
        : [...prev, goalId],
    );
  };

  // Handle "Enter" key to advance steps seamlessly
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if modifier keys are pressed
      if (e.key !== "Enter" || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey)
        return;

      // Ignore if loading, initially loading, or already completed
      if (loading || initialLoading || step > 5) return;

      if (step === 1 && fullName.trim()) {
        updateStep(2);
      } else if (step === 2) {
        updateStep(3);
      } else if (step === 3 && goals.length > 0) {
        updateStep(4);
      } else if (step === 4) {
        updateStep(5);
      } else if (step === 5) {
        updateStep(5, true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [step, fullName, goals, loading, initialLoading, updateStep]);

  const stepVariants: Variants = {
    hidden: { opacity: 0, x: 20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.4, ease: "easeOut" },
    },
    exit: { opacity: 0, x: -20, transition: { duration: 0.2 } },
  };

  if (initialLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background text-foreground">
        <span className="animate-spin text-3xl">⏳</span>
      </div>
    );
  }

  // Calculate progress percentage
  const progress = ((step - 1) / 4) * 100;

  return (
    <div className="flex min-h-screen w-full flex-col bg-background font-body text-foreground">
      {/* 1. Top Header */}
      <header className="flex w-full items-center justify-center mt-6 md:mt-10">
        <Image
          src="/logo.png"
          alt={t("welcome.logoAlt", { app_name: config.app.name })}
          width={200}
          height={200}
          className="w-32 object-contain dark:hidden"
          loading="eager"
          style={{ width: "auto", height: "auto" }}
        />
        <Image
          src="/logo-light.png"
          alt={t("welcome.logoAlt", { app_name: config.app.name })}
          width={200}
          height={200}
          className="w-32 object-contain hidden dark:block"
          loading="eager"
          style={{ width: "auto", height: "auto" }}
        />
      </header>

      {/* 2. Main Content */}
      <main className="flex flex-1 flex-col items-center py-4 px-4">
        {/* Progress Bar & Stepper */}
        <div className="w-full max-w-md mb-4 md:mb-8 space-y-4">
          <div className="flex justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span>
              {t("navigation.next")} {Math.min(step, 5)} / 5
            </span>
            <span>
              {Math.round(progress)}% {t("steps.completion")}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Content Container */}
        <div className="w-full max-w-lg">
          <AnimatePresence mode="wait">
            {/* STEP 1: WELCOME & PROFILE */}
            {step === 1 && (
              <m.form
                key="step-1"
                variants={stepVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="space-y-6"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (fullName.trim() && !loading) updateStep(2);
                }}
              >
                <div className="text-center space-y-2">
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {t("welcome.title")}
                  </h1>
                  <p className="text-muted-foreground text-lg">
                    {t("welcome.subtitle", { app_name: config.app.shortName })}
                  </p>
                </div>

                <div className="bg-white dark:bg-white/5 p-4 md:p-6 rounded-xl border border-gray-100 dark:border-white/10 shadow-sm space-y-6">
                  <div className="flex justify-center">
                    <AvatarUpload
                      url={avatarUrl}
                      fallback={
                        fullName
                          ? fullName
                              .split(" ")
                              .filter(Boolean)
                              .map((w) => w[0])
                              .slice(0, 2)
                              .join("")
                              .toUpperCase()
                          : undefined
                      }
                      onUpdate={setAvatarUrl}
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-4">
                      <FloatingLabelInput
                        id="name"
                        label={t("profile.nameLabel")}
                        placeholder={t("profile.namePlaceholder")}
                        value={fullName}
                        required
                        onChange={(e) => setFullName(e.target.value)}
                        className="h-12 bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 focus:bg-white dark:focus:bg-white/10 transition-all"
                      />

                      <FloatingLabelInput
                        id="tagline"
                        label={t("profile.taglineLabel")}
                        placeholder={t("profile.taglinePlaceholder")}
                        value={tagline}
                        onChange={(e) => setTagline(e.target.value)}
                        className="h-12 bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 focus:bg-white dark:focus:bg-white/10 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <Button
                  size="lg"
                  className="w-full h-12 md:h-14 font-semibold rounded-xl text-lg bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
                  disabled={!fullName.trim() || loading || skipping}
                  type="submit"
                >
                  {loading ? (
                    <span className="animate-spin flex items-center justify-center">
                      ⏳
                    </span>
                  ) : (
                    <>
                      {t("navigation.next")}
                      <CornerDownLeft strokeWidth={3} className="w-4 h-4" />
                    </>
                  )}
                </Button>

                <Button
                  variant="ghost"
                  size="lg"
                  className="w-full h-10 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  disabled={loading || skipping}
                  type="button"
                  onClick={handleSkip}
                >
                  {skipping ? (
                    <span className="animate-spin flex items-center justify-center">
                      ⏳
                    </span>
                  ) : (
                    t("navigation.skip")
                  )}
                </Button>
              </m.form>
            )}

            {/* STEP 2: ROLE & EXPERIENCE */}
            {step === 2 && (
              <m.form
                key="step-2"
                variants={stepVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="space-y-6"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!loading) updateStep(3);
                }}
              >
                <div className="text-center space-y-2">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white">
                    {t("role.title")}
                  </h1>
                  <p className="text-muted-foreground text-lg">
                    {t("role.subtitle")}
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="space-y-3">
                    <Label className="font-semibold text-slate-700 dark:text-slate-300">
                      {t("role.whichBestDescribes")}
                    </Label>
                    <RadioGroup
                      value={role}
                      onValueChange={setRole}
                      className="grid grid-cols-2 gap-2 md:gap-3"
                    >
                      {ROLES.map((r) => (
                        <Label
                          key={r.id}
                          className={cn(
                            "flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all hover:bg-gray-50 dark:hover:bg-white/10",
                            role === r.id
                              ? "border-primary bg-primary/5 text-primary"
                              : "border-gray-100 dark:border-white/10 bg-white dark:bg-white/5 text-slate-600 dark:text-slate-300",
                          )}
                        >
                          <RadioGroupItem value={r.id} className="sr-only" />
                          <r.icon className="h-6 w-6 opacity-80" />
                          <span className="font-semibold text-sm">
                            {(t as DynamicT)(`role.roles.${r.id}`)}
                          </span>
                        </Label>
                      ))}
                    </RadioGroup>
                  </div>

                  <div className="space-y-3">
                    <Label className="font-semibold text-slate-700 dark:text-slate-300">
                      {t("role.experienceLevel")}
                    </Label>
                    <RadioGroup
                      value={experienceLevel}
                      onValueChange={setExperienceLevel}
                      className="grid grid-cols-3 gap-2 md:gap-3"
                    >
                      {EXPERIENCE_LEVELS.map((level) => (
                        <Label
                          key={level.id}
                          className={cn(
                            "flex flex-col items-center justify-center px-4 py-3 rounded-xl border-2 cursor-pointer transition-all hover:bg-gray-50 dark:hover:bg-white/10",
                            experienceLevel === level.id
                              ? "border-primary bg-primary/5"
                              : "border-gray-100 dark:border-white/10 bg-white dark:bg-white/5",
                          )}
                        >
                          <RadioGroupItem
                            value={level.id}
                            className="sr-only"
                          />
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {(t as DynamicT)(`role.levels.${level.id}`)}
                          </span>
                        </Label>
                      ))}
                    </RadioGroup>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    className="w-1/3 h-12 md:h-14 text-md rounded-xl"
                    onClick={() => setStep(1)}
                    disabled={loading}
                    type="button"
                  >
                    {tCommon("actions.back")}
                  </Button>
                  <Button
                    className="w-2/3 h-12 md:h-14 text-lg font-semibold shadow-lg shadow-primary/20 rounded-xl"
                    disabled={loading}
                    type="submit"
                  >
                    {loading ? (
                      <span className="animate-spin flex items-center justify-center">
                        ⏳
                      </span>
                    ) : (
                      <>
                        {t("navigation.continue")}
                        <CornerDownLeft strokeWidth={3} className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </div>
              </m.form>
            )}

            {/* STEP 3: GOALS (Multi-select) */}
            {step === 3 && (
              <m.form
                key="step-3"
                variants={stepVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="space-y-6"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!loading && goals.length > 0) updateStep(4);
                }}
              >
                <div className="text-center space-y-2">
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {t("goals.title")}
                  </h1>
                  <p className="text-muted-foreground text-lg">
                    {t("goals.subtitle")}
                  </p>
                </div>

                <div className="grid gap-3">
                  {GOALS.map((goal) => (
                    <Label
                      key={goal.id}
                      className={cn(
                        "flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all hover:bg-gray-50 dark:hover:bg-white/10",
                        goals.includes(goal.id)
                          ? "border-primary bg-primary/5"
                          : "border-gray-100 dark:border-white/10 bg-white dark:bg-white/5",
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={cn(
                            "p-2 rounded-full",
                            goals.includes(goal.id)
                              ? "bg-primary/20 text-primary"
                              : "bg-gray-100 dark:bg-white/10 text-slate-500 dark:text-slate-400",
                          )}
                        >
                          <goal.icon className="h-5 w-5" />
                        </div>
                        <span className="font-semibold text-slate-800 dark:text-slate-100 text-lg">
                          {(t as DynamicT)(`goals.items.${goal.id}`)}
                        </span>
                      </div>
                      <Checkbox
                        checked={goals.includes(goal.id)}
                        onCheckedChange={() => toggleGoal(goal.id)}
                        className="border-2 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                    </Label>
                  ))}
                </div>

                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    className="w-1/3 h-12 md:h-14 text-md rounded-xl"
                    onClick={() => setStep(2)}
                    disabled={loading}
                    type="button"
                  >
                    {tCommon("actions.back")}
                  </Button>
                  <Button
                    className="w-2/3 h-12 md:h-14 text-lg shadow-lg shadow-primary/20 font-semibold rounded-xl"
                    disabled={loading || goals.length === 0}
                    type="submit"
                  >
                    {loading ? (
                      <span className="animate-spin flex items-center justify-center">
                        ⏳
                      </span>
                    ) : (
                      <>
                        {t("navigation.continue")}
                        <CornerDownLeft strokeWidth={3} className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </div>
              </m.form>
            )}

            {/* STEP 4: PRODUCT USAGE */}
            {step === 4 && (
              <m.form
                key="step-4"
                variants={stepVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="space-y-6"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!loading) updateStep(5);
                }}
              >
                <div className="text-center space-y-2">
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {t("usage.title", { app_name: config.app.shortName })}
                  </h1>
                  <p className="text-muted-foreground text-lg">
                    {t("usage.subtitle")}
                  </p>
                </div>

                <RadioGroup
                  value={productUsage}
                  onValueChange={setProductUsage}
                  className="grid gap-3"
                >
                  {USAGE_TYPES.map((type) => (
                    <Label
                      key={type.id}
                      className={cn(
                        "flex items-start gap-3 px-4 py-2.5 rounded-xl border-2 cursor-pointer transition-all hover:shadow-md hover:border-gray-300 dark:hover:border-white/20",
                        productUsage === type.id
                          ? "border-primary/50 bg-primary/5 ring-1 ring-primary/20"
                          : "border-gray-100 dark:border-white/10 bg-white dark:bg-white/5",
                      )}
                    >
                      <RadioGroupItem value={type.id} className="mt-1.25" />
                      <div className="space-y-0.5">
                        <span className="block font-bold text-slate-900 dark:text-white text-base">
                          {(t as DynamicT)(`usage.types.${type.id}.label`)}
                        </span>
                        <span className="block text-slate-500 dark:text-slate-400 leading-relaxed">
                          {(t as DynamicT)(`usage.types.${type.id}.desc`)}
                        </span>
                      </div>
                    </Label>
                  ))}
                </RadioGroup>

                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    className="w-1/3 h-12 md:h-14 text-md rounded-xl"
                    onClick={() => setStep(3)}
                    disabled={loading}
                    type="button"
                  >
                    {tCommon("actions.back")}
                  </Button>
                  <Button
                    className="w-2/3 h-12 md:h-14 text-lg shadow-lg shadow-primary/20 font-semibold rounded-xl"
                    disabled={loading}
                    type="submit"
                  >
                    {loading ? (
                      <span className="animate-spin flex items-center justify-center">
                        ⏳
                      </span>
                    ) : (
                      <>
                        {t("navigation.complete")}
                        <CornerDownLeft strokeWidth={3} className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </div>
              </m.form>
            )}

            {/* STEP 5: FINAL CELEBRATION */}
            {step === 5 && (
              <m.form
                key="step-5"
                variants={stepVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="space-y-8 text-center pt-8"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!loading) updateStep(5, true);
                }}
              >
                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-100 dark:bg-green-950/30 mb-6 animate-pulse">
                  <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400" />
                </div>

                <div className="space-y-4">
                  <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {t("completion.title", { name: fullName.split(" ")[0] })}
                  </h1>
                  <p className="text-muted-foreground text-lg md:text-xl max-w-md mx-auto">
                    {t("completion.subtitle")}
                  </p>
                </div>

                <Button
                  size="lg"
                  className="w-full h-12 md:h-14 text-lg shadow-lg shadow-primary/20 font-semibold rounded-xl"
                  disabled={loading}
                  type="submit"
                >
                  {loading ? (
                    <span className="ml-0.5 animate-spin flex items-center justify-center">
                      ⏳
                    </span>
                  ) : (
                    <>
                      {tCommon("goToDashboard")}
                      <CornerDownLeft strokeWidth={3} className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </m.form>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
