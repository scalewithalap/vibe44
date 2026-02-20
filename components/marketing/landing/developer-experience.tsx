"use client";

/**
 * =============================================================================
 * DEVELOPER EXPERIENCE (V3)
 * =============================================================================
 *
 * Highly visual, massive structured stacked-card layout displaying technical capabilities.
 * "Engineered for 10x Developers".
 *
 * USAGE:
 * \`\`\`tsx
 * <DeveloperExperience />
 * \`\`\`
 *
 * DESIGN: Glassmorphism 2.0 — Stacked columns, laser scanners, live typing, and distinct primary colors.
 *
 * =============================================================================
 */

import { useState, useEffect } from "react";
import { m, AnimatePresence } from "motion/react";
import { useTranslations } from "next-intl";
import {
  ShieldCheck,
  Layers,
  Bot,
  Code2,
  Sparkles,
  Users,
  ShieldAlert,
  Megaphone,
} from "lucide-react";
import { config } from "@/lib/config";
import {
  CodeBrowser,
  CodeBlock,
} from "@/components/marketing/unique/code-browser";

// --- Subcomponents for Live Code ---

/**
 * TypewriterCode
 * Simulates streaming AI response inside a CodeBlock
 */
function TypewriterCode({ code }: { code: string }) {
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    let idx = 0;
    let timer: NodeJS.Timeout;

    const type = () => {
      setDisplayed(code.slice(0, idx));
      idx++;
      if (idx <= code.length) {
        timer = setTimeout(type, 15); // typing speed
      } else {
        // Pause at the end, then restart
        timer = setTimeout(() => {
          idx = 0;
          type();
        }, 4000);
      }
    };

    type();
    return () => clearTimeout(timer);
  }, [code]);

  return (
    <CodeBlock
      code={
        displayed +
        (displayed.length < code.length ||
        Math.floor(Date.now() / 500) % 2 === 0
          ? "▋"
          : "")
      }
    />
  );
}

