/**
 * =============================================================================
 * LANDING PAGE
 * =============================================================================
 *
 * The primary marketing interface using the "Midnight Zinc" + "Glassmorphism 2.0" aesthetic.
 *
 * DESIGN PHILOSOPHY:
 * - **Conversion-First**: Layout prioritizes CTA placement and trust signals (logos, testimonials).
 * - **Visual Hierarchy**: Uses "Bento" grids and "Spotlight" cards to break up dense information.
 * - **Performance**: Heavy components (like calculators) are isolated or lazy-loaded where possible.
 *
 * @see /lib/config.ts for global app usage.
 */

// =============================================================================
// IMPORTS
// =============================================================================
import type { Metadata } from "next";
import { Code } from "lucide-react";
import { Hero } from "@/components/marketing/hero";
import { LogoTicker } from "@/components/marketing/clientlogos";
import { BentoGrid } from "@/components/marketing/bento-grid";
import { PricingSection } from "@/components/marketing/pricing-section";
import { Problem } from "@/components/marketing/problem";
import { Comparison } from "@/components/marketing/comparison";
import { TestimonialsGrid } from "@/components/marketing/testimonials";
import { CTA } from "@/components/marketing/cta";
import { RoiCalculator } from "@/components/marketing/unique/roi-calculator";
import {
  CodeBrowser,
  CodeBlock,
} from "@/components/marketing/unique/code-browser";
import { SpotlightCard } from "@/components/marketing/unique/spotlight-card";
import { ButtonLead } from "@/components/marketing/interactive";
import { config } from "@/lib/config";

// =============================================================================
// METADATA
// =============================================================================

export function generateMetadata(): Metadata {
  return {
    title: config.app.name,
    description: config.app.description,
    openGraph: {
      title: config.app.name,
      description: config.app.description,
      url: config.app.url,
      siteName: config.app.name,
      locale: "en_US",
      type: "website",
      images: [
        {
          url: config.app.seo.ogImage,
          width: 1200,
          height: 630,
          alt: config.app.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: config.app.name,
      description: config.app.description,
      images: [config.app.seo.ogImage],
      creator: config.app.seo.twitterHandle,
    },
  };
}

// =============================================================================
// DATA
// =============================================================================

const logos = [
  { src: "/clients/logos/logo-1.png", alt: "Acme Corp" },
  { src: "/clients/logos/logo-2.png", alt: "Global Tech" },
  { src: "/clients/logos/logo-3.png", alt: "Nebula" },
  { src: "/clients/logos/logo-4.png", alt: "Trio" },
  { src: "/clients/logos/logo-5.png", alt: "Fox Run" },
  { src: "/clients/logos/logo-6.png", alt: "Goldline" },
];

// ... imports
import { useTranslations } from "next-intl";

// ... metadata ...

// ... data (logos, quotes, etc. - keep as static for now or move to component to translate if needed) ...

// ... LandingPage ...

const TESTIMONIAL_AVATARS = [
  "https://i.pravatar.cc/150?u=sarah",
  "https://i.pravatar.cc/150?u=michael",
  "https://i.pravatar.cc/150?u=elena",
  "https://i.pravatar.cc/150?u=jack",
  "https://i.pravatar.cc/150?u=jill",
  "https://i.pravatar.cc/150?u=alap",
  "https://i.pravatar.cc/150?u=jane",
  "https://i.pravatar.cc/150?u=jenny",
  "https://i.pravatar.cc/150?u=james",
];

export default function LandingPage() {
  const t = useTranslations("LandingPage");
  const tHero = useTranslations("Hero");
  const tFeatures = useTranslations("Features");
  const tPain = useTranslations("LandingPage"); // reuse LandingPage namespace for pain points

  const painPoints = [
    {
      title: tPain("painIntegration"),
      description: tPain("painIntegrationDesc"),
    },
    {
      title: tPain("painDesign"),
      description: tPain("painDesignDesc"),
    },
    {
      title: tPain("painSecurity"),
      description: tPain("painSecurityDesc"),
    },
  ];

  const comparisonFeatures = [
    { name: tFeatures("nextjs"), product: true, competitor: true },
    { name: tFeatures("auth"), product: true, competitor: false },
    { name: tFeatures("payments"), product: true, competitor: false },
    { name: tFeatures("database"), product: true, competitor: false },
    { name: tFeatures("marketing"), product: true, competitor: false },
    { name: tFeatures("updates"), product: true, competitor: false },
  ];

  const testimonials = TESTIMONIAL_AVATARS.map((avatar, i) => ({
    name: t(`items.${i}.author`),
    role: t(`items.${i}.role`),
    avatar: avatar,
    content: t(`items.${i}.body`),
    rating: 5,
  }));

  return (
    <>
      <Hero
        pill={tHero("pill", { company: config.app.shortName })}
        title={
          <>
            {tHero("title")} <br />
            <span className="block font-heading italic text-primary font-semibold mt-2">
              {tHero("titleHighlight")}
            </span>
          </>
        }
        description={tHero("description", { company: config.app.shortName })}
        primaryCta={{ text: tHero("primaryCta"), href: "/signup" }}
        showMockup={false}
        trustedBy={tHero("trustedBy")}
      >
        <LogoTicker
          logos={logos}
          title=""
          className="py-4 md:py-8 bg-transparent"
        />
      </Hero>

      {/* Bento Grid Features */}
      {/* Bento Grid Features */}
      {/* BentoGrid handles its own internal translations */}
      <BentoGrid />

      <Problem
        title={t("problemTitle")}
        description={t("problemDescription")}
        problems={painPoints}
      />

      {/* Developer Experience Section */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl mb-6">
                {t("devTitle")}
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                {t("devDescription")}
              </p>

              <SpotlightCard className="p-8 mb-8 bg-muted/30 border-primary/20 backdrop-blur-md">
                <h3 className="font-bold text-xl mb-2 flex items-center gap-2">
                  <Code className="h-5 w-5 text-primary" />
                  {t("devTypeSafe")}
                </h3>
                <p className="text-muted-foreground">{t("devTypeSafeDesc")}</p>
              </SpotlightCard>

              <ButtonLead>{t("waitlistCta")}</ButtonLead>
            </div>
            <div className="lg:pl-10">
              <CodeBrowser title="db/schema.ts">
                <CodeBlock
                  code={`import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name"),
  plan: text("plan").default("free"),
  createdAt: timestamp("created_at").defaultNow(),
});`}
                />
              </CodeBrowser>
            </div>
          </div>
        </div>
      </section>

      {/* ROI Calculator */}
      <section className="py-24 bg-muted/30 relative overflow-hidden">
        {/* Decorative background blur */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none">
          <div className="absolute top-20 left-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-72 h-72 bg-indigo-500/5 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl mb-4">
              {t("roiTitle")}
            </h2>
            <p className="text-lg text-muted-foreground">
              {t("roiDescription")}
            </p>
          </div>
          <RoiCalculator />
        </div>
      </section>

      <div className="flex items-center justify-center mx-auto px-4 relative z-10">
        <Comparison
          title={t("comparisonTitle")}
          description={t("comparisonDescription")}
          productName={config.app.name}
          competitorName={t("comparisonCompetitor")}
          features={comparisonFeatures}
        />
      </div>

      <div id="pricing">
        <PricingSection />
      </div>

      <TestimonialsGrid
        title={t("testimonialsTitle")}
        description={t("testimonialsDescription")}
        testimonials={testimonials}
      />

      <CTA
        title={t("ctaTitle")}
        description={t("ctaDescription")}
        ctaText={t("ctaCta")}
        ctaHref="/signup"
      />
    </>
  );
}
