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
  Check,
} from "lucide-react";
import { config } from "@/lib/config";

interface BentoItemProps {
  title: string;
  description: string;
  header: React.ReactNode;
  className?: string;
  subFeatures?: string[];
}

function BentoGridItem({
  title,
  description,
  header,
  className,
  subFeatures,
  index = 0,
}: BentoItemProps & { index?: number }) {
  const isEven = index % 2 === 0;

  return (
    <div
      className={cn(
        "group/bento py-4 lg:py-8 px-2 relative overflow-hidden flex flex-col gap-4",
        "bg-white/5 backdrop-blur-2xl transition-all duration-500",
        "lg:flex-row lg:items-stretch", // Stretch items so both columns have identical max-height
        className,
      )}
    >
      <div className="absolute inset-0 bg-linear-to-br from-white/10 via-transparent to-transparent opacity-0 pointer-events-none group-hover/bento:opacity-100 transition-opacity duration-500 z-10" />

      <div
        className={cn(
          "relative z-20 flex flex-col justify-center gap-3 flex-1 lg:w-5/12",
          !isEven ? "lg:order-2" : "",
        )}
      >
        <div className="group-hover/bento:translate-x-1 transition duration-500">
          <div className="font-heading font-bold text-foreground text-3xl lg:text-4xl tracking-tight mb-2">
            {title}
          </div>
          <div className="font-body text-muted-foreground text-md lg:text-lg leading-relaxed mb-5">
            {description}
          </div>

          {subFeatures && subFeatures.length > 0 && (
            <ul className="space-y-3 font-body text-sm font-medium text-foreground/90 mt-4">
              {subFeatures.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <div className="mt-0.5 w-5 h-5 rounded-full bg-green-600/10 flex items-center justify-center shrink-0 border border-green-600/20">
                    <Check className="w-3 h-3 text-green-600" />
                  </div>
                  <span className="font-body font-medium text-[16px]">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div
        className={cn(
          "relative z-10 flex-1 lg:w-7/12 flex flex-col items-stretch justify-center h-full min-h-[280px]",
          !isEven ? "lg:order-1 lg:mr-8" : "lg:ml-8",
        )}
      >
        <div className="w-full h-full flex flex-col items-stretch justify-center">
          {header}
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// VISUAL HEADERS
// -----------------------------------------------------------------------------

const AffiliateHeader = () => (
  <div className="flex w-full h-full min-h-[220px] rounded-xl bg-background/50 border border-white/10 p-5 flex-col gap-6 shadow-2xl relative overflow-hidden backdrop-blur-md justify-center">
    <div className="flex items-center justify-between">
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground font-medium">
          Total Revenue
        </span>
        <span className="text-xl font-heading font-bold">$12,450.00</span>
      </div>
      <div className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-500 text-[10px] font-bold border border-emerald-500/20 flex items-center gap-1 group-hover/bento:bg-emerald-500/20 transition-colors">
        <DollarSign className="w-3 h-3" />
        +14%
      </div>
    </div>
    <div className="flex items-end gap-2 h-24 pb-2">
      {[40, 60, 30, 80, 50, 90, 70].map((h, i) => (
        <m.div
          key={i}
          initial={{ height: "0%" }}
          whileInView={{ height: `${h}%` }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1, duration: 0.5 }}
          className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/50 transition-colors rounded-t-sm relative group/bar"
        >
          {h >= 80 && (
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 opacity-0 group-hover/bento:opacity-100 transition-opacity w-1 h-1 rounded-full bg-emerald-500" />
          )}
        </m.div>
      ))}
    </div>
  </div>
);

const SecurityHeader = () => (
  <div className="flex w-full h-full min-h-[220px] rounded-xl bg-background/50 border border-white/10 p-5 flex-col gap-4 justify-center shadow-2xl backdrop-blur-md overflow-hidden relative group-hover/bento:border-rose-500/20 transition-colors">
    <div className="absolute -right-10 -top-10 w-32 h-32 bg-rose-500/10 blur-xl rounded-full" />
    <div className="flex items-center gap-3 pb-3 border-b border-white/5 relative z-10">
      <div className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center border border-rose-500/20 shrink-0">
        <ShieldCheck className="w-4 h-4 text-rose-500" />
      </div>
      <div className="flex flex-col gap-1.5 flex-1">
        <div className="w-24 h-2 rounded bg-foreground/80" />
        <div className="w-32 h-1.5 rounded bg-muted-foreground/50" />
      </div>
      <div className="ml-auto w-8 h-4 rounded-full bg-rose-500 flex items-center p-0.5 justify-end shadow-xs">
        <div className="w-3 h-3 rounded-full bg-background" />
      </div>
    </div>
    <div className="flex items-center gap-3 pt-2 relative z-10 opacity-60">
      <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10 shrink-0">
        <div className="w-3 h-3 rounded-full border-2 border-muted-foreground" />
      </div>
      <div className="flex flex-col gap-1.5 flex-1">
        <div className="w-20 h-2 rounded bg-foreground/60" />
        <div className="w-28 h-1.5 rounded bg-muted-foreground/40" />
      </div>
    </div>
  </div>
);

const AdminHeader = () => (
  <div className="flex w-full h-full min-h-[220px] rounded-xl bg-background/50 border border-white/10 p-5 flex-col justify-center gap-6 shadow-2xl backdrop-blur-md overflow-hidden relative">
    <div className="flex items-center gap-2">
      <div className="px-3 py-1.5 bg-blue-500/10 text-blue-500 rounded-md text-[10px] font-bold border border-blue-500/20 flex items-center gap-1.5">
        <Settings className="w-3 h-3" /> Manage Users
      </div>
      <div className="px-3 py-1.5 rounded-md text-[10px] font-medium text-muted-foreground hover:bg-white/5 transition-colors cursor-pointer">
        Organizations
      </div>
      <div className="px-3 py-1.5 rounded-md text-[10px] font-medium text-muted-foreground hover:bg-white/5 transition-colors cursor-pointer hidden md:flex">
        Audit Logs
      </div>
    </div>

    <div className="flex flex-col gap-2 w-full">
      {[
        { name: "Admin", role: "Super Admin", color: "text-blue-500" },
        { name: "User", role: "Member", color: "text-slate-400" },
        { name: "Guest", role: "Viewer", color: "text-slate-500" },
      ].map((user, i) => (
        <div
          key={i}
          className="flex items-center justify-between p-2.5 rounded-lg bg-white/5 border border-white/5 group relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-1 h-full bg-white/10 group-hover:bg-blue-500 transition-colors" />
          <div className="flex items-center gap-3 pl-2">
            <div
              className={`w-6 h-6 rounded-full bg-white/5 flex items-center justify-center`}
            >
              <Users className={`w-3 h-3 ${user.color}`} />
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="w-16 h-1.5 rounded bg-foreground/80" />
              <div className="w-24 h-1.5 rounded bg-muted-foreground/50" />
            </div>
          </div>
          <div className="px-2 py-0.5 rounded bg-white/5 text-[9px] font-medium border border-white/10 text-muted-foreground">
            {user.role}
          </div>
        </div>
      ))}
    </div>
  </div>
);

const PaymentsHeader = () => (
  <div className="flex w-full h-full min-h-[220px] rounded-xl bg-background/50 border border-white/10 p-6 flex-col justify-center gap-8 shadow-2xl backdrop-blur-md relative overflow-hidden group-hover/bento:border-cyan-500/20 transition-colors">
    <div className="absolute -left-10 -top-10 w-40 h-40 bg-cyan-500/10 blur-2xl rounded-full pointer-events-none" />

    <div className="flex justify-between items-start relative z-10 w-full">
      <div className="flex flex-col gap-1">
        <span className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
          Pro Plan
        </span>
        <div className="flex items-end gap-1">
          <span className="text-2xl font-heading font-bold tracking-tight text-foreground">
            $49
          </span>
          <span className="text-xs text-muted-foreground mb-1">/ mo</span>
        </div>
      </div>
      <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20 shadow-xs">
        <CreditCard className="w-5 h-5 text-cyan-500" />
      </div>
    </div>

    <div className="space-y-4 w-full relative z-10">
      <div className="w-full h-10 rounded-lg bg-white/5 border border-white/10 flex items-center px-4">
        <div className="w-3 h-3 rounded-full border-2 border-cyan-500 mr-3" />
        <div className="w-16 h-1.5 rounded bg-foreground/60" />
      </div>
      <div className="w-full h-10 rounded-lg bg-cyan-500 text-white flex items-center justify-center text-xs font-bold shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:bg-cyan-400 transition-colors cursor-pointer group-hover/bento:shadow-[0_0_30px_rgba(6,182,212,0.4)]">
        Subscribe Now
      </div>
    </div>
  </div>
);

const RBACHeader = () => (
  <div className="flex w-full h-full min-h-[220px] rounded-xl bg-background/50 border border-white/10 p-5 flex-col shadow-2xl backdrop-blur-md overflow-hidden relative justify-center items-center group-hover/bento:border-violet-500/20 transition-colors">
    <div className="absolute inset-0 bg-violet-500/5" />
    <svg
      className="absolute inset-0 w-full h-full opacity-20 text-violet-500/50"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <path
        d="M50 20 L20 80 L80 80 Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="none"
        strokeDasharray="4 4"
      />
    </svg>

    <div className="relative z-10 w-full max-w-[200px] flex flex-col gap-4">
      <div className="w-full flex justify-center">
        <div className="w-14 h-14 rounded-2xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center shadow-lg backdrop-blur-md group-hover/bento:scale-110 transition-transform">
          <Users className="w-7 h-7 text-violet-500" />
        </div>
      </div>
      <div className="flex justify-between w-full">
        <div className="flex flex-col items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center shadow-lg group-hover/bento:-translate-x-2 transition-transform">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-[9px] font-bold border border-emerald-500/20">
            Manager
          </div>
        </div>
        <div className="flex flex-col items-center gap-2 mt-4">
          <div className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center shadow-lg group-hover/bento:translate-x-2 transition-transform">
            <div className="w-4 h-4 rounded-full border-2 border-slate-500" />
          </div>
          <div className="px-2 py-0.5 rounded bg-white/5 text-slate-400 text-[9px] font-bold border border-white/10">
            Guest
          </div>
        </div>
      </div>
    </div>
  </div>
);

const DesignHeader = () => (
  <div className="flex w-full h-full min-h-[220px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5 group-hover/bento:bg-muted/30 transition-colors duration-500">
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
  <div className="flex w-full h-full min-h-[220px] rounded-xl bg-background/50 border border-white/10 p-5 flex-col justify-center shadow-2xl backdrop-blur-md overflow-hidden relative group-hover/bento:border-primary/20 transition-colors">
    <div className="absolute inset-0 bg-primary/5 blur-3xl opacity-50 pointer-events-none" />
    <div className="flex flex-col gap-4 relative z-10 w-full">
      <div className="self-start flex items-end gap-2 w-[90%] md:w-[80%]">
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
          <Bot className="w-4 h-4 text-primary" />
        </div>
        <div className="bg-white/5 border border-white/10 shadow-sm rounded-2xl rounded-bl-sm p-3.5 w-full backdrop-blur-md">
          <div className="w-1/3 h-2 rounded bg-foreground/80 mb-2.5" />
          <div className="w-3/4 h-1.5 rounded bg-muted-foreground/50 mb-2" />
          <div className="w-1/2 h-1.5 rounded bg-muted-foreground/50" />
        </div>
      </div>
      <div className="self-end flex items-end gap-2 w-[85%] md:w-[75%]">
        <div className="bg-primary/90 border border-primary shadow-lg rounded-2xl rounded-br-sm p-3.5 w-full text-primary-foreground backdrop-blur-md group-hover/bento:-translate-y-1 transition-transform">
          <div className="w-1/2 h-2 rounded bg-primary-foreground mb-2.5" />
          <div className="w-2/3 h-1.5 rounded bg-primary-foreground/70" />
        </div>
      </div>
    </div>
  </div>
);

const AgentHeader = () => (
  <div className="flex w-full h-full min-h-[220px] rounded-xl bg-background/50 border border-white/10 p-5 flex-col items-center justify-center shadow-2xl backdrop-blur-md overflow-hidden relative group-hover/bento:border-fuchsia-500/20 transition-colors">
    <div
      className="absolute inset-0 opacity-[0.1]"
      style={{
        backgroundImage:
          "radial-gradient(circle at 1px 1px, var(--foreground) 1px, transparent 0)",
        backgroundSize: "16px 16px",
      }}
    />
    <div className="relative z-10 w-full max-w-[280px] flex items-center justify-between group-hover/bento:scale-105 transition-transform duration-500">
      <div className="w-20 h-24 bg-background border border-border rounded-lg flex flex-col items-center justify-center relative shadow-lg -rotate-6">
        <FileCode2 className="w-6 h-6 text-foreground/70 mb-2" />
        <div className="w-8 h-1 rounded flex gap-1 mb-1">
          <div className="w-1/2 h-full bg-muted" />
          <div className="w-1/2 h-full bg-muted/50" />
        </div>
        <div className="absolute -bottom-2 px-1.5 py-0.5 bg-background border border-border text-[8px] font-mono rounded shadow-sm text-fuchsia-500">
          prompt.md
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center relative mx-2">
        <div className="absolute w-full h-px bg-fuchsia-500/20" />
        <div className="absolute w-full h-px bg-fuchsia-500/40 animate-[pulse_2s_ease-in-out_infinite]" />
        <div className="w-12 h-12 rounded-full bg-fuchsia-500/10 border border-fuchsia-500/30 flex items-center justify-center z-10 shadow-[0_0_15px_rgba(217,70,239,0.2)] backdrop-blur-md">
          <Cpu className="w-5 h-5 text-fuchsia-500" />
        </div>
      </div>

      <div className="w-20 h-24 bg-background border border-border rounded-lg flex flex-col items-center justify-center relative shadow-lg rotate-6">
        <FileCode2 className="w-6 h-6 text-fuchsia-500/70 mb-2" />
        <div className="w-8 h-1 rounded flex gap-1 mb-1">
          <div className="w-3/4 h-full bg-fuchsia-500/50" />
          <div className="w-1/4 h-full bg-fuchsia-500/20" />
        </div>
        <div className="absolute -bottom-2 px-1.5 py-0.5 bg-background border border-border text-[8px] font-mono rounded shadow-sm text-fuchsia-500">
          component.tsx
        </div>
      </div>
    </div>
  </div>
);

const LegalHeader = () => (
  <div className="flex w-full h-full min-h-[220px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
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
  <div className="flex w-full h-full min-h-[220px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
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
  <div className="flex w-full h-full min-h-[220px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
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
  <div className="flex w-full h-full min-h-[220px] rounded-xl bg-background/50 border border-white/10 p-5 flex-col items-center justify-center shadow-2xl backdrop-blur-md overflow-hidden relative group-hover/bento:border-cyan-500/20 transition-colors">
    <div className="absolute -top-10 -right-10 w-40 h-40 bg-cyan-500/10 blur-3xl rounded-full" />
    <div className="w-16 h-16 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center relative z-10 shadow-[0_0_30px_rgba(6,182,212,0.15)] mb-6 group-hover/bento:scale-110 transition-transform">
      <div
        className="absolute w-[150%] h-[150%] rounded-full border border-cyan-500/20 animate-ping opacity-20"
        style={{ animationDuration: "3s" }}
      />
      <Mic className="w-6 h-6 text-cyan-500" />
    </div>
    <div className="flex items-end gap-1.5 z-10 h-10 px-8 py-2 bg-background border border-border rounded-full shadow-sm">
      {[40, 70, 40, 100, 50, 80, 40, 90, 30].map((h, i) => (
        <m.div
          key={i}
          animate={{ height: [`${h * 0.3}%`, `${h}%`, `${h * 0.3}%`] }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            delay: i * 0.1,
            ease: "easeInOut",
          }}
          className="w-1.5 rounded-full bg-cyan-500"
        />
      ))}
    </div>
  </div>
);

const ApiDocsHeader = () => (
  <div className="flex w-full h-full min-h-[220px] rounded-xl bg-background/50 border border-white/10 p-4 flex-col justify-center items-center shadow-2xl backdrop-blur-md overflow-hidden relative group-hover/bento:border-teal-500/20 transition-colors">
    <div className="w-[95%] h-auto bg-[#0d1117] rounded-lg border border-white/10 shadow-2xl flex flex-col relative z-10 overflow-hidden font-mono group-hover/bento:scale-105 transition-transform duration-500">
      <div className="h-7 w-full border-b border-white/5 flex items-center px-4 gap-2 bg-white/5">
        <div className="w-2.5 h-2.5 rounded-full bg-slate-700 hover:bg-rose-500 transition-colors" />
        <div className="w-2.5 h-2.5 rounded-full bg-slate-700 hover:bg-amber-500 transition-colors" />
        <div className="w-2.5 h-2.5 rounded-full bg-slate-700 hover:bg-emerald-500 transition-colors" />
      </div>
      <div className="p-4 flex flex-col gap-2.5 text-[11px] leading-relaxed">
        <div className="flex gap-3 items-center">
          <span className="text-teal-400 font-bold">POST</span>
          <span className="text-white/80">/v1/checkout/session</span>
        </div>
        <div className="text-white/40 font-mono">
          <span className="text-rose-300">Authorization</span>: Bearer
          sk_test_...
        </div>
        <div className="text-emerald-300 mt-2 bg-emerald-500/10 p-2 rounded border border-emerald-500/20">
          <span className="text-white/50">200 OK</span>
          <br />
          "url": "https://pay..."
        </div>
      </div>
    </div>
    <Webhook className="absolute bottom-4 right-4 w-6 h-6 text-teal-500/10 pointer-events-none" />
  </div>
);

const JobsHeader = () => (
  <div className="flex flex-col w-full h-full min-h-[220px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
    <div className="relative w-20 h-20 bg-background border border-border rounded-full shadow-lg flex items-center justify-center z-10 group-hover/bento:rotate-180 transition-transform duration-700">
      <Timer className="w-8 h-8 text-rose-500" />
      <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 border-2 border-background" />
    </div>
    <div className="absolute w-[180%] h-[180%] border border-rose-500/10 rounded-full border-dashed animate-[spin_10s_linear_infinite]" />
    <div className="absolute w-[140%] h-[140%] border border-rose-500/20 rounded-full animate-[spin_15s_linear_infinite_reverse]" />
  </div>
);

const I18nHeader = () => (
  <div className="flex flex-col w-full h-full min-h-[220px] rounded-2xl bg-[#030712]/5 dark:bg-white/5 p-4 items-center justify-center relative overflow-hidden border border-black/5 dark:border-white/5">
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
      subFeatures: [tItems("edgeSub0"), tItems("edgeSub1"), tItems("edgeSub2")],
      header: <PaymentsHeader />,
      className: "md:col-span-2 lg:col-span-2",
    },
    {
      title: tItems("apiTitle"), // Glassmorphism 2.0
      description: tItems("apiDesc"),
      subFeatures: [tItems("apiSub0"), tItems("apiSub1"), tItems("apiSub2")],
      header: <DesignHeader />,
      className: "md:col-span-1 lg:col-span-1",
    },
    {
      title: tItems("authTitle"), // Enterprise Security
      description: tItems("authDesc"),
      subFeatures: [tItems("authSub0"), tItems("authSub1"), tItems("authSub2")],
      header: <SecurityHeader />,
      className: "md:col-span-1 lg:col-span-1",
    },
    {
      title: tItems("builtInChatTitle"), // AI Chat
      description: tItems("builtInChatDesc"),
      subFeatures: [
        tItems("builtInChatSub0"),
        tItems("builtInChatSub1"),
        tItems("builtInChatSub2"),
      ],
      header: <ChatHeader />,
      className: "md:col-span-2 lg:col-span-2",
    },
    {
      title: tItems("agentArchitectureTitle"), // Agent Architecture
      description: tItems("agentArchitectureDesc"),
      subFeatures: [
        tItems("agentArchitectureSub0"),
        tItems("agentArchitectureSub1"),
        tItems("agentArchitectureSub2"),
      ],
      header: <AgentHeader />,
      className: "md:col-span-2 lg:col-span-1",
    },
    {
      title: tItems("aiLegalTitle"), // AI Legal Generator
      description: tItems("aiLegalDesc"),
      subFeatures: [
        tItems("aiLegalSub0"),
        tItems("aiLegalSub1"),
        tItems("aiLegalSub2"),
      ],
      header: <LegalHeader />,
      className: "md:col-span-1 lg:col-span-1",
    },
    {
      title: tItems("analyticsTitle"), // Affiliate Engine
      description: tItems("analyticsDesc"),
      subFeatures: [
        tItems("analyticsSub0"),
        tItems("analyticsSub1"),
        tItems("analyticsSub2"),
      ],
      header: <AffiliateHeader />,
      className: "md:col-span-1 lg:col-span-1",
    },
    {
      title: tItems("dbTitle"), // RBAC & Multi-Tenancy
      description: tItems("dbDesc"),
      subFeatures: [tItems("dbSub0"), tItems("dbSub1"), tItems("dbSub2")],
      header: <RBACHeader />,
      className: "md:col-span-2 lg:col-span-2",
    },
    {
      title: tItems("emailAdapterTitle"),
      description: tItems("emailAdapterDesc"),
      subFeatures: [
        tItems("emailAdapterSub0"),
        tItems("emailAdapterSub1"),
        tItems("emailAdapterSub2"),
      ],
      header: <EmailHeader />,
      className: "md:col-span-1 lg:col-span-1",
    },
    {
      title: tItems("analyticsAdapterTitle"),
      description: tItems("analyticsAdapterDesc"),
      subFeatures: [
        tItems("analyticsAdapterSub0"),
        tItems("analyticsAdapterSub1"),
        tItems("analyticsAdapterSub2"),
      ],
      header: <AnalyticsAdapterHeader />,
      className: "md:col-span-1 lg:col-span-1",
    },
    {
      title: tItems("voiceAiTitle"),
      description: tItems("voiceAiDesc"),
      subFeatures: [
        tItems("voiceAiSub0"),
        tItems("voiceAiSub1"),
        tItems("voiceAiSub2"),
      ],
      header: <VoiceHeader />,
      className: "md:col-span-1 lg:col-span-1",
    },
    {
      title: tItems("developerApiTitle"),
      description: tItems("developerApiDesc"),
      subFeatures: [
        tItems("developerApiSub0"),
        tItems("developerApiSub1"),
        tItems("developerApiSub2"),
      ],
      header: <ApiDocsHeader />,
      className: "md:col-span-1 lg:col-span-1",
    },
    {
      title: tItems("cmsTitle"), // Content Management
      description: tItems("cmsDesc"),
      subFeatures: [tItems("cmsSub0"), tItems("cmsSub1"), tItems("cmsSub2")],
      header: <AdminHeader />,
      className: "md:col-span-2 lg:col-span-2",
    },
    {
      title: tItems("localizationTitle"),
      description: tItems("localizationDesc"),
      subFeatures: [
        tItems("localizationSub0"),
        tItems("localizationSub1"),
        tItems("localizationSub2"),
      ],
      header: <I18nHeader />,
      className: "md:col-span-1 lg:col-span-1",
    },
    {
      title: tItems("scheduleTitle"),
      description: tItems("scheduleDesc"),
      subFeatures: [
        tItems("scheduleSub0"),
        tItems("scheduleSub1"),
        tItems("scheduleSub2"),
      ],
      header: <Timer className="w-16 h-16 text-muted-foreground/20" />,
      className: "md:col-span-1 lg:col-span-1 hidden", // Hiding this or putting a placeholder since there is no TimerHeader
    },
    {
      title: tItems("backgroundJobsTitle"),
      description: tItems("backgroundJobsDesc"),
      subFeatures: [
        tItems("backgroundJobsSub0"),
        tItems("backgroundJobsSub1"),
        tItems("backgroundJobsSub2"),
      ],
      header: <JobsHeader />,
      className: "md:col-span-3 lg:col-span-3", // Full width footer card
    },
  ];

  return (
    <section className="py-24 relative overflow-hidden" id="features">
      <div className="container mx-auto px-4 flex flex-col items-center justify-center relative z-10 w-full">
        <div className="text-center max-w-4xl mb-12 flex flex-col items-center">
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

        <div className="mt-16 w-full max-w-7xl relative z-10">
          <div className="flex flex-col w-full">
            {items
              .filter((item) => !item.className?.includes("hidden"))
              .map((item, i) => (
                <BentoGridItem
                  key={i}
                  {...item}
                  index={i}
                  className={cn(item.className, "w-full")}
                />
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}
