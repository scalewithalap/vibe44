/**
 * =============================================================================
 * FRONTEND LOCALE — Legal (es)
 * =============================================================================
 *
 * This module contains translations for public legal pages:
 * - Terms of Service
 * - Privacy Policy
 * - Cookie Policy
 *
 * @module locales/frontend/legal/es
 * =============================================================================
 */

const messages = {
  Legal: {
    Cookies: {
      title: "Política de Cookies",
      description: "Aprende cómo usamos cookies para mejorar tu experiencia.",
    },
    Privacy: {
      title: "Política de Privacidad",
      description:
        "Lee nuestra Política de Privacidad para entender cómo recolectamos y usamos tus datos.",
    },
    Terms: {
      title: "Términos de Servicio",
      description:
        "Lee nuestros Términos de Servicio para entender las reglas de uso de nuestro sitio.",
    },
    lastUpdated: "Última actualización: ",
    notPublished: "El {doc} no ha sido publicado aún.",
    checkBack: "Por favor vuelve más tarde o contacta a soporte.",
  },
} as const;

export default messages;
