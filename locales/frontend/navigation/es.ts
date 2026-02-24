/**
 * =============================================================================
 * FRONTEND LOCALE — Navigation (es)
 * =============================================================================
 *
 * This module contains translations for navigation elements:
 * - Sidebar Navigation (Sidebar)
 * - Main Navigation (Nav)
 * - Footer Links (Footer)
 * - Command Palette (CommandPalette)
 * - Pagination Controls (Pagination)
 *
 * @module locales/frontend/navigation/es
 * =============================================================================
 */

const messages = {
  Sidebar: {
    backToDashboard: "Volver al panel",
    adminPanel: "Panel de administración",
    proAccess: "Acceso Pro",
    unlockFeatures: "Desbloquea funciones avanzadas y uso ilimitado.",
    upgrade: "Mejorar plan",
    viewProject: "Ver proyecto",
    shareProject: "Compartir proyecto",
    deleteProject: "Eliminar proyecto",
    logout: "Cerrar sesión",
    Nav: {
      overview: "Resumen",
      helpSupport: "Ayuda y Soporte",
      myTickets: "Mis Tickets",
      docs: "Documentos",
    },
  },
  Nav: {
    homeWhyChooseUs: "¿Por qué elegirnos?",
    homeProblems: "¿Qué problemas resolvemos?",
    homeDx: "¿Por qué los desarrolladores nos aman?",
    homeComparison: "Comparación de características",
    homeRoi: "Calculadora de ROI",
    pricing: "Precios",
    docs: "Documentación",
    contact: "Contacto",
    testimonials: "Testimonios",
    createAccount: "Crear cuenta",
    logoAlt: "Logo de {company}",
    analytics: "Analíticas",
    helpSupport: "Ayuda y soporte",
    overview: "Visión general",
  },
  Footer: {
    copyright: "© {year} {company}. Todos los derechos reservados.",
    legal: "Legal",
    about: "Sobre nosotros",
    careers: "Empleo",
    changelog: "Historial de cambios",
    features: "Características",
    pricing: "Precios",
    docs: "Documentación",
    contact: "Contacto",
    newsletterTitle: "Mantente actualizado",
    newsletterDesc:
      "Únete a nuestro boletín para recibir las últimas actualizaciones y consejos exclusivos.",
    join: "Unirse",
    description:
      "La pila SaaS definitiva para desarrolladores modernos. Construye más rápido, escala mejor.",
  },
  Pagination: {
    morePages: "Más páginas",
    previousLabel: "Ir a la página anterior",
    nextLabel: "Ir a la página siguiente",
  },
  CommandPalette: {
    title: "Paleta de comandos",
    description: "Buscar un comando para ejecutar...",
  },
} as const;

export default messages;
