/**
 * =============================================================================
 * BENTO GRID (FEATURES SECTION)
 * =============================================================================
 *
 * UI Component.
 * Redesigned to match a clean 3x2 grid with dedicated visual header areas.
 *
 * =============================================================================
 */

"use client";

import { cn } from "@/lib/utils";
import { m } from "motion/react";
import { useTranslations } from "next-intl";
import {
  ShieldCheck,
  Sparkles,
  Cpu,
  FileCode2,
  Scale,
  Bot,
  CreditCard,
  Users,
  Layers,
  Settings,
  DollarSign,
  Mail,
  PieChart,
  Mic,
  Webhook,
  Timer,
  Globe,
} from "lucide-react";
import { config } from "@/lib/config";

interface BentoItemProps {
  title: string;
  description: string;
  header: React.ReactNode;
  className?: string;
  background?: React.ReactNode;
}

function BentoGridItem({
  title,
  description,
  header,
  className,
  background,
}: BentoItemProps) {
  return (
    <div
      className={cn(
        "group/bento rounded-3xl p-6 flex flex-col justify-between space-y-4 relative overflow-hidden",
        "bg-white/5 backdrop-blur-2xl border transition-all duration-500",
        "border-border/50 hover:border-border/80 dark:border-white/10 dark:hover:border-white/20",
        "hover:bg-white/10 hover:shadow-xl",
        className,
      )}
    >
      <div className="absolute inset-0 bg-linear-to-br from-white/10 via-transparent to-transparent opacity-0 pointer-events-none group-hover/bento:opacity-100 transition-opacity duration-500 z-10" />

      {/* Background Gradient Mesh */}
      {background}

      <div className="relative z-20 flex flex-col h-full gap-6">
        {header}
        <div className="mt-auto group-hover/bento:translate-x-1 transition duration-500">
          <div className="font-heading font-bold text-foreground text-lg mb-2">
            {title}
          </div>
          <div className="font-body text-muted-foreground text-sm leading-relaxed">
            {description}
          </div>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// VISUAL HEADERS
// -----------------------------------------------------------------------------

const AffiliateHeader = () => (
  <div className="flex flex-1 w-full h-[180px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
    <div className="w-[85%] h-36 bg-background rounded-xl border border-border shadow-md flex flex-col p-4 relative z-10 group-hover/bento:scale-105 transition-transform duration-500">
      <div className="flex items-center justify-between mb-4">
        <div className="w-1/3 h-2 bg-muted rounded-full" />
        <DollarSign className="w-4 h-4 text-emerald-500/70" />
      </div>
      <div className="flex-1 flex items-end gap-2">
        {[20, 60, 40, 80, 50, 90].map((h, i) => (
          <m.div
            key={i}
            initial={{ height: "0%" }}
            whileInView={{ height: `${h}%` }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/50 transition-colors rounded-t-sm relative group/bar"
          >
            {h === 90 && (
              <div className="absolute inset-0 bg-emerald-500 rounded-t-sm" />
            )}
          </m.div>
        ))}
      </div>
    </div>
  </div>
);

const SecurityHeader = () => (
  <div className="flex flex-1 w-full h-[180px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
    <div className="flex flex-col gap-3 relative z-10 w-full max-w-[220px] group-hover/bento:gap-4 transition-all duration-500">
      <div className="flex items-center gap-3 p-3 rounded-xl bg-background border border-border shadow-sm">
        <div className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4 text-rose-500" />
        </div>
        <div className="flex-1">
          <div className="w-16 h-2 rounded-full bg-foreground/80 mb-2" />
          <div className="w-24 h-1.5 rounded-full bg-muted" />
        </div>
        <div className="w-4 h-4 rounded-full bg-rose-500/20 flex items-center justify-center border border-rose-500/30">
          <div className="w-1.5 h-1.5 bg-rose-500 rounded-full" />
        </div>
      </div>
      <div className="flex items-center gap-3 p-3 rounded-xl bg-background border border-border shadow-sm ml-6 opacity-70">
        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
          <div className="w-4 h-4 rounded-full bg-muted-foreground/30" />
        </div>
        <div className="flex-1">
          <div className="w-12 h-2 rounded-full bg-foreground/60 mb-2" />
          <div className="w-16 h-1.5 rounded-full bg-muted" />
        </div>
      </div>
    </div>
  </div>
);

const AdminHeader = () => (
  <div className="flex flex-1 w-full h-[180px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
    <div className="absolute top-4 flex gap-2 w-full justify-center opacity-70 cursor-default">
      <div className="px-3 py-1 bg-background border border-border rounded-full text-[10px] shadow-sm font-medium">
        Users
      </div>
      <div className="px-3 py-1 bg-background border border-border rounded-full text-[10px] shadow-sm font-medium">
        Orgs
      </div>
      <div className="px-3 py-1 bg-background border border-border rounded-full text-[10px] shadow-sm font-medium">
        Tickets
      </div>
    </div>
    <div className="w-36 h-40 bg-background border border-border shadow-lg rounded-t-xl mt-12 p-5 relative z-10 group-hover/bento:translate-y-2 transition-transform duration-500 flex flex-col">
      <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4 self-center">
        <Settings className="w-5 h-5 text-indigo-500" />
      </div>
      <div className="space-y-3 w-full">
        <div className="w-full h-1.5 rounded-full bg-muted" />
        <div className="w-5/6 h-1.5 rounded-full bg-muted" />
        <div className="w-4/6 h-1.5 rounded-full bg-muted" />
      </div>
      <div className="absolute bottom-0 left-0 w-full h-1 bg-indigo-500" />
    </div>
  </div>
);

const PaymentsHeader = () => (
  <div className="flex flex-1 w-full h-[180px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
    <div className="absolute inset-0 flex items-center justify-center opacity-30">
      <div className="w-px h-full bg-linear-to-b from-transparent via-cyan-500/20 to-transparent" />
      <div className="absolute h-px w-full bg-linear-to-r from-transparent via-cyan-500/20 to-transparent" />
    </div>
    <div className="w-16 h-16 rounded-full bg-background border border-border shadow-lg flex items-center justify-center z-10 relative group-hover/bento:scale-110 transition-transform duration-500">
      <CreditCard className="w-7 h-7 text-cyan-500" />
    </div>
    <div className="absolute top-1/4 left-1/4 px-2 py-1 rounded bg-background border border-border shadow-sm flex items-center justify-center text-[10px] font-mono group-hover/bento:-translate-x-3 transition-transform">
      stripe
    </div>
    <div className="absolute bottom-1/4 right-1/4 px-2 py-1 rounded bg-background border border-border shadow-sm flex items-center justify-center text-[10px] font-mono group-hover/bento:translate-x-3 transition-transform">
      polar
    </div>
    <div className="absolute top-1/3 right-[15%] px-2 py-1 rounded bg-background border border-border shadow-sm flex items-center justify-center text-[10px] font-mono group-hover/bento:translate-y-3 transition-transform">
      ls
    </div>
  </div>
);

const RBACHeader = () => (
  <div className="flex flex-1 w-full h-[180px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
    <div className="relative flex flex-col items-center justify-center w-full h-full">
      <svg
        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none text-foreground"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <path
          d="M50 50 L20 20 M50 50 L80 20 M50 50 L20 80 M50 50 L80 80"
          stroke="currentColor"
          strokeWidth="0.5"
          strokeDasharray="2 2"
        />
      </svg>
      <div className="absolute top-[20%] left-[20%] w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center backdrop-blur-md shadow-sm border border-blue-500/20">
        <Users className="w-4 h-4 text-blue-500" />
      </div>
      <div className="absolute bottom-[20%] right-[20%] w-10 h-10 rounded-full bg-violet-500/10 flex items-center justify-center backdrop-blur-md shadow-sm border border-violet-500/20">
        <Users className="w-4 h-4 text-violet-500" />
      </div>

      <div className="w-16 h-16 rounded-2xl bg-background border border-border shadow-xl flex items-center justify-center z-10 group-hover/bento:scale-110 transition-transform duration-500 relative">
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center border-2 border-background">
          {/* notification dot */}
        </div>
        <Users className="w-7 h-7 text-foreground/80" />
      </div>
    </div>
  </div>
);

const DesignHeader = () => (
  <div className="flex flex-1 w-full h-[180px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5 group-hover/bento:bg-muted/30 transition-colors duration-500">
    <div
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-fuchsia-500/20 animate-ping opacity-20"
      style={{ animationDuration: "3s" }}
    />
    <div
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full border border-fuchsia-500/10 animate-ping opacity-10"
      style={{ animationDuration: "3s", animationDelay: "1s" }}
    />

    <div className="w-14 h-14 bg-background/50 backdrop-blur-3xl rounded-xl border border-white/20 shadow-xl flex items-center justify-center z-20 group-hover/bento:-translate-y-2 group-hover/bento:translate-x-2 transition-transform duration-500 relative">
      <Layers className="w-6 h-6 text-fuchsia-500" />
      <div className="absolute -inset-2 bg-fuchsia-500/10 rounded-xl -z-10 group-hover/bento:translate-y-4 group-hover/bento:-translate-x-4 transition-transform duration-500 border border-fuchsia-500/20 blur-[1px]" />
    </div>
  </div>
);

// -----------------------------------------------------------------------------
// NEW VISUAL HEADERS (AgentNative AI Features)
// -----------------------------------------------------------------------------

const ChatHeader = () => (
  <div className="flex flex-1 w-full h-[180px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
    <div className="absolute inset-0 bg-primary/5 blur-3xl opacity-50" />
    <div className="flex flex-col gap-3 relative z-10 w-full max-w-[240px]">
      {/* Bot Message */}
      <m.div
        initial={{ opacity: 0, x: -10, y: 10, scale: 0.9 }}
        whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, type: "spring" }}
        className="self-start flex items-end gap-2"
      >
        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
          <Bot className="w-3 h-3 text-primary" />
        </div>
        <div className="bg-background border border-border shadow-sm rounded-2xl rounded-bl-sm p-3">
          <div className="w-20 h-1.5 rounded-full bg-foreground/80 mb-2" />
          <div className="w-32 h-1.5 rounded-full bg-muted" />
        </div>
      </m.div>

      {/* User Message */}
      <m.div
        initial={{ opacity: 0, x: 10, y: 10, scale: 0.9 }}
        whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, type: "spring", delay: 0.3 }}
        className="self-end flex items-end gap-2"
      >
        <div className="bg-primary/10 border border-primary/20 shadow-sm rounded-2xl rounded-br-sm p-3">
          <div className="w-24 h-1.5 rounded-full bg-primary/60 mb-2" />
          <div className="w-16 h-1.5 rounded-full bg-primary/40" />
        </div>
      </m.div>
    </div>
  </div>
);

