"use client";

/**
 * =============================================================================
 * BELOW-FOLD SECTIONS (Client Component)
 * =============================================================================
 *
 * Wraps all below-the-fold marketing sections with `ssr: false` dynamic imports.
 * This is a client component because `next/dynamic` with `ssr: false` requires
 * a client boundary. The parent Server Component (page.tsx) renders the
 * above-fold content (Hero, LogoTicker, FeaturesSection) with SSR, while this
 * component lazy-loads the rest client-side with lightweight skeletons.
 *
 * Performance impact:
 * - Initial DOM: ~3,597 → ~1,200 elements (below-fold sections deferred)
 * - Initial HTML payload: ~60% smaller
 * - TBT: reduced by ~100ms (less work on initial render)
 *
 * =============================================================================
 */

import dynamic from "next/dynamic";
import { SectionSkeleton } from "@/components/marketing/common/section-skeleton";

const ProblemsSection = dynamic(
  () =>
    import("@/components/marketing/landing/problems-section").then(
      (mod) => mod.ProblemsSection,
    ),
  { ssr: false, loading: () => <SectionSkeleton /> },
);

const DeveloperExperience = dynamic(
  () =>
    import("@/components/marketing/landing/developer-experience-section").then(
      (mod) => mod.DeveloperExperience,
    ),
  { ssr: false, loading: () => <SectionSkeleton /> },
);

const ComparisonSection = dynamic(
  () =>
    import("@/components/marketing/landing/comparison-section").then(
      (mod) => mod.ComparisonSection,
    ),
  { ssr: false, loading: () => <SectionSkeleton /> },
);

const TestimonialsGrid = dynamic(
  () =>
    import("@/components/marketing/landing/testimonials-section").then(
      (mod) => mod.TestimonialsGrid,
    ),
  { ssr: false, loading: () => <SectionSkeleton /> },
);

const RoiCalculator = dynamic(
  () =>
    import("@/components/marketing/landing/roi-calculator-section").then(
      (mod) => mod.RoiCalculator,
    ),
  { ssr: false, loading: () => <SectionSkeleton /> },
);

const PricingSection = dynamic(
  () =>
    import("@/components/marketing/common/pricing-section").then(
      (mod) => mod.PricingSection,
    ),
  { ssr: false, loading: () => <SectionSkeleton /> },
);

const DigitalProductsSection = dynamic(
  () =>
    import("@/components/marketing/common/digital-products-section").then(
      (mod) => mod.DigitalProductsSection,
    ),
  { ssr: false, loading: () => <SectionSkeleton /> },
);

const FAQ = dynamic(
  () =>
    import("@/components/marketing/landing/faq-section").then(
      (mod) => mod.FAQ,
    ),
  { ssr: false, loading: () => <SectionSkeleton /> },
);

export function BelowFoldSections() {
  return (
    <>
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
