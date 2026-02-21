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
    signUp: "Registrarse",
    logIn: "Iniciar sesión",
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
    logoAlt: "Logotipo de {app_name}",
    previousSlide: "Diapositiva anterior",
    nextSlide: "Siguiente diapositiva",
    openMenu: "Abrir menú",
    changeLanguage: "Cambiar idioma",
    more: "Más",
    pagination: "Paginación",
    breadcrumb: "Migas de pan",
    toggleSidebar: "Alternar barra lateral",
    toggleTheme: "Alternar tema",
    saveChanges: "Guardar Cambios",

    Labels: {
      actions: "Acciones",
      status: "Estado",
      date: "Fecha",
      email: "Correo electrónico",
      user: "Usuario",
      category: "Categoría",
      amount: "Monto",
      subject: "Asunto",
      slug: "Slug",
      preview: "Vista previa",
      published: "Publicado",
      draft: "Borrador",
    },
    Status: {
      success: "Éxito",
      pending: "Pendiente",
      active: "Activo",
      failed: "Fallido",
      processing: "Procesando",
      resolved: "Resuelto",
    },
    Roles: {
      admin: "Administrador",
      owner: "Propietario",
      member: "Miembro",
      free: "Gratis",
      superAdmin: "Super Admin",
    },
    errorGeneric: "Algo salió mal. Por favor inténtalo de nuevo.",
  },
  serverErrors: {
    unauthorized: "No autorizado",
    forbidden: "Prohibido: Acceso denegado",
    invalidInput: "Entrada inválida",
    adminRequired: "Acceso de administrador requerido",
    apiKeyLimit: "Máximo 10 claves API permitidas",
    apiKeyNotFound: "Clave API no encontrada",
    profileNotFound: "Perfil no encontrado",
    checkoutFreeTier: "No se puede crear el pago para el plan gratuito",
    noSubscription: "No se encontró suscripción",
    priceNotConfigured: "Precio no configurado",
    checkoutCreateFailed: "Error al crear la sesión de pago",
    portalCreateFailed: "Error al crear el portal",
    csrfInvalid: "Token CSRF inválido",
    csrfRefresh: "Por favor, actualiza la página e inténtalo de nuevo.",
    notFound: "No encontrado",
    generic: "Ocurrió un error inesperado",
    rateLimit:
      "Demasiadas solicitudes. Por favor inténtelo de nuevo más tarde.",
    invalidEmail: "Dirección de correo inválida",
    emailRegistered: "Correo electrónico ya registrado",
    userNotFound: "Usuario no encontrado",
    invalidFile: "Tipo de archivo inválido. Permitido: {types}",
    fileTooLarge: "Archivo demasiado grande. Máximo {max}MB.",
    deleteFailed: "Error al eliminar elemento",
    updateFailed: "Error al actualizar elemento",
    createFailed: "Error al crear elemento",
    fetchFailed: "Error al obtener datos",
    uploadFailed: "Error al procesar subida",
    emailMismatch: "La confirmación de correo no coincide",
    invalidRequest: "Solicitud inválida",
    generateUrlFailed: "Error al generar URL de subida",
    invoiceNotFound: "Factura no encontrada",
    generatePdfFailed: "Error al generar PDF de factura",
    documentNotFound: "Documento no encontrado",
    publishFailed: "Error al publicar documento",
    unpublishFailed: "Error al despublicar documento",
    invalidJson: "Carga JSON inválida",
    receiverNotConfigured: "Receptor QStash no configurado",
    invalidSignature: "No autorizado - Firma inválida",
    missingTaskType: "Falta el tipo de tarea en la carga",
    unknownTaskType: "Tipo de tarea desconocido: {type}",
    taskFailed: "Error en la ejecución de la tarea",
  },
  Time: {
    justNow: "Justo ahora",
    minutesAgo: "hace {count} min",
    hoursAgo: "hace {count} hora{s}",
    daysAgo: "hace {count} día{s}",
    unknown: "Desconocido",
  },
  Error: {
    title: "Error en el Panel",
    description: "No pudimos cargar esta sección de tu panel.",
    fallback: "Ocurrió un error inesperado.",
    summary: "Resumen",
    tryAgain: "Intentar de Nuevo",
  },
} as const;

export default messages;
