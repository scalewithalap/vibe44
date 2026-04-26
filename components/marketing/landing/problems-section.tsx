/**
 * =============================================================================
 * PROBLEM
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { m } from "motion/react";
import {
  Bot,
  Database,
  CreditCard,
  ShieldAlert,
  Scale,
  Layers,
  Mail,
  Timer,
  PieChart,
  TerminalSquare,
  type LucideIcon,
} from "lucide-react";

/**
 * @component Problem
 * @description Visualizes the key pain points or problems the product solves. Uses a stunning 3x2 grid of glass cards.
 *
 * Features:
 * - **Visual Language**: Uses destructive color accents gently inside a Glass 2.0 shell.
 * - **Interactive**: Cards glow softly in red and lift on hover.
 *
 * @prop {string} title - Section header
 * @prop {string} description - Section subtext
 * @prop {PainPoint[]} problems - Array of exactly 6 pain point objects
 */
import { useTranslations } from "next-intl";
import { config } from "@/lib/config";

/**
 * Problems Section component.
 */
export function ProblemsSection() {
  const t = useTranslations("LandingPage");

  const pill = t("problemPill", { company: config.app.shortName });
  const title = t("problemTitle");
  const description = t("problemDescription");
  const hoverHint = t("problemHoverHint");
  const terminalLogLabel = t("problemTerminalLog");

  const problems = [
    { title: t("painHallucination"), description: t("painHallucinationDesc") },
    { title: t("painChat"), description: t("painChatDesc") },
    { title: t("painVendor"), description: t("painVendorDesc") },
    { title: t("painSecurity"), description: t("painSecurityDesc") },
    { title: t("painLegal"), description: t("painLegalDesc") },
    { title: t("painUi"), description: t("painUiDesc") },
    { title: t("painEmail"), description: t("painEmailDesc") },
    { title: t("painJobs"), description: t("painJobsDesc") },
    { title: t("painAnalytics"), description: t("painAnalyticsDesc") },
  ];

  const ICONS = [
    Bot,
    Database,
    CreditCard,
    ShieldAlert,
    Scale,
    Layers,
    Mail,
    Timer,
    PieChart,
  ];

  const TERMINAL_LOGS = [
    "> cursor apply ./core.ts\n[FATAL] Context memory exceeded.\n[ERROR] Hallucinated module '@/old'.\n[WARN] Rolling back...", // 0 Hallucination
    "> next dev\n[ERROR] Vector mismatch (1536 != 1024).\n[FATAL] WebAudio Context forcefully suspended.", // 1 Chat
    "> npm run sync\n[ERROR] Customer cus_123 not found.\n[WARN] Hardcoded payment webhook tied directly to DB schema.", // 2 Vendor
    "> supabase auth\n[FATAL] Unauthorized access to org 'acme'.\n[ERROR] Row Level Security (RLS) policy bypassed by anon user.", // 3 Security
    "> deploy prod\n[WARN] GDPR violation: missing cookie consent.\n[FATAL] Liability cap clause undefined.", // 4 Legal
    "> npm run build\n[WARN] css collision detected.\n[ERROR] Accessibility audit failed: Contrast ratio 3.1:1 on CTA.", // 5 Design
    "> send-email\n[ERROR] SMTP 550 5.7.1 Message rejected as spam.\n[WARN] DKIM signature invalid.", // 6 Email
    "> trigger invoke\n[FATAL] Edge function exceeded 10s execution timeout.\n[WARN] Cron job failed silently.", // 7 Jobs
    "> posthog cap\n[WARN] API key missing in prod environment.\n[ERROR] 85% of traffic missing attribution tags. Data lost.", // 8 Analytics
  ];

  // Map our problems to include their original index so we can fetch the correct terminal log and icon
  // regardless of how we slice or dice the arrays for the bi-directional animation.
  const problemObjects = problems.map((p, i) => ({ ...p, originalIndex: i }));

  const track1Items = [...problemObjects];
  const track2Items = [...problemObjects].reverse();

  return (
    <section
      id="problems"
      className="py-24 bg-destructive/5 dark:bg-destructive/10 relative overflow-hidden"
    >
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          {/* Left Column */}
          <div className="relative z-20 flex flex-col items-center lg:items-start text-center lg:text-left h-auto pb-10 lg:pb-0">
            <m.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-white/10 dark:border-white/5 bg-white dark:bg-slate-950 backdrop-blur-md text-sm font-medium mb-5 shadow-xl shadow-destructive/5"
            >
              <TerminalSquare className="w-4 h-4 text-destructive" />
              <span className="bg-linear-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                {pill}
              </span>
            </m.div>

            <m.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="font-heading max-w-xl mx-auto lg:mx-0 text-4xl md:text-5xl lg:text-5xl font-bold tracking-tight mb-6 pb-2 bg-linear-to-br from-foreground to-foreground/70 bg-clip-text text-transparent"
            >
              {title}
            </m.h2>
            <m.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="font-body text-xl mx-auto lg:mx-0 text-muted-foreground leading-relaxed max-w-lg mb-8"
            >
              {description}
            </m.p>

            <m.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="hidden lg:flex items-center gap-3 px-6 py-4 rounded-2xl bg-white/5 backdrop-blur border border-border/50 shadow-sm"
            >
              <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
              <span className="text-sm font-mono text-muted-foreground">
                {hoverHint}
              </span>
            </m.div>
          </div>

          {/* Right Column - Bi-Directional Infinite Scrolling Grids */}
          <div
            className="relative h-[600px] sm:h-[750px] overflow-hidden rounded-4xl antialiased grid grid-cols-1 md:grid-cols-2 gap-4 -mt-10 lg:mt-0"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent, black 15%, black 85%, transparent)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent, black 15%, black 85%, transparent)",
            }}
          >
            {/* Track 1 - Scrolling UP */}
            <div className="flex flex-col gap-4 animate-infinite-scroll-y hover:paused pt-20">
              {[...track1Items, ...track1Items, ...track1Items].map(
                (problem, index) => {
                  const Icon = ICONS[problem.originalIndex % ICONS.length];
                  return (
                    <ProblemCard
                      key={`t1-${index}`}
                      icon={Icon}
                      title={problem.title}
                      description={problem.description}
                      log={TERMINAL_LOGS[problem.originalIndex]}
                      terminalLogLabel={terminalLogLabel}
                    />
                  );
                },
              )}
            </div>

            {/* Track 2 - Scrolling DOWN (Reversed) */}
            <div
              className="hidden md:flex flex-col gap-4 animate-infinite-scroll-y hover:paused pt-20"
              style={{
                animationDirection: "reverse",
                animationDuration: "60s",
              }}
            >
              {[...track2Items, ...track2Items, ...track2Items].map(
                (problem, index) => {
                  const Icon = ICONS[problem.originalIndex % ICONS.length];
                  return (
                    <ProblemCard
                      key={`t2-${index}`}
                      icon={Icon}
                      title={problem.title}
                      description={problem.description}
                      log={TERMINAL_LOGS[problem.originalIndex]}
                      terminalLogLabel={terminalLogLabel}
                    />
                  );
                },
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Separated component to manage internal hover state and visual isolation
function ProblemCard({
  icon: Icon,
  title,
  description,
  log,
  terminalLogLabel,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  log: string;
  terminalLogLabel: string;
}) {
  return (
    <div className="relative w-full shrink-0 rounded-4xl bg-card shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.1)] border border-border/50 dark:border-white/5 hover:border-black/10 dark:hover:border-white/10 transition-all duration-500 overflow-hidden group cursor-pointer isolate">
      <div className="relative w-full h-full p-6 lg:p-8 flex flex-col gap-6">
        {/* Front Content (Sets the card height dynamically based on content) */}
        <div className="transition-all duration-500 flex flex-col gap-4 w-full h-full group-hover:opacity-0 group-hover:scale-95 group-hover:pointer-events-none origin-bottom">
          <div className="w-12 h-12 rounded-full bg-destructive/10 border border-destructive/20 flex items-center justify-center text-destructive shadow-sm shadow-destructive/5 shrink-0 group-hover:scale-110 transition-transform duration-500">
            <Icon className="w-5 h-5" />
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="font-heading font-bold text-foreground text-xl lg:text-2xl leading-tight">
              {title}
            </h3>
            <p className="font-body text-muted-foreground leading-snug text-[16px]">
              {description}
            </p>
          </div>
        </div>

        {/* Back Content (Terminal Logs) */}
        <div className="absolute inset-0 transition-all duration-500 p-6 lg:p-8 flex flex-col justify-center bg-zinc-950/95 backdrop-blur-3xl text-red-400 font-mono opacity-0 scale-105 pointer-events-none group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto origin-center z-10 border-t border-red-500/10 shadow-[inset_0_0_50px_rgba(239,68,68,0.05)] rounded-4xl overflow-hidden">
          <div className="flex items-center gap-2 mb-4 shrink-0">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
            <span className="text-[10px] uppercase tracking-widest text-zinc-500 ml-2">
              {terminalLogLabel}
            </span>
          </div>
          <pre className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed overflow-y-auto">
            {log}
          </pre>

          {/* Subtle scanline overlay for aesthetic */}
          <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.25)_50%)] bg-size-[100%_4px] pointer-events-none opacity-20" />
        </div>
      </div>
    </div>
  );
}
