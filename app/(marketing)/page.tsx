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
import { Hero } from "@/components/marketing/landing/hero-section";
import { LogoTicker } from "@/components/marketing/landing/clients-logos-section";
import { BelowFoldSections } from "@/components/marketing/landing/below-fold-sections";

import {
  generatePageMetadata,
  generateOrganizationSchema,
  generateWebsiteSchema,
  generateSoftwareApplicationSchema,
  generateFAQSchema,
} from "@/lib/seo";
import { getTranslations } from "next-intl/server";
import { config, isTrialEnabled } from "@/lib/config";
import { JsonLd } from "@/components/global/json-ld";
import { Metadata } from "next";
import { headers } from "next/headers";

// =============================================================================
// METADATA
// =============================================================================

/**
 * Generate Metadata.
 */
export async function generateMetadata(): Promise<Metadata> {
  return generatePageMetadata({
    title: `${config.app.shortName} - ${config.app.tagline}`,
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

export default async function LandingPage() {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const tFaq = await getTranslations("FAQ");

  const faqs = [
    {
      question: tFaq("items.0.question"),
      answer: tFaq("items.0.answer"),
    },
    {
      question: tFaq("items.1.question"),
      answer: isTrialEnabled()
        ? tFaq("items.1.answer", { days: config.trial.durationDays })
        : tFaq("items.1.answer_no_trial"),
    },
    {
      question: tFaq("items.2.question"),
      answer: tFaq("items.2.answer"),
    },
    {
      question: tFaq("items.3.question"),
      answer: tFaq("items.3.answer"),
    },
    {
      question: tFaq("items.4.question"),
      answer: tFaq("items.4.answer"),
    },
    {
      question: tFaq("items.5.question"),
      answer: tFaq("items.5.answer"),
    },
    {
      question: tFaq("items.6.question"),
      answer: tFaq("items.6.answer"),
    },
  ];

  return (
    <>
      {/* Structured Data for SEO & AEO */}
      <JsonLd data={generateOrganizationSchema()} nonce={nonce} />
      <JsonLd data={generateWebsiteSchema()} nonce={nonce} />
      <JsonLd data={generateSoftwareApplicationSchema()} nonce={nonce} />
      <JsonLd data={generateFAQSchema(faqs)} nonce={nonce} />

      {/* Hero Section */}
      <Hero>
        <LogoTicker
          logos={logos}
          title=""
          className="py-4 md:py-8 bg-transparent"
        />
      </Hero>

      {/* All content sections — viewport-gated for performance */}
      <BelowFoldSections />
    </>
  );
}
