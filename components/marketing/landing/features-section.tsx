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
import { SectionHeader } from "@/components/marketing/common/section-header";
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
        "group/bento py-12 relative flex flex-col gap-8 lg:gap-0 px-2 lg:px-0",
        "lg:flex-row lg:items-center justify-between",
        className,
      )}
    >
      <div
        className={cn(
          "relative z-20 flex flex-col justify-center gap-4 flex-1 lg:w-5/12",
          !isEven ? "lg:order-2" : "",
        )}
      >
        <div className="group-hover/bento:translate-x-2 transition-transform duration-700 ease-out">
          <div className="font-heading font-bold text-foreground text-3xl sm:text-4xl lg:text-5xl tracking-tight mb-4">
            {title}
          </div>
          <div className="font-body text-muted-foreground text-base sm:text-lg lg:text-xl leading-relaxed mb-8 max-w-xl">
            {description}
          </div>

          {subFeatures && subFeatures.length > 0 && (
            <ul className="space-y-6 font-body text-sm font-medium text-foreground/90 mt-4">
              {subFeatures.map((feature, idx) => (
                <li
                  key={idx}
                  className="flex items-start sm:items-center gap-4"
                >
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                    <Check className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <span className="font-body font-medium text-[17px] text-foreground/80">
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
          "relative z-10 flex-1 lg:w-6/12 flex flex-col items-center justify-center w-full",
          !isEven ? "lg:order-1 lg:mr-16" : "lg:ml-16",
        )}
      >
        <div className="w-full flex flex-col items-center justify-center">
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
  <div className="flex w-full min-h-[320px] rounded-4xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-white/5 p-8 flex-col gap-8 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] relative overflow-hidden justify-center group-hover/bento:-translate-y-2 transition-all duration-700 ease-out">
    <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-emerald-400 to-teal-400" />
    <div className="flex items-center justify-between z-10">
      <div className="flex flex-col gap-1.5">
        <span className="text-sm text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">
          Total Revenue
        </span>
        <span className="text-4xl font-heading font-bold text-slate-900 dark:text-slate-100 tracking-tight">
          $12,450.00
        </span>
      </div>
      <div className="px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-100 dark:border-emerald-900/50 flex items-center gap-1.5 group-hover/bento:bg-emerald-100 dark:group-hover/bento:bg-emerald-900/50 transition-colors">
        <DollarSign className="w-3.5 h-3.5" />
        +14.5%
      </div>
    </div>
    <div className="flex items-end gap-3 h-32 pb-2 z-10">
      {[40, 60, 30, 80, 50, 90, 70].map((h, i) => (
        <m.div
          key={i}
          initial={{ height: "0%" }}
          whileInView={{ height: `${h}%` }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1, duration: 0.7, ease: "easeOut" }}
          className="flex-1 bg-emerald-100 dark:bg-emerald-900/40 hover:bg-emerald-200 dark:hover:bg-emerald-800/60 transition-colors rounded-t-md relative group/bar"
        >
          {h >= 80 && (
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 opacity-0 group-hover/bento:opacity-100 transition-opacity w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
          )}
        </m.div>
      ))}
    </div>
  </div>
);

const SecurityHeader = () => (
  <div className="flex w-full min-h-[320px] rounded-4xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-white/5 p-8 flex-col gap-6 justify-center shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] overflow-hidden relative group-hover/bento:-translate-y-2 transition-all duration-700 ease-out">
    <div className="absolute -right-20 -top-20 w-64 h-64 bg-rose-50 dark:bg-rose-950/20 blur-3xl rounded-full" />
    <div className="flex flex-col gap-2 relative z-10 mb-2">
      <span className="text-slate-900 dark:text-slate-100 font-heading font-bold text-2xl tracking-tight">
        Security Audit
      </span>
      <span className="text-slate-500 dark:text-slate-400 text-sm">
        Real-time threat monitoring active
      </span>
    </div>

    <div className="flex items-center gap-4 pb-4 border-b border-slate-100 dark:border-white/5 relative z-10 group/item">
      <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/30 flex items-center justify-center border border-rose-100 dark:border-rose-900/50 shrink-0 group-hover/item:scale-110 transition-transform">
        <ShieldCheck className="w-6 h-6 text-rose-500" />
      </div>
      <div className="flex flex-col gap-2 flex-1">
        <div className="w-32 h-2.5 rounded-full bg-slate-800 dark:bg-slate-700" />
        <div className="w-40 h-2 rounded-full bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="ml-auto w-12 h-6 rounded-full bg-rose-500 flex items-center p-1 justify-end shadow-[0_4px_10px_rgba(244,63,94,0.3)]">
        <div className="w-4 h-4 rounded-full bg-white dark:bg-slate-900 shadow-sm" />
      </div>
    </div>

    <div className="flex items-center gap-4 pt-2 relative z-10 opacity-50 grayscale group-hover/bento:opacity-100 group-hover/bento:grayscale-0 transition-all duration-500">
      <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-900/50 flex items-center justify-center border border-slate-200 dark:border-white/5 shrink-0">
        <div className="w-5 h-5 rounded-full border-2 border-slate-400 dark:border-slate-500" />
      </div>
      <div className="flex flex-col gap-2 flex-1">
        <div className="w-24 h-2.5 rounded-full bg-slate-700 dark:bg-slate-600" />
        <div className="w-36 h-2 rounded-full bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  </div>
);

const AdminHeader = () => (
  <div className="flex w-full min-h-[320px] rounded-4xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-white/5 p-8 flex-col justify-center gap-8 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] overflow-hidden relative group-hover/bento:-translate-y-2 transition-all duration-700 ease-out">
    <div className="flex items-center gap-3">
      <div className="px-4 py-2 bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-bold border border-blue-100 dark:border-blue-900/50 flex items-center gap-2 shadow-sm">
        <Settings className="w-4 h-4" /> Manage Users
      </div>
      <div className="px-4 py-2 rounded-lg text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors cursor-pointer">
        Organizations
      </div>
      <div className="px-4 py-2 rounded-lg text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors cursor-pointer hidden sm:flex">
        Audit Logs
      </div>
    </div>

    <div className="flex flex-col gap-3 w-full relative z-10">
      {[
        {
          name: "Admin",
          role: "Super Admin",
          color: "text-blue-600 dark:text-blue-400",
          bg: "bg-blue-50 dark:bg-blue-950/30",
          line: "bg-blue-600 dark:bg-blue-500",
        },
        {
          name: "User",
          role: "Member",
          color: "text-slate-600 dark:text-slate-300",
          bg: "bg-slate-100 dark:bg-slate-900",
          line: "bg-transparent",
        },
        {
          name: "Guest",
          role: "Viewer",
          color: "text-slate-500 dark:text-slate-400",
          bg: "bg-slate-50 dark:bg-slate-900/50",
          line: "bg-transparent",
        },
      ].map((user, i) => (
        <div
          key={i}
          className="flex items-center justify-between p-4 rounded-xl bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 group relative overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
        >
          <div
            className={`absolute top-0 left-0 w-1.5 h-full ${user.line} group-hover:bg-blue-500 transition-colors`}
          />
          <div className="flex items-center gap-4 pl-3">
            <div
              className={`w-10 h-10 rounded-full ${user.bg} flex items-center justify-center border border-black/5 dark:border-white/5`}
            >
              <Users className={`w-5 h-5 ${user.color}`} />
            </div>
            <div className="flex flex-col gap-2">
              <div className="w-20 h-2.5 rounded-full bg-slate-800 dark:bg-slate-700" />
              <div className="w-32 h-2 rounded-full bg-slate-300 dark:bg-slate-800" />
            </div>
          </div>
          <div className="px-3 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-400 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/30 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {user.role}
          </div>
        </div>
      ))}
    </div>
  </div>
);

const PaymentsHeader = () => (
  <div className="flex w-full min-h-[320px] rounded-4xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-white/5 p-8 flex-col justify-center gap-10 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] relative overflow-hidden group-hover/bento:-translate-y-2 transition-all duration-700 ease-out">
    <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-50 dark:bg-cyan-950/20 blur-3xl rounded-full pointer-events-none" />

    <div className="flex justify-between items-start relative z-10 w-full">
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-bold tracking-wider text-cyan-600 dark:text-cyan-400 uppercase">
          Pro Plan
        </span>
        <div className="flex items-end gap-1">
          <span className="text-5xl font-heading font-bold tracking-tight text-slate-900 dark:text-slate-100">
            $49
          </span>
          <span className="text-sm text-slate-500 dark:text-slate-400 mb-1.5 font-medium">
            / month
          </span>
        </div>
      </div>
      <div className="w-14 h-14 rounded-2xl bg-cyan-50 dark:bg-cyan-950/30 flex items-center justify-center border border-cyan-100 dark:border-cyan-900/50 shadow-sm group-hover/bento:scale-110 transition-transform">
        <CreditCard className="w-7 h-7 text-cyan-500" />
      </div>
    </div>

    <div className="space-y-4 w-full relative z-10">
      <div className="w-full h-14 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 flex items-center px-5 shadow-inner">
        <div className="w-4 h-4 rounded-full border-2 border-cyan-500 mr-4 shadow-[0_0_10px_rgba(6,182,212,0.3)]" />
        <div className="w-32 h-2.5 rounded-full bg-slate-800 dark:bg-slate-700" />
      </div>
      <div className="w-full h-14 rounded-xl bg-cyan-500 text-white flex items-center justify-center text-sm font-bold shadow-[0_10px_20px_rgba(6,182,212,0.3)] hover:bg-cyan-400 transition-colors cursor-pointer group-hover/bento:shadow-[0_15px_30px_rgba(6,182,212,0.4)]">
        Subscribe Now
      </div>
    </div>
  </div>
);

const RBACHeader = () => (
  <div className="flex w-full min-h-[320px] rounded-4xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-white/5 p-8 flex-col shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] relative justify-center items-center group-hover/bento:-translate-y-2 transition-all duration-700 ease-out overflow-hidden">
    <div className="absolute inset-0 bg-violet-50/50 dark:bg-violet-950/20" />
    <svg
      className="absolute inset-0 w-full h-full opacity-30 text-violet-200 dark:text-violet-900/50"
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

    <div className="relative z-10 w-full max-w-[240px] flex flex-col gap-6">
      <div className="w-full flex justify-center">
        <div className="w-20 h-20 rounded-4xl bg-white dark:bg-slate-900 border border-violet-100 dark:border-violet-900/50 flex items-center justify-center shadow-[0_10px_30px_rgba(139,92,246,0.15)] group-hover/bento:scale-110 transition-transform duration-500">
          <Users className="w-10 h-10 text-violet-500" />
        </div>
      </div>
      <div className="flex justify-between w-full">
        <div className="flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/5 flex items-center justify-center shadow-lg group-hover/bento:-translate-x-3 group-hover/bento:-translate-y-2 transition-transform duration-500">
            <ShieldCheck className="w-6 h-6 text-emerald-500" />
          </div>
          <div className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold border border-emerald-100 dark:border-emerald-900/50">
            Manager
          </div>
        </div>
        <div className="flex flex-col items-center gap-3 mt-6">
          <div className="w-14 h-14 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/5 flex items-center justify-center shadow-lg group-hover/bento:translate-x-3 group-hover/bento:translate-y-2 transition-transform duration-500">
            <div className="w-6 h-6 rounded-full border-[3px] border-slate-400 dark:border-slate-500" />
          </div>
          <div className="px-3 py-1 rounded-full bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-[11px] font-bold border border-slate-200 dark:border-white/5">
            Guest
          </div>
        </div>
      </div>
    </div>
  </div>
);

const DesignHeader = () => (
  <div className="flex w-full min-h-[320px] rounded-4xl bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-white/5 p-8 items-center justify-center relative overflow-hidden group-hover/bento:bg-slate-100 dark:group-hover/bento:bg-slate-900/50 transition-colors duration-700">
    <div
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full border border-fuchsia-200 dark:border-fuchsia-900/50 animate-ping opacity-60"
      style={{ animationDuration: "3s" }}
    />
    <div
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full border border-fuchsia-100 dark:border-fuchsia-900/30 animate-ping opacity-40"
      style={{ animationDuration: "3s", animationDelay: "1s" }}
    />

    <div className="w-20 h-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-white/5 shadow-[0_20px_40px_-15px_rgba(217,70,239,0.15)] flex items-center justify-center z-20 group-hover/bento:-translate-y-4 group-hover/bento:translate-x-4 transition-transform duration-700 relative">
      <Layers className="w-10 h-10 text-fuchsia-500" />
      <div className="absolute -inset-3 bg-fuchsia-50 dark:bg-fuchsia-950/30 rounded-[1.8rem] -z-10 group-hover/bento:translate-y-6 group-hover/bento:-translate-x-6 transition-transform duration-700 border border-fuchsia-100 dark:border-fuchsia-900/50" />
    </div>
  </div>
);

// -----------------------------------------------------------------------------
// NEW VISUAL HEADERS (AgentNative AI Features)
// -----------------------------------------------------------------------------

const ChatHeader = () => (
  <div className="flex w-full min-h-[320px] rounded-4xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-white/5 p-8 flex-col justify-center shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] overflow-hidden relative group-hover/bento:-translate-y-2 transition-all duration-700 ease-out">
    <div className="absolute inset-0 bg-primary/5 blur-3xl opacity-50 pointer-events-none" />
    <div className="flex flex-col gap-6 relative z-10 w-full max-w-sm mx-auto">
      <div className="self-start flex items-end gap-3 w-[90%] md:w-[85%]">
        <div className="w-10 h-10 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center shrink-0 border border-primary/20 dark:border-primary/30 shadow-sm">
          <Bot className="w-5 h-5 text-primary" />
        </div>
        <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 shadow-sm rounded-3xl rounded-bl-sm p-4 w-full">
          <div className="w-1/3 h-2.5 rounded-full bg-slate-800 dark:bg-slate-700 mb-3" />
          <div className="w-3/4 h-2 rounded-full bg-slate-300 dark:bg-slate-800 mb-2.5" />
          <div className="w-1/2 h-2 rounded-full bg-slate-300 dark:bg-slate-800" />
        </div>
      </div>
      <div className="self-end flex items-end gap-3 w-[85%] md:w-[75%]">
        <div className="bg-primary border border-primary/90 shadow-[0_10px_20px_rgba(var(--primary),0.3)] rounded-3xl rounded-br-sm p-4 w-full text-primary-foreground group-hover/bento:-translate-y-2 transition-transform duration-500">
          <div className="w-1/2 h-2.5 rounded-full bg-white mb-3" />
          <div className="w-2/3 h-2 rounded-full bg-white/70" />
        </div>
      </div>
    </div>
  </div>
);

const AgentHeader = () => (
  <div className="flex w-full min-h-[320px] rounded-4xl bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-white/5 p-8 flex-col items-center justify-center shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] overflow-hidden relative group-hover/bento:-translate-y-2 transition-all duration-700 ease-out">
    <div
      className="absolute inset-0 opacity-10"
      style={{
        backgroundImage:
          "radial-gradient(circle at 2px 2px, #94a3b8 1px, transparent 0)",
        backgroundSize: "24px 24px",
      }}
    />
    <div className="relative z-10 w-full max-w-sm flex items-center justify-between group-hover/bento:scale-105 transition-transform duration-700 ease-out">
      <div className="w-24 h-28 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 rounded-2xl flex flex-col items-center justify-center relative shadow-lg -rotate-6 group-hover/bento:-rotate-12 transition-transform duration-500">
        <FileCode2 className="w-8 h-8 text-slate-400 mb-3" />
        <div className="w-10 h-1.5 rounded-full flex gap-1 mb-1">
          <div className="w-1/2 h-full bg-slate-200 dark:bg-slate-800" />
          <div className="w-1/2 h-full bg-slate-100 dark:bg-slate-700" />
        </div>
        <div className="absolute -bottom-3 px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/5 text-[9px] font-mono rounded-md shadow-sm text-fuchsia-600 dark:text-fuchsia-400 font-bold">
          prompt.md
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center relative mx-4">
        <div className="absolute w-full h-0.5 bg-fuchsia-100 dark:bg-fuchsia-900/50" />
        <div className="absolute w-full h-0.5 bg-fuchsia-300 dark:bg-fuchsia-600 animate-[pulse_2s_ease-in-out_infinite]" />
        <div className="w-14 h-14 rounded-full bg-white dark:bg-slate-900 border border-fuchsia-100 dark:border-fuchsia-900/50 flex items-center justify-center z-10 shadow-[0_10px_20px_rgba(217,70,239,0.15)] relative">
          <div className="absolute inset-0 rounded-full border border-fuchsia-400 animate-ping opacity-20 duration-1000" />
          <Cpu className="w-6 h-6 text-fuchsia-500" />
        </div>
      </div>

      <div className="w-24 h-28 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 rounded-2xl flex flex-col items-center justify-center relative shadow-lg rotate-6 group-hover/bento:rotate-12 transition-transform duration-500">
        <FileCode2 className="w-8 h-8 text-fuchsia-500 mb-3" />
        <div className="w-10 h-1.5 rounded-full flex gap-1 mb-1">
          <div className="w-3/4 h-full bg-fuchsia-400" />
          <div className="w-1/4 h-full bg-fuchsia-100 dark:bg-fuchsia-900/50" />
        </div>
        <div className="absolute -bottom-3 px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/5 text-[9px] font-mono rounded-md shadow-sm text-fuchsia-600 dark:text-fuchsia-400 font-bold">
          component.tsx
        </div>
      </div>
    </div>
  </div>
);

const LegalHeader = () => (
  <div className="flex w-full min-h-[320px] rounded-4xl bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-white/5 p-8 items-center justify-center relative overflow-hidden group-hover/bento:-translate-y-2 transition-all duration-700 ease-out">
    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-100 dark:bg-amber-950/20 blur-3xl rounded-full" />
    <div className="w-40 h-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] rounded-2xl p-5 relative z-10 group-hover/bento:-translate-y-4 transition-transform duration-700 ease-out overflow-hidden flex flex-col items-center">
      <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center mb-4 shrink-0 border border-amber-100 dark:border-amber-900/50 shadow-sm">
        <Scale className="w-6 h-6 text-amber-500" />
      </div>
      <div className="w-3/4 h-2 rounded-full bg-slate-800 dark:bg-slate-700 mb-3" />
      <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mb-2" />
      <div className="w-5/6 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mb-2" />
      <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mb-2" />

      <m.div
        animate={{ opacity: [0, 1] }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          repeatType: "reverse",
          ease: "easeInOut",
        }}
        className="w-20 h-2 rounded-full bg-amber-400 mt-2 self-start shadow-[0_0_10px_rgba(251,191,36,0.5)]"
      />
      <div className="absolute bottom-0 left-0 w-full h-2 bg-linear-to-r from-amber-400 to-orange-400" />
    </div>
  </div>
);

