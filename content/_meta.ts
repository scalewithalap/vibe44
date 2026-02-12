import type { MetaRecord } from "nextra";

/**
 * Root sidebar configuration for documentation.
 * Defines page order, titles, and navigation structure.
 *
 * @see https://nextra.site/docs/file-conventions/meta-file
 */
const meta: MetaRecord = {
  index: "Introduction",

  // --- Setup ---
  "-- Setup": {
    type: "separator",
    title: "Setup",
  },
  "getting-started": "Getting Started",
  "backend-setup": "Backend Setup",
  "frontend-setup": "Frontend Setup",
  "email-setup": "Email & SMTP",

  // --- Architecture ---
  "-- Architecture": {
    type: "separator",
    title: "Architecture",
  },
  architecture: "Technical Architecture",
  "frontend-architecture": "Frontend Architecture",
  features: "Features",
  seo: "SEO",

  // --- Integrations ---
  "-- Integrations": {
    type: "separator",
    title: "Integrations",
  },
  payments: "Payments",
  storage: "Storage & Uploads",
  deployment: "Deployment",
  security: "Security",

  // --- AI & Tooling ---
  "-- AI & Tooling": {
    type: "separator",
    title: "AI & Tooling",
  },
  "ai-agent-readiness": "AI Agent Readiness",
  prompts: "God Level Prompts",

  // --- Reference ---
  "-- Reference": {
    type: "separator",
    title: "Reference",
  },
  recipes: "Recipes & Tutorials",
  "launch-checklist": "Launch Checklist",
  qa: "QA Checklist",
  troubleshooting: "Troubleshooting",
  "api-reference": {
    title: "API Reference ↗",
    href: "/docs/api",
  },
};

export default meta;
