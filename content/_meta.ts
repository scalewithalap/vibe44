import type { MetaRecord } from "nextra";

/**
 * Root sidebar configuration for end-user documentation (Help Center).
 * Defines page order, titles, and navigation structure.
 *
 * @see https://nextra.site/docs/file-conventions/meta-file
 */
const meta: MetaRecord = {
  index: "Help Center",

  // --- Getting Started ---
  "-- Getting Started": {
    type: "separator",
    title: "Getting Started",
  },
  "getting-started": "Quick Start Guide",
  account: "Account & Profile",

  // --- Features ---
  "-- Features": {
    type: "separator",
    title: "Features",
  },
  dashboard: "Dashboard",
  projects: "Projects",
  organizations: "Organizations & Teams",
  "ai-chat": "AI Chat & Voice",
  "knowledge-base": "Knowledge Base",
  tickets: "Support Tickets",

  // --- Billing ---
  "-- Billing": {
    type: "separator",
    title: "Billing & Rewards",
  },
  billing: "Plans & Billing",
  affiliate: "Affiliate Program",

  // --- Resources ---
  "-- Resources": {
    type: "separator",
    title: "Resources",
  },
  "security-and-privacy": "Security & Privacy",
  faq: "FAQ",
};

export default meta;
