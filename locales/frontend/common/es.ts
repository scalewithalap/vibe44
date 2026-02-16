/**
 * =============================================================================
 * FRONTEND LOCALE — Common (es)
 * =============================================================================
 *
 * This module contains shared translations used across the application:
 * - Common actions (getStarted, learnMore, etc.)
 * - Standard buttons and links
 * - General UI terms
 *
 * @module locales/frontend/common/es
 * =============================================================================
 */

const messages = {
  Common: {
    getStarted: "Comenzar",
    learnMore: "Más información",
    contactUs: "Contáctanos",
    documentation: "Documentación",
    apiReference: "Referencia API",
    dashboard: "Panel de Control",
    login: "Iniciar Sesión",
    getAccess: "Obtener Acceso",
    backToHome: "Volver al Inicio",
    copyright: "© {year} {company}. Todos los derechos reservados.",
    allRightsReserved: "Todos los derechos reservados.",
    privacyPolicy: "Política de Privacidad",
    termsOfService: "Términos de Servicio",
    cookiePolicy: "Política de Cookies",
    onboarding: "Incorporación",
    profile: "Perfil",
    settings: "Configuración",
    logout: "Cerrar Sesión",
    search: "Buscar...",
    notifications: "Notificaciones",
    markAllRead: "Marcar todo como leído",
    noNotifications: "No hay notificaciones nuevas",
    loading: "Cargando...",
    saving: "Guardando...",
    saved: "Guardado",
    error: "Error",
    success: "Éxito",
    cancel: "Cancelar",
    delete: "Eliminar",
    edit: "Editar",
    create: "Crear",
    update: "Actualizar",
    actions: "Acciones",
    status: "Estado",
    active: "Activo",
    inactive: "Inactivo",
    filter: "Filtrar",
    sort: "Ordenar",
    view: "Ver",
    details: "Detalles",
    all: "Todos",
    more: "Más",
    less: "Menos",
    close: "Cerrar",
    back: "Atrás",
    next: "Siguiente",
    previous: "Anterior",
    confirm: "Confirmar",
    warning: "Advertencia",
    info: "Información",
  },
  serverErrors: {
    unauthorized: "No autorizado",
    forbidden: "Prohibido: Acceso denegado",
    invalidInput: "Entrada inválida",
    notFound: "No encontrado",
    generic: "Ocurrió un error inesperado",
    rateLimit:
      "Demasiadas solicitudes. Por favor inténtelo de nuevo más tarde.",
  },
  Error: {
    title: "Error en el Panel",
    description: "No pudimos cargar esta sección de tu panel.",
    fallback: "Ocurrió un error inesperado.",
    tryAgain: "Intentar de Nuevo",
  },
} as const;

export default messages;
