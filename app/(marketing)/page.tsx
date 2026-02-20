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
import { DeveloperExperience } from "@/components/marketing/landing/developer-experience";
import { Hero } from "@/components/marketing/landing/hero";
import { LogoTicker } from "@/components/marketing/landing/clientlogos";
import { BentoGrid } from "@/components/marketing/landing/features-section";
import { PricingSection } from "@/components/marketing/common/pricing-section";
import { Problem } from "@/components/marketing/landing/problems-section";
import { Comparison } from "@/components/marketing/landing/comparison";
import { TestimonialsGrid } from "@/components/marketing/landing/testimonials";
import { CTA } from "@/components/marketing/landing/cta";
import { RoiCalculator } from "@/components/marketing/landing/roi-calculator";
import { config } from "@/lib/config";
import { generatePageMetadata, generateOrganizationSchema } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

// =============================================================================
// METADATA
// =============================================================================

/**
 * Generate Metadata.
 */
export function generateMetadata(): Metadata {
  return generatePageMetadata({
    title: config.app.name,
    description: config.app.description,
  });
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

import { getTranslations } from "next-intl/server";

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

export default async function LandingPage() {
  const t = await getTranslations("LandingPage");
  const tHero = await getTranslations("Hero");
  const tFeatures = await getTranslations("Features");
  const tPain = await getTranslations("LandingPage");

  const painPoints = [
    {
      title: tPain("painHallucination"),
      description: tPain("painHallucinationDesc"),
    },
    {
      title: tPain("painChat"),
      description: tPain("painChatDesc"),
    },
    {
      title: tPain("painVendor"),
      description: tPain("painVendorDesc"),
    },
    {
      title: tPain("painSecurity"),
      description: tPain("painSecurityDesc"),
    },
    {
      title: tPain("painLegal"),
      description: tPain("painLegalDesc"),
    },
    {
      title: tPain("painUi"),
      description: tPain("painUiDesc"),
    },
    {
      title: tPain("painEmail"),
      description: tPain("painEmailDesc"),
    },
    {
      title: tPain("painJobs"),
      description: tPain("painJobsDesc"),
    },
    {
      title: tPain("painAnalytics"),
      description: tPain("painAnalyticsDesc"),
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
      <JsonLd data={generateOrganizationSchema()} />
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

      {/* BentoGrid handles its own internal translations */}
      <BentoGrid />

      <Problem
        pill={t("problemPill", { company: config.app.shortName })}
        title={t("problemTitle")}
        description={t("problemDescription")}
        problems={painPoints}
        hoverHint={t("problemHoverHint")}
        terminalLogLabel={t("problemTerminalLog")}
      />

      {/* Developer Experience Section */}
      <DeveloperExperience />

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
