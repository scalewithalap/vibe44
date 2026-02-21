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
    upgradeToPro: "Upgrade to Pro",
    account: "Account",
    billing: "Billing",
    notifications: "Notifications",
    logout: "Log out",
  },
  Nav: {
    home: "Home",
    homeWhyChooseUs: "Why choose us?",
    homeProblems: "What problems do we solve?",
    homeDx: "Why developers love us?",
    homeComparison: "Feature Comparison",
    homeRoi: "ROI Calculator",
    pricing: "Pricing",
    blog: "Blog",
    docs: "Docs",
    contact: "Contact",
    apiDocs: "API Docs",
    systemStatus: "System Status",
    dashboard: "Dashboard",
    settings: "Settings",
    billing: "Billing",
    admin: "Admin",
    testimonials: "Testimonials",
    faq: "FAQ",
    createAccount: "Sign up",
    logIn: "Log In",
    getStarted: "Get Started",
    logoAlt: "{company} Logo",
    projects: "Projects",
    analytics: "Analytics",
    affiliates: "Affiliates",
    organization: "Organization",
    helpSupport: "Help & Support",
    overview: "Overview",
    transactions: "Transactions",
    goToDashboard: "Go to Dashboard",
  },
  Footer: {
    copyright: "© {year} {company}. All rights reserved.",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    cookies: "Cookie Policy",
    product: "Product",
    company: "Company",
    resources: "Resources",
    legal: "Legal",
    madeWith: "Made with ❤️ by {author}",
    about: "About",
    careers: "Careers",
    changelog: "Changelog",
    features: "Features",
    pricing: "Pricing",
    docs: "Docs",
    blog: "Blog",
    contact: "Contact",
    newsletterTitle: "Stay Updated",
    newsletterDesc:
      "Join our newsletter for the latest updates and exclusive tips.",
    emailPlaceholder: "Enter your email",
    join: "Join",
    description:
      "The ultimate SaaS stack for modern developers. Build faster, scale better, and look good doing it.",
  },
  Pagination: {
    previous: "Previous",
    next: "Next",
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
