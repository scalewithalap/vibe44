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
import dynamic from "next/dynamic";
import { Hero } from "@/components/marketing/landing/hero-section";
import { LogoTicker } from "@/components/marketing/landing/clients-logos-section";
import { FeaturesSection } from "@/components/marketing/landing/features-section";

const DeveloperExperience = dynamic(
  () =>
    import("@/components/marketing/landing/developer-experience-section").then(
      (mod) => mod.DeveloperExperience,
    ),
  { ssr: true },
);

const PricingSection = dynamic(
  () =>
    import("@/components/marketing/common/pricing-section").then(
      (mod) => mod.PricingSection,
    ),
  { ssr: true },
);

const DigitalProductsSection = dynamic(
  () =>
    import("@/components/marketing/common/digital-products-section").then(
      (mod) => mod.DigitalProductsSection,
    ),
  { ssr: true },
);

const ProblemsSection = dynamic(
  () =>
    import("@/components/marketing/landing/problems-section").then(
      (mod) => mod.ProblemsSection,
    ),
  { ssr: true },
);

const ComparisonSection = dynamic(
  () =>
    import("@/components/marketing/landing/comparison-section").then(
      (mod) => mod.ComparisonSection,
    ),
  { ssr: true },
);

const TestimonialsGrid = dynamic(
  () =>
    import("@/components/marketing/landing/testimonials-section").then(
      (mod) => mod.TestimonialsGrid,
    ),
  { ssr: true },
);

const RoiCalculator = dynamic(
  () =>
    import("@/components/marketing/landing/roi-calculator-section").then(
      (mod) => mod.RoiCalculator,
    ),
  { ssr: true },
);

const FAQ = dynamic(
  () =>
    import("@/components/marketing/landing/faq-section").then(
      (mod) => mod.FAQ,
    ),
  { ssr: true },
);

import { config } from "@/lib/config";
import { generatePageMetadata, generateOrganizationSchema } from "@/lib/seo";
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

export default async function LandingPage() {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <>
      {/* JsonLd */}
      <JsonLd data={generateOrganizationSchema()} nonce={nonce} />

      {/* Hero Section */}
      <Hero>
        <LogoTicker
          logos={logos}
          title=""
          className="py-4 md:py-8 bg-transparent"
        />
      </Hero>

      {/* Features Section */}
      <FeaturesSection />

      {/* Problems Section */}
      <ProblemsSection />

      {/* Developer Experience Section */}
      <DeveloperExperience />

      {/* Comparison Section */}
      <ComparisonSection />

      {/* Testimonials Section */}
      <TestimonialsGrid />

      {/* ROI Calculator */}
      <RoiCalculator />

      {/* Pricing Section */}
      <div id="pricing">
        <PricingSection />
      </div>

      {/* Digital Products Section */}
      <DigitalProductsSection />

      {/* FAQ Section */}
      <FAQ />
    </>
  );
}
