/**
 * =============================================================================
 * FRONTEND LOCALE — Legal (en)
 * =============================================================================
 *
 * This module contains translations for legal documents:
 * - Privacy Policy (Legal.Privacy)
 * - Terms of Service (Legal.Terms)
 * - Cookie Policy (Legal.Cookies)
 *
 * These are used by the dynamic legal page renderer.
 *
 * @module locales/frontend/legal/en
 * =============================================================================
 */

const messages = {
  Legal: {
    Cookies: {
      title: "Cookie Policy",
      description: "Learn how we use cookies to improve your experience.",
    },
    Privacy: {
      title: "Privacy Policy",
      description:
        "Read our Privacy Policy to understand how we collect and use your data.",
    },
    Terms: {
      title: "Terms of Service",
      description:
        "Read our Terms of Service to understand the rules for using our site.",
    },
    lastUpdated: "Last updated: ",
    notPublished: "The {doc} has not been published yet.",
    checkBack: "Please check back later or contact support.",
  },
} as const;

export default messages;
