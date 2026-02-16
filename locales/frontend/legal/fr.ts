/**
 * =============================================================================
 * FRONTEND LOCALE — Legal (fr)
 * =============================================================================
 *
 * This module contains translations for legal documents:
 * - Cookie Policy
 * - Privacy Policy
 * - Terms of Service
 *
 * @module locales/frontend/legal/fr
 * =============================================================================
 */

const messages = {
  Legal: {
    Cookies: {
      title: "Politique de Cookies",
      description:
        "Apprenez comment nous utilisons les cookies pour améliorer votre expérience.",
    },
    Privacy: {
      title: "Politique de Confidentialité",
      description:
        "Lisez notre Politique de Confidentialité pour comprendre comment nous collectons et utilisons vos données.",
    },
    Terms: {
      title: "Conditions d'Utilisation",
      description:
        "Lisez nos Conditions pour comprendre nos règles d'utilisation.",
    },
    lastUpdated: "Dernière mise à jour : ",
    notPublished: "{doc} n'a pas encore été publié.",
    checkBack: "Veuillez revenir plus tard ou contacter le support.",
  },
} as const;

export default messages;