const EmailHeader = () => (
  <div className="flex w-full min-h-[320px] rounded-4xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-white/5 p-8 items-center justify-center relative overflow-hidden shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] group-hover/bento:-translate-y-2 transition-transform duration-700 ease-out">
    <div className="w-32 h-20 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-white/5 rounded-xl shadow-[0_10px_20px_rgba(0,0,0,0.05)] absolute top-1/2 left-1/2 -translate-x-[60%] -translate-y-[60%] -rotate-6 z-10 flex items-center justify-center group-hover/bento:-translate-x-[75%] group-hover/bento:-translate-y-[70%] group-hover/bento:-rotate-12 transition-transform duration-700 ease-out">
      <Mail className="w-8 h-8 text-sky-200" />
    </div>
    <div className="w-32 h-20 bg-white dark:bg-slate-900 border border-sky-100 dark:border-sky-900/50 rounded-xl shadow-[0_20px_40px_-10px_rgba(14,165,233,0.15)] absolute top-1/2 left-1/2 -translate-x-[40%] -translate-y-[40%] rotate-6 z-20 flex flex-col items-center justify-center group-hover/bento:-translate-x-[25%] group-hover/bento:-translate-y-[30%] group-hover/bento:rotate-12 transition-transform duration-700 ease-out">
      <Mail className="w-8 h-8 text-sky-500 mb-2" />
      <div className="w-10 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full" />
    </div>
  </div>
);