const AgentHeader = () => (
  <div className="flex flex-1 w-full h-[180px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5 group-hover/bento:bg-fuchsia-500/5 transition-colors duration-500">
    {/* Grid Background */}
    <div
      className="absolute inset-0 opacity-[0.15]"
      style={{
        backgroundImage:
          "radial-gradient(circle at 1px 1px, var(--foreground) 1px, transparent 0)",
        backgroundSize: "16px 16px",
      }}
    />

    <div className="relative z-10 flex gap-4 items-center justify-center group-hover/bento:scale-105 transition-transform duration-500">
      <div className="w-16 h-20 bg-background border border-border shadow-md rounded-lg flex flex-col items-center justify-center relative -rotate-6 group-hover/bento:-rotate-12 transition-transform duration-500">
        <FileCode2 className="w-6 h-6 text-fuchsia-500/70 mb-2" />
        <div className="w-8 h-1 rounded-full bg-muted" />
        <div className="absolute -bottom-2 -right-2 px-1.5 py-0.5 bg-background border border-border text-[8px] font-mono rounded shadow-sm text-fuchsia-500">
          .md
        </div>
      </div>

      <div className="w-10 h-10 rounded-full bg-fuchsia-500/10 border border-fuchsia-500/20 flex items-center justify-center z-20 shadow-xl backdrop-blur-md">
        <Cpu className="w-5 h-5 text-fuchsia-500" />
      </div>

      <div className="w-16 h-20 bg-background border border-border shadow-md rounded-lg flex flex-col items-center justify-center relative rotate-6 group-hover/bento:rotate-12 transition-transform duration-500">
        <FileCode2 className="w-6 h-6 text-fuchsia-500/70 mb-2" />
        <div className="w-8 h-1 rounded-full bg-muted" />
        <div className="absolute -bottom-2 -left-2 px-1.5 py-0.5 bg-background border border-border text-[8px] font-mono rounded shadow-sm text-fuchsia-500">
          .ts
        </div>
      </div>
    </div>
  </div>
);

