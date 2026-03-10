import type { MetaRecord } from "nextra";

/**
 * Root sidebar configuration for end-user documentation (Help Center).
 * Defines page order, titles, and navigation structure.
 *
 * @see https://nextra.site/docs/file-conventions/meta-file
 */
const meta: MetaRecord = {
  index: {
    title: "🏠 Docs Home",
    theme: {
      breadcrumb: false,
    },
  },

  // --- Getting Started ---
  "-- Getting Started": {
    type: "separator",
    title: "🚀 Getting Started",
  },
  "getting-started": {
    title: "Quick Start Guide",
    theme: { breadcrumb: false },
  },
  account: {
    title: "Account & Profile",
    theme: { breadcrumb: false },
  },

  // --- Features ---
  "-- Features": {
    type: "separator",
    title: "🔥 Features",
  },
  dashboard: {
    title: "Dashboard",
    theme: { breadcrumb: false },
  },
  projects: {
    title: "Projects",
    theme: { breadcrumb: false },
  },
  organizations: {
    title: "Organizations & Teams",
    theme: { breadcrumb: false },
  },
  "ai-chat": {
    title: "AI Chat & Voice",
    theme: { breadcrumb: false },
  },
  tickets: {
    title: "Support Tickets",
    theme: { breadcrumb: false },
  },

  // --- Billing ---
  "-- Billing": {
    type: "separator",
    title: "💰 Billing & Rewards",
  },
  billing: {
    title: "Plans & Billing",
    theme: { breadcrumb: false },
  },
  affiliate: {
    title: "Affiliate Program",
    theme: { breadcrumb: false },
  },

  // --- Resources ---
  "-- Resources": {
    type: "separator",
    title: "📚 Resources",
  },
  "security-and-privacy": {
    title: "Security & Privacy",
    theme: { breadcrumb: false },
  },
  faq: {
    title: "FAQ",
    theme: { breadcrumb: false },
  },
};

export default meta;