const AnalyticsAdapterHeader = () => (
  <div className="flex w-full min-h-[320px] rounded-4xl bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-white/5 p-8 items-center justify-center relative overflow-hidden shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] group-hover/bento:-translate-y-2 transition-transform duration-700 ease-out">
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#f1f5f9_0%,transparent_100%)] dark:bg-[radial-gradient(circle_at_center,rgba(30,41,59,0.5)_0%,transparent_100%)] opacity-50" />
    <div className="relative w-32 h-32 rounded-full border-8 border-white dark:border-slate-800 shadow-[0_10px_30px_rgba(0,0,0,0.05)] flex items-center justify-center z-10 group-hover/bento:scale-110 transition-transform duration-700 ease-out bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
      <div className="absolute inset-0 rounded-full border-8 border-orange-400 dark:border-orange-500 border-r-transparent border-b-transparent -rotate-45 drop-shadow-[0_0_10px_rgba(251,146,60,0.5)]" />
      <PieChart className="w-10 h-10 text-orange-500" />
    </div>
    <div className="absolute top-1/4 right-1/4 w-4 h-4 bg-orange-400 shadow-[0_0_15px_rgba(251,146,60,0.6)] rounded-full animate-pulse" />
    <div className="absolute bottom-1/4 left-1/4 w-3 h-3 bg-orange-300 shadow-[0_0_10px_rgba(253,186,116,0.6)] rounded-full" />
  </div>
);

