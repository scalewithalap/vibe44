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
    backToDashboard: "Volver al Panel",
    dashboard: "Panel",
    projects: "Proyectos",
    settings: "Configuración",
    billing: "Facturación",
    support: "Soporte",
    documentation: "Docs",
    apiKeys: "Claves API",
    members: "Miembros",
    affiliate: "Afiliados",
    admin: "Admin",
  },
  Nav: {
    features: "Características",
    pricing: "Precios",
    blog: "Blog",
    docs: "Documentación",
    about: "Sobre Nosotros",
    contact: "Contacto",
    login: "Entrar",
    getStarted: "Empezar",
    dashboard: "Panel",
    admin: "Admin",
    profile: "Perfil",
    settings: "Ajustes",
    logout: "Cerrar Sesión",
  },
  Footer: {
    product: "Producto",
    features: "Características",
    pricing: "Precios",
    integrations: "Integraciones",
    changelog: "Historial",
    docs: "Documentación",
    resources: "Recursos",
    blog: "Blog",
    community: "Comunidad",
    helpCenter: "Centro de Ayuda",
    company: "Empresa",
    about: "Sobre Nosotros",
    careers: "Empleo",
    contact: "Contacto",
    legal: "Legal",
    privacy: "Privacidad",
    terms: "Términos",
    cookies: "Cookies",
    licenses: "Licencias",
  },
  CommandPalette: {
    title: "Paleta de Comandos",
    description: "Buscar un comando para ejecutar...",
  },
  Pagination: {
    previous: "Anterior",
    next: "Siguiente",
    morePages: "Más páginas",
    previousLabel: "Ir a la página anterior",
    nextLabel: "Ir a la página siguiente",
  },
} as const;

export default messages;
