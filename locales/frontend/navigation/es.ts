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
    upgradeToPro: "Mejorar a Pro",
    account: "Cuenta",
    billing: "Facturación",
    notifications: "Notificaciones",
    logout: "Cerrar sesión",
  },
  Nav: {
    home: "Inicio",
    homeWhyChooseUs: "¿Por qué elegirnos?",
    homeProblems: "¿Qué problemas resolvemos?",
    homeDx: "¿Por qué los desarrolladores nos aman?",
    homeComparison: "Comparación de características",
    homeRoi: "Calculadora de ROI",
    pricing: "Precios",
    blog: "Blog",
    docs: "Documentación",
    contact: "Contacto",
    apiDocs: "Docs API",
    systemStatus: "Estado del sistema",
    dashboard: "Panel",
    settings: "Ajustes",
    billing: "Facturación",
    admin: "Admin",
    testimonials: "Testimonios",
    faq: "FAQ",
    createAccount: "Crear cuenta",
    logIn: "Iniciar sesión",
    getStarted: "Empezar",
    logoAlt: "Logo de {company}",
    projects: "Proyectos",
    analytics: "Analíticas",
    affiliates: "Afiliados",
    organization: "Organización",
    helpSupport: "Ayuda y soporte",
    overview: "Visión general",
    transactions: "Transacciones",
    goToDashboard: "Ir al panel",
  },
  Footer: {
    copyright: "© {year} {company}. Todos los derechos reservados.",
    privacy: "Política de privacidad",
    terms: "Términos de servicio",
    cookies: "Política de cookies",
    product: "Producto",
    company: "Empresa",
    resources: "Recursos",
    legal: "Legal",
    madeWith: "Hecho con ❤️ por {author}",
    about: "Sobre nosotros",
    careers: "Empleo",
    changelog: "Historial de cambios",
    features: "Características",
    pricing: "Precios",
    docs: "Documentación",
    blog: "Blog",
    contact: "Contacto",
    newsletterTitle: "Mantente actualizado",
    newsletterDesc:
      "Únete a nuestro boletín para recibir las últimas actualizaciones y consejos exclusivos.",
    emailPlaceholder: "Introduce tu correo",
    join: "Unirse",
    description:
      "La pila SaaS definitiva para desarrolladores modernos. Construye más rápido, escala mejor.",
  },
  Pagination: {
    previous: "Anterior",
    next: "Siguiente",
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