const VoiceHeader = () => (
  <div className="flex w-full min-h-[320px] rounded-4xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-white/5 p-8 flex-col items-center justify-center shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] overflow-hidden relative group-hover/bento:-translate-y-2 transition-transform duration-700 ease-out">
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-50 dark:bg-cyan-950/20 blur-3xl rounded-full" />
    <div className="w-20 h-20 rounded-full bg-cyan-50 dark:bg-cyan-950/30 border border-cyan-100 dark:border-cyan-900/50 flex items-center justify-center relative z-10 shadow-[0_10px_30px_rgba(6,182,212,0.15)] mb-8 group-hover/bento:scale-110 transition-transform duration-500">
      <div
        className="absolute w-[180%] h-[180%] rounded-full border border-cyan-200 dark:border-cyan-900/50 animate-ping opacity-60"
        style={{ animationDuration: "3s" }}
      />
      <Mic className="w-8 h-8 text-cyan-500" />
    </div>
    <div className="flex items-end gap-2.5 z-10 h-14 px-8 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 rounded-full shadow-[0_10px_20px_rgba(0,0,0,0.05)]">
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
          className="w-2 rounded-full bg-cyan-400"
        />
      ))}
    </div>
  </div>
);

const ApiDocsHeader = () => (
  <div className="flex w-full min-h-[320px] rounded-4xl bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-white/5 p-6 flex-col justify-center items-center shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] overflow-hidden relative group-hover/bento:-translate-y-2 transition-transform duration-700 ease-out">
    <div className="w-[95%] max-w-sm h-auto bg-slate-900 rounded-2xl border border-slate-800 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] flex flex-col relative z-10 overflow-hidden font-mono group-hover/bento:scale-105 transition-transform duration-700 ease-out">
      <div className="h-10 w-full border-b border-slate-800 flex items-center px-4 gap-2 bg-slate-950/50">
        <div className="w-3 h-3 rounded-full bg-slate-700 hover:bg-rose-500 transition-colors" />
        <div className="w-3 h-3 rounded-full bg-slate-700 hover:bg-amber-500 transition-colors" />
        <div className="w-3 h-3 rounded-full bg-slate-700 hover:bg-emerald-500 transition-colors" />
      </div>
      <div className="p-6 flex flex-col gap-4 text-xs md:text-sm leading-relaxed text-slate-300">
        <div className="flex gap-4 items-center">
          <span className="text-teal-400 font-bold tracking-widest">POST</span>
          <span className="text-slate-100">/v1/checkout/session</span>
        </div>
        <div className="text-slate-500 font-mono mt-2">
          <span className="text-rose-400">Authorization</span>: Bearer
          sk_test_...
        </div>
        <div className="text-emerald-300 mt-4 bg-emerald-950/30 p-4 rounded-xl border border-emerald-900/50">
          <span className="text-slate-400 block mb-2">200 OK</span>
          "url": "https://pay.agentnative.com/..."
        </div>
      </div>
    </div>
    <Webhook className="absolute bottom-6 right-6 w-12 h-12 text-teal-50 pointer-events-none" />
  </div>
);

