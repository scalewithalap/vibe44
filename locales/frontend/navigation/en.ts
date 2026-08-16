/**
 * =============================================================================
 * FRONTEND LOCALE — Navigation (en)
 * =============================================================================
 *
 * This module contains translations for global navigation elements including:
 * - Top Navigation Bar (Nav)
 * - Sidebar Navigation (Sidebar)
 * - Footer Links (Footer)
 * - Pagination Controls (Pagination)
 * - Command Palette (CommandPalette)
 *
 * @module locales/frontend/navigation/en
 * =============================================================================
 */

const messages = {
  Sidebar: {
    backToDashboard: "Back to Dashboard",
    adminPanel: "Admin Panel",
    proAccess: "Pro Access",
    unlockFeatures: "Unlock advanced features and unlimited usage.",
    upgrade: "Upgrade Now",
    viewProject: "View Project",
    shareProject: "Share Project",
    deleteProject: "Delete Project",
    logout: "Log out",
    Nav: {
      overview: "Overview",
      helpSupport: "Help & Support",
      docs: "Docs",
      myTickets: "My Tickets",
    },
  },
  Nav: {
    homeWhyChooseUs: "Why choose us?",
    homeProblems: "What problems do we solve?",
    homeDx: "Why developers love us?",
    homeComparison: "Feature Comparison",
    homeRoi: "ROI Calculator",
    pricing: "Pricing",
    docs: "Docs",
    contact: "Contact",
    testimonials: "Testimonials",
    createAccount: "Sign up",
    logoAlt: "{company} Logo",
    helpSupport: "Help & Support",
    overview: "Overview",
    toggleMenu: "Toggle navigation menu",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",
  },
  Footer: {
    copyright: "Copyright © {year} {company}. All rights reserved.",
    legal: "Legal",
    about: "About",
    systemStatus: "System Status",
    features: "Features",
    pricing: "Pricing",
    docs: "Docs",
    contact: "Contact",
    newsletterTitle: "Stay Updated",
    newsletterDesc:
      "Join our newsletter for the latest updates and exclusive tips.",
    join: "Join",
    description:
      "The ultimate SaaS stack for modern developers. Build faster, scale better, and look good doing it.",
  },
  Pagination: {
    morePages: "More pages",
    previousLabel: "Go to previous page",
    nextLabel: "Go to next page",
  },
  CommandPalette: {
    title: "Command Palette",
    description: "Search for a command to run...",
  },
} as const;

export default messages;
