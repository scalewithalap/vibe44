/**
 * =============================================================================
 * PRICING PAGE
 * =============================================================================
 *
 * Public pricing page displaying subscription tiers from central config.
 *
 * ARCHITECTURE:
 * - **Data Source**: Uses `PRICING_TIERS` from `lib/config.ts` as single source of truth.
 * - **Checkout Flow**: Paid tiers trigger `createCheckout` server action.
 * - **Design**: "Glass 2.0" surfaces per SKILL.md with colored ambient shadows.
 *
 * @see lib/config.ts - Pricing tier definitions
 * @see app/actions/billing.ts - Checkout server action
 */

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  getAvailableTiers,
  config,
  isLifetimePurchasesEnabled,
  isTrialEnabled,
  isDigitalProductsEnabled,
} from "@/lib/config";
import { PricingSection } from "@/components/marketing/common/pricing-section";
import { DigitalProductsSection } from "@/components/marketing/common/digital-products-section";
import { FAQ } from "@/components/marketing/landing/faq-section";
import { generatePageMetadata, generateProductSchema } from "@/lib/seo";
import { JsonLd } from "@/components/global/json-ld";
import { headers } from "next/headers";

/**
 * Generate Metadata.
 */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Pricing");
  return generatePageMetadata({
    title: t("metaTitle"),
    description: t("metaDescription"),
    keywords: ["pricing", "SaaS pricing", "subscription plans"],
  });
}

export default async function PricingPage() {
  // Get tiers from central config
  const tiers = getAvailableTiers();
  const t = await getTranslations("Pricing");
  const tFaq = await getTranslations("FAQ");
  const tCommon = await getTranslations("Common");
  const nonce = (await headers()).get("x-nonce") ?? undefined;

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
      answer: isLifetimePurchasesEnabled()
        ? tFaq("items.4.answer", { we: tCommon("we") })
        : tFaq("items.4_monthly.answer"),
    },
  ];

  return (
    <>
      {tiers
        .filter((tier) => tier.monthlyPriceInCents > 0)
        .map((tier) => (
          <JsonLd
            key={tier.id}
            nonce={nonce}
            data={generateProductSchema({
              name: `${config.app.shortName} ${tier.name}`,
              description: tier.description || tier.name,
              price: tier.monthlyPriceInCents / 100,
            })}
          />
        ))}
      <PricingSection
        title={t("title")}
        description={t("description")}
        tiers={tiers}
      />

      {/* Digital Products Section */}
      {isDigitalProductsEnabled() && <DigitalProductsSection />}

      <FAQ
        title={tFaq("title")}
        description={tFaq("description")}
        items={faqs}
      />
    </>
  );
}