const JobsHeader = () => (
  <div className="flex flex-col w-full min-h-[420px] rounded-4xl bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-white/5 p-8 items-center justify-center relative overflow-hidden group-hover/bento:-translate-y-2 transition-transform duration-700 ease-out shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)]">
    <div className="relative w-28 h-28 bg-white dark:bg-slate-900 border border-rose-100 dark:border-rose-900/50 rounded-full shadow-[0_15px_30px_rgba(244,63,94,0.15)] flex items-center justify-center z-10 group-hover/bento:rotate-180 transition-transform duration-1000 ease-in-out">
      <Timer className="w-12 h-12 text-rose-500" />
      <div className="absolute 0 top-0 -right-2 w-6 h-6 rounded-full bg-rose-500 border-[3px] border-white dark:border-slate-900 shadow-sm" />
    </div>
    <div className="absolute w-[180%] h-[180%] border-2 border-rose-200/40 dark:border-rose-900/30 rounded-full border-dashed animate-[spin_15s_linear_infinite]" />
    <div className="absolute w-[140%] h-[140%] border-2 border-rose-100 dark:border-rose-900/20 rounded-full animate-[spin_20s_linear_infinite_reverse]" />
    <div className="absolute w-full h-full border border-rose-50 dark:border-rose-900/10 rounded-full animate-[spin_10s_linear_infinite]" />
  </div>
);