const LegalHeader = () => (
  <div className="flex flex-1 w-full h-[180px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
    <div className="w-32 h-40 bg-background border border-border shadow-xl rounded-lg p-3 relative z-10 group-hover/bento:-translate-y-2 transition-transform duration-500 overflow-hidden flex flex-col items-center">
      <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center mb-3 shrink-0">
        <Scale className="w-5 h-5 text-amber-500" />
      </div>
      <div className="w-3/4 h-1.5 rounded-full bg-foreground/40 mb-2" />
      <div className="w-full h-1 rounded-full bg-muted mb-1.5" />
      <div className="w-5/6 h-1 rounded-full bg-muted mb-1.5" />
      <div className="w-full h-1 rounded-full bg-muted mb-1.5" />

      <m.div
        animate={{ opacity: [0, 1] }}
        transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
        className="w-16 h-1.5 rounded-full bg-amber-500/40 mt-2 self-start"
      />
      <div className="absolute bottom-0 left-0 w-full h-1.5 bg-amber-500" />
    </div>
  </div>
);

const EmailHeader = () => (
  <div className="flex flex-1 w-full h-[180px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
    <div className="w-24 h-16 bg-background border border-border rounded-lg shadow-md absolute top-1/2 left-1/2 -translate-x-[60%] -translate-y-[60%] -rotate-6 z-10 flex items-center justify-center group-hover/bento:-translate-x-[70%] group-hover/bento:-translate-y-[70%] group-hover/bento:-rotate-12 transition-transform duration-500">
      <Mail className="w-6 h-6 text-sky-500/50" />
    </div>
    <div className="w-24 h-16 bg-background border border-sky-500/30 rounded-lg shadow-xl absolute top-1/2 left-1/2 -translate-x-[40%] -translate-y-[40%] rotate-6 z-20 flex flex-col items-center justify-center group-hover/bento:-translate-x-[30%] group-hover/bento:-translate-y-[30%] group-hover/bento:rotate-12 transition-transform duration-500 backdrop-blur-md">
      <Mail className="w-6 h-6 text-sky-500 mb-1" />
      <div className="w-8 h-1 bg-muted rounded-full" />
    </div>
  </div>
);

