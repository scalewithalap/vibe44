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
    signUp: "Registrarse",
    logIn: "Iniciar sesión",
    logOut: "Cerrar sesión",
    submit: "Enviar",
    cancel: "Cancelar",
    save: "Guardar",
    delete: "Eliminar",
    edit: "Editar",
    close: "Cerrar",
    back: "Atrás",
    next: "Siguiente",
    copyCode: "Copiar código",
    loading: "Cargando...",
    error: "Algo salió mal",
    success: "¡Éxito!",
    tryAgain: "Intentar de Nuevo",
    viewAll: "Ver Todo",
    readMore: "Leer Más",
    comingSoon: "Próximamente",
    or: "o",
    logoAlt: "Logo de {app_name}",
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
