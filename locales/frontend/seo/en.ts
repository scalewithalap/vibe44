/**
 * =============================================================================
 * FRONTEND LOCALE — SEO Metadata (en)
 * =============================================================================
 *
 * This module contains global metadata strings used for SEO tags:
 * - Open Graph titles and descriptions
 * - Twitter card data
 * - Default page titles
 *
 * @module locales/frontend/seo/en
 * =============================================================================
 */

const messages = {
  Metadata: {
    title: "{company} | The Ultimate Next.js 14 SaaS Starter Kit",
    description:
      "Build your SaaS faster with our production-ready starter kit. Includes Authentication, Payments, Database, and more.",
    keywords:
      "Next.js, React, Tailwind CSS, SaaS, Starter Kit, Boilerplate, Stripe, Supabase, Auth, Payments",
    ogImageAlt: "AgentNative SaaS Starter Kit Preview",
    twitterCreator: "@agentnative",
    twitterSite: "@agentnative",
    category: "technology",
    classification: "Software",
    creator: "AgentNative Team",
    publisher: "AgentNative Inc.",
  },
} as const;

export default messages;