const AnalyticsAdapterHeader = () => (
  <div className="flex flex-1 w-full h-[180px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,var(--primary-foreground)_0%,transparent_100%)] opacity-5" />
    <div className="relative w-24 h-24 rounded-full border-[6px] border-muted flex items-center justify-center z-10 group-hover/bento:scale-110 transition-transform duration-500">
      <div className="absolute inset-0 rounded-full border-[6px] border-orange-500 border-r-transparent border-b-transparent -rotate-45" />
      <PieChart className="w-8 h-8 text-orange-500" />
    </div>
    <div className="absolute top-4 right-1/4 w-3 h-3 bg-orange-500 rounded-full animate-pulse" />
    <div className="absolute bottom-6 left-1/4 w-2 h-2 bg-orange-500/50 rounded-full" />
  </div>
);

const VoiceHeader = () => (
  <div className="flex flex-1 w-full h-[180px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
    <div className="flex items-center gap-1.5 z-10 group-hover/bento:gap-2.5 transition-all duration-500 opacity-80 h-16">
      {[40, 70, 40, 100, 50, 80, 40].map((h, i) => (
        <m.div
          key={i}
          animate={{ height: [`${h * 0.5}%`, `${h}%`, `${h * 0.5}%`] }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            delay: i * 0.1,
            ease: "easeInOut",
          }}
          className="w-2 rounded-full bg-cyan-500"
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl -z-10" />
    <Mic className="absolute bottom-4 right-4 w-5 h-5 text-cyan-500/50" />
  </div>
);

const ApiDocsHeader = () => (
  <div className="flex flex-1 w-full h-[180px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5 group-hover/bento:bg-teal-500/5 transition-colors">
    <div className="w-[90%] h-32 bg-[#0d1117] rounded-lg border border-white/10 shadow-xl overflow-hidden flex flex-col relative z-10 group-hover/bento:scale-105 transition-transform duration-500">
      <div className="h-6 w-full border-b border-white/5 flex items-center px-3 gap-1.5 bg-white/5">
        <div className="w-2 h-2 rounded-full bg-rose-500/50" />
        <div className="w-2 h-2 rounded-full bg-amber-500/50" />
        <div className="w-2 h-2 rounded-full bg-emerald-500/50" />
      </div>
      <div className="p-3 flex flex-col gap-2 font-mono text-[10px]">
        <div className="flex gap-2">
          <span className="text-teal-400">POST</span>
          <span className="text-white/70">/v1/checkout</span>
        </div>
        <div className="text-white/40">{"{"}</div>
        <div className="text-emerald-300 ml-4">"productId": "prod_123"</div>
        <div className="text-white/40">{"}"}</div>
      </div>
    </div>
    <Webhook className="absolute bottom-2 right-2 w-6 h-6 text-teal-500/20" />
  </div>
);

const JobsHeader = () => (
  <div className="flex flex-1 w-full h-[180px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
    <div className="relative w-20 h-20 bg-background border border-border rounded-full shadow-lg flex items-center justify-center z-10 group-hover/bento:rotate-180 transition-transform duration-700">
      <Timer className="w-8 h-8 text-rose-500" />
      <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 border-2 border-background" />
    </div>
    <div className="absolute w-[180%] h-[180%] border border-rose-500/10 rounded-full border-dashed animate-[spin_10s_linear_infinite]" />
    <div className="absolute w-[140%] h-[140%] border border-rose-500/20 rounded-full animate-[spin_15s_linear_infinite_reverse]" />
  </div>
);

const I18nHeader = () => (
  <div className="flex flex-1 w-full h-[180px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
    <Globe
      className="w-16 h-16 text-indigo-500/20 absolute z-0 group-hover/bento:scale-150 transition-transform duration-700"
      strokeWidth={1}
    />
    <div className="flex gap-3 relative z-10">
      <div className="w-12 h-12 rounded-xl bg-background border border-border shadow-md flex items-center justify-center text-sm font-bold text-foreground group-hover/bento:-translate-y-2 group-hover/bento:-rotate-6 transition-transform duration-500">
        EN
      </div>
      <div className="w-12 h-12 rounded-xl bg-indigo-500 text-white shadow-xl flex items-center justify-center text-sm font-bold group-hover/bento:-translate-y-4 transition-transform duration-500 scale-110">
        ES
      </div>
      <div className="w-12 h-12 rounded-xl bg-background border border-border shadow-md flex items-center justify-center text-sm font-bold text-foreground group-hover/bento:-translate-y-2 group-hover/bento:rotate-6 transition-transform duration-500">
        FR
      </div>
    </div>
  </div>
);

// -----------------------------------------------------------------------------
// MAIN COMPONENT
// -----------------------------------------------------------------------------

export function BentoGrid() {
  const t = useTranslations("LandingPage");
  const tItems = useTranslations("LandingPage.BentoItems");

  const items = [
    {
      title: tItems("edgeTitle"), // Universal Payment Adapter
      description: tItems("edgeDesc"),
      header: <PaymentsHeader />,
      background: (
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -z-10 group-hover/bento:bg-cyan-500/20 transition-colors duration-500 group-hover/bento:scale-150" />
      ),
    },
    {
      title: tItems("apiTitle"), // Glassmorphism 2.0
      description: tItems("apiDesc"),
      header: <DesignHeader />,
      background: (
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-fuchsia-500/10 rounded-full blur-3xl -z-10 group-hover/bento:bg-fuchsia-500/20 transition-colors duration-500 group-hover/bento:scale-150" />
      ),
    },
    {
      title: tItems("authTitle"), // Enterprise Security
      description: tItems("authDesc"),
      header: <SecurityHeader />,
      background: (
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl -z-10 group-hover/bento:bg-rose-500/20 transition-colors duration-500 group-hover/bento:scale-150" />
      ),
    },
    {
      title: tItems("builtInChatTitle"), // AI Chat
      description: tItems("builtInChatDesc"),
      header: <ChatHeader />,
      background: (
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl -z-10 group-hover/bento:bg-primary/20 transition-colors duration-500 group-hover/bento:scale-150" />
      ),
    },
    {
      title: tItems("agentArchitectureTitle"), // Agent Architecture
      description: tItems("agentArchitectureDesc"),
      header: <AgentHeader />,
      background: (
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -z-10 group-hover/bento:bg-indigo-500/20 transition-colors duration-500 group-hover/bento:scale-150" />
      ),
    },
    {
      title: tItems("aiLegalTitle"), // AI Legal Generator
      description: tItems("aiLegalDesc"),
      header: <LegalHeader />,
      background: (
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl -z-10 group-hover/bento:bg-amber-500/20 transition-colors duration-500 group-hover/bento:scale-150" />
      ),
    },
    {
      title: tItems("analyticsTitle"), // Affiliate Engine
      description: tItems("analyticsDesc"),
      header: <AffiliateHeader />,
      background: (
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -z-10 group-hover/bento:bg-emerald-500/20 transition-colors duration-500 group-hover/bento:scale-150" />
      ),
    },
    {
      title: tItems("cmsTitle"), // Admin Dashboard
      description: tItems("cmsDesc"),
      header: <AdminHeader />,
      background: (
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -z-10 group-hover/bento:bg-blue-500/20 transition-colors duration-500 group-hover/bento:scale-150" />
      ),
    },
    {
      title: tItems("dbTitle"), // RBAC & Multi-Tenancy
      description: tItems("dbDesc"),
      header: <RBACHeader />,
      background: (
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl -z-10 group-hover/bento:bg-violet-500/20 transition-colors duration-500 group-hover/bento:scale-150" />
      ),
    },
    {
      title: tItems("emailAdapterTitle"),
      description: tItems("emailAdapterDesc"),
      header: <EmailHeader />,
      background: (
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl -z-10 group-hover/bento:bg-sky-500/20 transition-colors duration-500 group-hover/bento:scale-150" />
      ),
    },
    {
      title: tItems("analyticsAdapterTitle"),
      description: tItems("analyticsAdapterDesc"),
      header: <AnalyticsAdapterHeader />,
      background: (
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl -z-10 group-hover/bento:bg-orange-500/20 transition-colors duration-500 group-hover/bento:scale-150" />
      ),
    },
    {
      title: tItems("voiceAiTitle"),
      description: tItems("voiceAiDesc"),
      header: <VoiceHeader />,
      background: (
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -z-10 group-hover/bento:bg-cyan-500/20 transition-colors duration-500 group-hover/bento:scale-150" />
      ),
    },
    {
      title: tItems("developerApiTitle"),
      description: tItems("developerApiDesc"),
      header: <ApiDocsHeader />,
      background: (
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl -z-10 group-hover/bento:bg-teal-500/20 transition-colors duration-500 group-hover/bento:scale-150" />
      ),
    },
    {
      title: tItems("backgroundJobsTitle"),
      description: tItems("backgroundJobsDesc"),
      header: <JobsHeader />,
      background: (
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl -z-10 group-hover/bento:bg-rose-500/20 transition-colors duration-500 group-hover/bento:scale-150" />
      ),
    },
    {
      title: tItems("localizationTitle"),
      description: tItems("localizationDesc"),
      header: <I18nHeader />,
      background: (
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -z-10 group-hover/bento:bg-indigo-500/20 transition-colors duration-500 group-hover/bento:scale-150" />
      ),
    },
  ];

  return (
    <section className="py-24 relative" id="features">
      <div className="container px-4">
        <div className="text-center max-w-4xl mx-auto mb-12 flex flex-col items-center">
          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-sm font-medium mb-6 shadow-xl shadow-primary/5"
          >
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="bg-linear-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              {t("bentoPill", { company: config.app.shortName })}
            </span>
          </m.div>
          <m.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-heading max-w-3xl text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight pb-2 mb-3 bg-linear-to-br from-foreground to-foreground/70 bg-clip-text text-transparent"
          >
            {t("bentoTitle")}
          </m.h2>
          <m.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="font-body text-xl text-muted-foreground leading-tight mx-auto"
          >
            {t("bentoDescription")}
          </m.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-7xl mx-auto">
          {items.map((item, i) => (
            <BentoGridItem
              key={i}
              title={item.title}
              description={item.description}
              header={item.header}
              background={item.background}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