export function DeveloperExperience() {
  const t = useTranslations("LandingPage");

  // Adapter Switcher Logic (Card 2)
  const adapterCodes = [
    `// Stripe Configuration\nexport const paymentProvider = new StripeAdapter({\n  apiKey: process.env.STRIPE_SECRET_KEY,\n  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET\n});`,
    `// Lemon Squeezy Config\nexport const paymentProvider = new LemonSqueezyAdapter({\n  apiKey: process.env.LEMON_SQUEEZY_API_KEY,\n  webhookSecret: process.env.LS_WEBHOOK_SECRET\n});`,
    `// Polar Configuration\nexport const paymentProvider = new PolarAdapter({\n  accessToken: process.env.POLAR_ACCESS_TOKEN,\n  webhookSecret: process.env.POLAR_WEBHOOK_SECRET\n});`,
  ];

  const [adapterIdx, setAdapterIdx] = useState(0);

  useEffect(() => {
    const int = setInterval(() => setAdapterIdx((i) => (i + 1) % 3), 3000);
    return () => clearInterval(int);
  }, []);

  return (
    <section className="py-32 bg-background relative overflow-hidden">
      {/* Background Ambience Layers */}
      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-[-10%] w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute top-[40%] right-[-10%] w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[10%] w-[700px] h-[700px] bg-fuchsia-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="container mx-auto px-4 flex flex-col justify-center items-center relative z-10 w-full">
        {/* Header */}
        <div className="text-center max-w-4xl mb-12 flex flex-col items-center">
          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-sm font-medium mb-6 shadow-xl shadow-destructive/5"
          >
            <Code2 className="w-4 h-4 text-primary" />
            <span className="bg-linear-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              {t("devPill")}
            </span>
          </m.div>

          <m.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-heading max-w-3xl text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-3 pb-2 bg-linear-to-br from-foreground to-foreground/70 bg-clip-text text-transparent"
          >
            {t("devTitle")}
          </m.h2>

          <m.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="font-body text-xl text-muted-foreground leading-tight"
          >
            {t("devDescription", { company: config.app.shortName })}
          </m.p>
        </div>

        {/* Feature Grid: Massive Stacked Panels */}
        <div className="flex flex-col gap-8 w-full max-w-7xl">
          {/* Card 1: Type Safety (Left Text, Right Code) */}
          <m.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden group/card hover:border-primary/30 transition-colors duration-700 shadow-2xl"
          >
            <div className="lg:col-span-5 p-10 lg:p-14 xl:p-16 flex flex-col justify-center relative">
              <div className="absolute inset-0 bg-linear-to-br from-primary/10 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-700" />
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center text-primary mb-8 shadow-xl shadow-primary/20 group-hover/card:scale-110 transition-transform duration-500">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h3 className="font-heading text-3xl font-bold mb-4 flex items-center gap-3">
                  {t("devFeature1Title")}
                  <Sparkles className="w-5 h-5 text-primary animate-pulse opacity-0 group-hover/card:opacity-100 transition-opacity duration-500" />
                </h3>
                <p className="font-body text-muted-foreground text-lg leading-relaxed">
                  {t("devFeature1Desc")}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 bg-black/30 relative lg:border-l border-white/5 p-6 lg:p-10 flex items-center justify-center min-h-[400px]">
              <div className="absolute inset-0 bg-primary/5 blur-3xl opacity-50" />
              <CodeBrowser
                title="db/schema.ts"
                className="relative z-10 w-full shadow-2xl border-white/10"
              >
                <div className="relative overflow-hidden">
                  {/* Dynamic Laser Object Scanning the Schema */}
                  <m.div
                    animate={{ top: ["-20%", "120%"] }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="absolute left-0 w-full h-[80px] bg-linear-to-b from-transparent via-primary/10 to-primary/40 border-b-2 border-primary z-20 pointer-events-none"
                  />
                  <CodeBlock
                    code={`import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/**
 * Users Table
 * Full type safety from database to frontend.
 */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name"),
  role: text("role").default("user"),
  plan: text("plan").default("free"),
});`}
                  />
                </div>
              </CodeBrowser>
            </div>
          </m.div>

          {/* Card 2: Universal Adapters (Right Text, Left Code) */}
          <m.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden group/card hover:border-cyan-500/30 transition-colors duration-700 shadow-2xl"
          >
            <div className="lg:col-span-7 bg-black/30 relative lg:border-r border-white/5 p-6 lg:p-10 flex items-center justify-center min-h-[400px] order-last lg:order-first">
              <div className="absolute inset-0 bg-cyan-500/5 blur-3xl opacity-50" />
              <CodeBrowser
                title="lib/payments.ts"
                className="relative z-10 w-full shadow-2xl border-white/10 min-h-[180px]"
              >
                <AnimatePresence mode="popLayout">
                  <m.div
                    key={adapterIdx}
                    initial={{ opacity: 0, filter: "blur(8px)", y: 15 }}
                    animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                    exit={{ opacity: 0, filter: "blur(8px)", y: -15 }}
                    transition={{ duration: 0.4, type: "spring", bounce: 0 }}
                  >
                    <CodeBlock code={adapterCodes[adapterIdx]} />
                  </m.div>
                </AnimatePresence>
              </CodeBrowser>
            </div>

            <div className="lg:col-span-5 p-10 lg:p-14 xl:p-16 flex flex-col justify-center relative">
              <div className="absolute inset-0 bg-linear-to-bl from-cyan-500/10 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-700" />
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-cyan-500/5 flex items-center justify-center text-cyan-400 mb-8 shadow-xl shadow-cyan-500/20 group-hover/card:scale-110 transition-transform duration-500">
                  <Layers className="w-8 h-8" />
                </div>
                <h3 className="font-heading text-3xl font-bold mb-4 flex items-center gap-3">
                  {t("devFeature2Title")}
                  <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse opacity-0 group-hover/card:opacity-100 transition-opacity duration-500" />
                </h3>
                <p className="font-body text-muted-foreground text-lg leading-relaxed">
                  {t("devFeature2Desc")}
                </p>
              </div>
            </div>
          </m.div>

          {/* Card 3: Agentic Infrastructure (Left Text, Right Code) */}
          <m.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden group/card hover:border-fuchsia-500/30 transition-colors duration-700 shadow-2xl"
          >
            <div className="lg:col-span-5 p-10 lg:p-14 xl:p-16 flex flex-col justify-center relative">
              <div className="absolute inset-0 bg-linear-to-br from-fuchsia-500/10 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-700" />
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-fuchsia-500/5 flex items-center justify-center text-fuchsia-400 mb-8 shadow-xl shadow-fuchsia-500/20 group-hover/card:scale-110 transition-transform duration-500">
                  <Bot className="w-8 h-8" />
                </div>
                <h3 className="font-heading text-3xl font-bold mb-4 flex items-center gap-3">
                  {t("devFeature3Title")}
                  <Sparkles className="w-5 h-5 text-fuchsia-400 animate-pulse opacity-0 group-hover/card:opacity-100 transition-opacity duration-500" />
                </h3>
                <p className="font-body text-muted-foreground text-lg leading-relaxed">
                  {t("devFeature3Desc")}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 bg-black/30 relative lg:border-l border-white/5 p-6 lg:p-10 flex items-center justify-center min-h-[400px]">
              <div className="absolute inset-0 bg-fuchsia-500/5 blur-3xl opacity-50" />
              <CodeBrowser
                title="actions/agent.ts"
                className="relative z-10 w-full shadow-2xl border-white/10 min-h-[220px]"
              >
                <div className="relative">
                  {/* Dynamic Streamed Text Component */}
                  <TypewriterCode
                    code={`import { generateText } from "ai";
import { google } from "@ai-sdk/google";

// 1. Semantic Database Search (RAG)
// 2. Stream generation back to the front-end
export async function runAgent(query: string) {
  const context = await searchVectorDB(query);
  
  return generateText({
    model: google("gemini-2.5-flash-lite"),
    prompt: \`\${context}\\n\\n\${query}\`,
  });
}`}
                  />
                </div>
              </CodeBrowser>
            </div>
          </m.div>
          {/* Card 4: Enterprise RBAC & Multi-Tenancy (Right Text, Left Code) */}
          <m.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden group/card hover:border-emerald-500/30 transition-colors duration-700 shadow-2xl"
          >
            <div className="lg:col-span-7 bg-black/30 relative lg:border-r border-white/5 p-6 lg:p-10 flex items-center justify-center min-h-[400px] order-last lg:order-first">
              <div className="absolute inset-0 bg-emerald-500/5 blur-3xl opacity-50" />
              <CodeBrowser
                title="supabase/schema.sql"
                className="relative z-10 w-full shadow-2xl border-white/10 min-h-[180px]"
              >
                <div className="relative overflow-hidden">
                  {/* Security Policy Scanner */}
                  <m.div
                    animate={{ top: ["-10%", "110%"] }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute left-0 w-full h-[60px] bg-linear-to-b from-transparent via-emerald-500/10 to-emerald-500/40 border-b-2 border-emerald-500/50 z-20 pointer-events-none"
                  />
                  <CodeBlock
                    code={`-- Row Level Security (RLS) Policy
-- Only org members can view organization data

CREATE POLICY "Enable read access for organization members"
ON "public"."organizations"
AS PERMISSIVE FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM org_members
    WHERE org_members.org_id = organizations.id
    AND org_members.user_id = auth.uid()
  )
);`}
                  />
                </div>
              </CodeBrowser>
            </div>

            <div className="lg:col-span-5 p-10 lg:p-14 xl:p-16 flex flex-col justify-center relative">
              <div className="absolute inset-0 bg-linear-to-bl from-emerald-500/10 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-700" />
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/5 flex items-center justify-center text-emerald-400 mb-8 shadow-xl shadow-emerald-500/20 group-hover/card:scale-110 transition-transform duration-500">
                  <Users className="w-8 h-8" />
                </div>
                <h3 className="font-heading text-3xl font-bold mb-4 flex items-center gap-3">
                  {t("devFeature4Title")}
                  <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse opacity-0 group-hover/card:opacity-100 transition-opacity duration-500" />
                </h3>
                <p className="font-body text-muted-foreground text-lg leading-relaxed">
                  {t("devFeature4Desc")}
                </p>
              </div>
            </div>
          </m.div>

          {/* Card 5: Edge Defenses & Rate Limiting (Left Text, Right Code) */}
          <m.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden group/card hover:border-violet-500/30 transition-colors duration-700 shadow-2xl"
          >
            <div className="lg:col-span-5 p-10 lg:p-14 xl:p-16 flex flex-col justify-center relative">
              <div className="absolute inset-0 bg-linear-to-br from-violet-500/10 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-700" />
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-violet-500/5 flex items-center justify-center text-violet-400 mb-8 shadow-xl shadow-violet-500/20 group-hover/card:scale-110 transition-transform duration-500">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <h3 className="font-heading text-3xl font-bold mb-4 flex items-center gap-3">
                  {t("devFeature5Title")}
                  <Sparkles className="w-5 h-5 text-violet-400 animate-pulse opacity-0 group-hover/card:opacity-100 transition-opacity duration-500" />
                </h3>
                <p className="font-body text-muted-foreground text-lg leading-relaxed">
                  {t("devFeature5Desc")}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 bg-black/30 relative lg:border-l border-white/5 p-6 lg:p-10 flex items-center justify-center min-h-[400px]">
              <div className="absolute inset-0 bg-violet-500/5 blur-3xl opacity-50" />
              <CodeBrowser
                title="middleware.ts"
                className="relative z-10 w-full shadow-2xl border-white/10 min-h-[220px]"
              >
                <div className="relative overflow-hidden">
                  {/* Simulated Incoming Requests being Rate Limited */}
                  <div className="absolute top-4 right-4 flex flex-col items-end gap-2 z-20 pointer-events-none">
                    <m.div
                      animate={{ opacity: [0, 1, 0], x: [20, 0, -20] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 0 }}
                      className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded backdrop-blur-md"
                    >
                      200 OK
                    </m.div>
                    <m.div
                      animate={{ opacity: [0, 1, 0], x: [20, 0, -20] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 0.6 }}
                      className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded backdrop-blur-md"
                    >
                      200 OK
                    </m.div>
                    <m.div
                      animate={{
                        opacity: [0, 1, 0],
                        x: [20, 0, -5],
                        scale: [1, 1, 1.1],
                      }}
                      transition={{ duration: 2, repeat: Infinity, delay: 1.2 }}
                      className="text-xs font-mono text-destructive bg-destructive/10 border border-destructive/30 px-2 py-0.5 rounded backdrop-blur-md font-bold"
                    >
                      429 BLOCKED
                    </m.div>
                  </div>
                  <CodeBlock
                    code={`import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Sliding Window Rate Limiter
// Triggers auto-ban circuit breaker on 5+ violations
const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(20, "10 s"),
  analytics: true,
});

export async function middleware(request: NextRequest) {
  const ip = request.ip ?? "127.0.0.1";
  const { success } = await ratelimit.limit(ip);
  
  if (!success) {
    return new Response("Too Many Requests", { status: 429 });
  }
}`}
                  />
                </div>
              </CodeBrowser>
            </div>
          </m.div>

          {/* Card 6: Affiliate Engine (Right Text, Left Code) */}
          <m.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden group/card hover:border-amber-500/30 transition-colors duration-700 shadow-2xl"
          >
            <div className="lg:col-span-7 bg-black/30 relative lg:border-r border-white/5 p-6 lg:p-10 flex items-center justify-center min-h-[400px] order-last lg:order-first">
              <div className="absolute inset-0 bg-amber-500/5 blur-3xl opacity-50" />
              <CodeBrowser
                title="app/api/webhooks/route.ts"
                className="relative z-10 w-full shadow-2xl border-white/10 min-h-[260px]"
              >
                <div className="relative overflow-hidden">
                  {/* Floating Payout Animations */}
                  <m.div
                    animate={{ opacity: [0, 1, 0], y: [10, -30] }}
                    transition={{ duration: 2.5, repeat: Infinity, delay: 0.2 }}
                    className="absolute bottom-8 right-12 z-20 text-amber-400 font-mono font-bold pointer-events-none"
                  >
                    +$49.00
                  </m.div>
                  <m.div
                    animate={{ opacity: [0, 1, 0], y: [10, -30] }}
                    transition={{ duration: 2.5, repeat: Infinity, delay: 1.5 }}
                    className="absolute bottom-16 right-24 z-20 text-emerald-400 font-mono font-bold pointer-events-none"
                  >
                    +$99.00
                  </m.div>
                  <CodeBlock
                    code={`// Cross-reference checkout session with affiliate tracking
const referralCookie = req.cookies.get("agentnative_ref")?.value;

if (referralCookie && paymentData.status === "paid") {
  // Line item attribution
  await db.insert(referrals).values({
    affiliateId: referralCookie,
    referredUserId: user.id,
    checkoutSessionId: paymentData.id,
    amountCents: paymentData.amountTotal,
    status: "converted"
  });
  
  // Calculate commission & log payout
  await processCommissionQueue(referralCookie);
}`}
                  />
                </div>
              </CodeBrowser>
            </div>

            <div className="lg:col-span-5 p-10 lg:p-14 xl:p-16 flex flex-col justify-center relative">
              <div className="absolute inset-0 bg-linear-to-bl from-amber-500/10 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-700" />
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/5 flex items-center justify-center text-amber-400 mb-8 shadow-xl shadow-amber-500/20 group-hover/card:scale-110 transition-transform duration-500">
                  <Megaphone className="w-8 h-8" />
                </div>
                <h3 className="font-heading text-3xl font-bold mb-4 flex items-center gap-3">
                  {t("devFeature6Title")}
                  <Sparkles className="w-5 h-5 text-amber-400 animate-pulse opacity-0 group-hover/card:opacity-100 transition-opacity duration-500" />
                </h3>
                <p className="font-body text-muted-foreground text-lg leading-relaxed">
                  {t("devFeature6Desc")}
                </p>
              </div>
            </div>
          </m.div>
        </div>
      </div>
    </section>
  );
}
