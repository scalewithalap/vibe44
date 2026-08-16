/**
 * =============================================================================
 * 404 NOT FOUND PAGE
 * =============================================================================
 *
 * Premium "Glassmorphism 2.0" 404 error page.
 * Features immersive animated background, high-fidelity typography,
 * and staggered motion physics.
 *
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/not-found
 * =============================================================================
 */

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { FileQuestion, Home, ArrowLeft, LayoutDashboard } from "lucide-react";
import { m } from "motion/react";
import { Button } from "@/components/ui/button";
import { GlowCard } from "@/components/ui/glow-card";

/**
 * Premium Not Found component.
 */
export default function NotFound() {
  const t = useTranslations("NotFound");
  const tCommon = useTranslations("Common");
  const router = useRouter();

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-background px-4">
      {/* Animated Blob 1 (Top-Left) */}
      <m.div
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 90, 0],
          x: [0, 50, 0],
          y: [0, -50, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear",
        }}
        className="absolute -top-40 -left-40 size-[500px] rounded-full bg-primary/15 blur-[120px]"
      />

      {/* Animated Blob 2 (Bottom-Right) */}
      <m.div
        animate={{
          scale: [1, 1.1, 1],
          rotate: [0, -90, 0],
          x: [0, -30, 0],
          y: [0, 60, 0],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "linear",
        }}
        className="absolute -bottom-40 -right-40 size-[500px] rounded-full bg-cyan-500/15 blur-[120px]"
      />

      {/* Animated Blob 3 (Center-ish) */}
      <m.div
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.1, 0.2, 0.1],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[600px] rounded-full bg-violet-500/10 blur-[140px]"
      />

      <div className="relative z-10 w-full max-w-lg">
        <GlowCard
          color="cyan"
          className="text-center shadow-2xl backdrop-blur-3xl border-white/10 p-8 md:p-12"
        >
          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Massive Integrated 404 Display */}
            <div className="relative mb-2 flex flex-col items-center">
              <m.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
                className="relative"
              >
                <span className="font-heading text-8xl md:text-9xl font-black tracking-tighter text-transparent bg-clip-text bg-linear-to-br from-primary via-cyan-500 to-primary/20 drop-shadow-[0_10px_40px_rgba(var(--primary),0.2)]">
                  404
                </span>

                {/* Floating Icon Badge */}
                <m.div
                  animate={{ y: [0, -8, 0], rotate: [0, 5, -5, 0] }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute -top-6 -right-6 md:-right-8 size-14 md:size-16 flex items-center justify-center rounded-2xl bg-background/60 border border-white/10 backdrop-blur-md shadow-2xl text-primary"
                >
                  <FileQuestion className="size-7 md:size-8" />
                </m.div>
              </m.div>
            </div>

            {/* Typography */}
            <m.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-2"
            >
              {t("title")}
            </m.h1>

            <m.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mx-auto mb-6 max-w-sm text-base md:text-lg leading-relaxed text-muted-foreground font-body"
            >
              {t("description")}
            </m.p>

            {/* Actions */}
            <m.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col gap-4"
            >
              <Button
                asChild
                size="lg"
                className="group relative h-14 w-full overflow-hidden rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-lg transition-all hover:scale-[1.02] hover:shadow-primary/25 active:scale-[0.98]"
              >
                <Link href="/">
                  <Home className="size-5" />
                  {t("goHome")}
                </Link>
              </Button>

              <div className="grid grid-cols-2 gap-4">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => router.back()}
                  className="h-14 rounded-2xl border-border/50 bg-background/50 text-base font-semibold backdrop-blur-sm transition-all hover:bg-accent hover:text-accent-foreground"
                >
                  <ArrowLeft className="size-4" />
                  {t("goBack")}
                </Button>

                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-14 rounded-2xl border-border/50 bg-background/50 text-base font-semibold backdrop-blur-sm transition-all hover:bg-accent hover:text-accent-foreground"
                >
                  <Link href="/dashboard">
                    <LayoutDashboard className="size-4" />
                    {tCommon("dashboard")}
                  </Link>
                </Button>
              </div>
            </m.div>
          </m.div>
        </GlowCard>
      </div>
    </div>
  );
}