const I18nHeader = () => (
  <div className="flex flex-col w-full min-h-[320px] rounded-4xl bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-white/5 p-8 items-center justify-center relative overflow-hidden group-hover/bento:-translate-y-2 transition-transform duration-700 ease-out shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)]">
    <Globe
      className="w-48 h-48 text-indigo-50 dark:text-indigo-950/20 absolute z-0 group-hover/bento:scale-150 transition-transform duration-1000 ease-out -right-10 -bottom-10"
      strokeWidth={1}
    />
    <div className="flex gap-4 relative z-10 items-center justify-center w-full">
      <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 shadow-[0_10px_20px_rgba(0,0,0,0.05)] flex items-center justify-center text-lg font-bold text-slate-400 dark:text-slate-500 group-hover/bento:-translate-y-4 group-hover/bento:-rotate-6 transition-transform duration-500">
        EN
      </div>
      <div className="w-20 h-20 rounded-3xl bg-indigo-500 text-white shadow-[0_15px_30px_rgba(99,102,241,0.3)] flex items-center justify-center text-2xl font-black group-hover/bento:-translate-y-6 transition-transform duration-500 scale-110 z-20 border border-indigo-400">
        ES
      </div>
      <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 shadow-[0_10px_20px_rgba(0,0,0,0.05)] flex items-center justify-center text-lg font-bold text-slate-400 dark:text-slate-500 group-hover/bento:-translate-y-4 group-hover/bento:rotate-6 transition-transform duration-500">
        FR
      </div>
    </div>
  </div>
);

// -----------------------------------------------------------------------------
// MAIN COMPONENT
// -----------------------------------------------------------------------------

export function FeaturesSection() {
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
    <section
      className="py-24 relative overflow-hidden bg-slate-50/30 dark:bg-transparent"
      id="features"
    >
      {/* Subtle Gradient Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-primary/2.5 dark:bg-primary/10 blur-[120px] rounded-full z-0 pointer-events-none" />

      {/* Subtle Grid Background */}
      <div className="absolute inset-0 z-0 h-full w-full bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-size-[3rem_3rem] mask-[radial-gradient(ellipse_80%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

      <div className="container mx-auto px-4 flex flex-col items-center justify-center relative z-10 w-full">
        <SectionHeader
          icon={Sparkles}
          pill={t("bentoPill", { company: config.app.shortName })}
          title={t("bentoTitle")}
          description={t("bentoDescription")}
        />

        <div className="w-full max-w-7xl relative z-10">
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
