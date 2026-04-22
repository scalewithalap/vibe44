/**
 * =============================================================================
 * FRONTEND LOCALE — Pages (es)
 * =============================================================================
 *
 * This module contains translations for standalone pages including:
 * - 404 Not Found (NotFound)
 * - Documentation (Docs)
 * - System Status (SystemStatus)
 * - Public Pages (Contact, Waitlist, Blog, Invite, Error)
 *
 * @module locales/frontend/pages/es
 * =============================================================================
 */

const messages = {
  Settings: {
    title: "Configuración",
    description:
      "Gestiona tu cuenta, seguridad y preferencias de notificaciones.",
    tabs: {
      profile: "Perfil",
      notifications: "Notificaciones",
      security: "Seguridad",
      developer: "Desarrollador",
      activity: "Actividad",
    },
  },
  NotFound: {
    title: "Página No Encontrada",
    description: "La página que buscas no existe o se ha movido.",
    code: "404",
    goHome: "Ir al Inicio",
    goBack: "Volver",
  },
  Docs: {
    searchPlaceholder: "Buscar documentación...",
    tocTitle: "En esta página",
    feedback: "¿Preguntas? Danos tu opinión →",
    lastUpdated: "Última actualización el",
  },
  SystemStatus: {
    title: "Estado del Sistema | {company}",
    metaDescription:
      "Estado operativo en tiempo real para todos los servicios y dependencias de {company}.",
    metaTitle: "Estado del Sistema | {company}",
    currentStatus: "Estado Actual",
    checking: "Comprobando Sistemas...",
    operational: "Todos los sistemas operativos",
    degraded: "Interrupción parcial del sistema",
    critical: "Fallo crítico del sistema",
    description:
      "Métricas de rendimiento en tiempo real y transparencia operativa para todos los servicios principales.",
    refresh: "Actualizar Estado",
    updating: "Actualizando...",
    lastCheck: "Última comprobación: {time}",
    services: {
      api: "API Gateway",
      apiDesc: "Red Edge Global",
      db: "Base de Datos Primaria",
      dbDesc: "PostgreSQL (Supabase)",
      cache: "Capa de Caché",
      cacheDesc: "Redis (Upstash)",
      payments: "Pagos",
      paymentsDesc: "Procesamiento de transacciones",
      queue: "Cola de Trabajo",
      queueDesc: "Trabajadores en segundo plano",
      security: "Puerta de Enlace de Seguridad",
      securityDesc: "Límites de tasa y WAF",
      app: "Servidor de Aplicaciones",
      appDesc: "Runtime Next.js",
    },
    incidents: {
      criticalTitle: "Fallo Crítico del Sistema",
      criticalDesc:
        "Uno o más servicios principales están experimentando tiempo de inactividad. Nuestro equipo ha sido alertado.",
      degradedTitle: "Degradación de Rendimiento Detectada",
      degradedDesc:
        "Algunos servicios están experimentando latencia elevada. Investigando.",
      healthyTitle: "Sin incidentes reportados",
      healthyDesc:
        "Todos los sistemas funcionan con normalidad. No se registraron tiempos de inactividad en las últimas 24 horas.",
      recent: "Incidentes Recientes",
    },
    metrics: {
      daysAgo: "hace 90 días",
      up: "{hours}h arriba",
    },
  },
  Invite: {
    title: "Invitación Inválida",
    description: "Este enlace de invitación no es válido o ha caducado.",
  },
  Contact: {
    title: "Ponte en Contacto",
    metaTitle: "Contáctanos",
    metaDescription:
      "Ponte en contacto con nuestro equipo para soporte o consultas.",
    phone: "+19876543210",
    description:
      "¿Tienes alguna pregunta o comentario? Nos encantaría escucharte.",
    errorGeneric: "Algo salió mal. Por favor, inténtalo de nuevo.",
    emailTitle: "Escríbenos",
    emailDesc: "Nuestro amable equipo está aquí para ayudar.",
    visitTitle: "Visítanos",
    visitDesc: "Ven a saludar a nuestra oficina.",
    visitAddress: "Dirección de la oficina",
    callTitle: "Llámanos",
    callDesc: "Lun-Vie de 8am a 5pm.",
    nameLabel: "Tu nombre",
    messagePlaceholder: "Cuéntanos qué estás pensando...",
    success: "¡Mensaje enviado!",
    successDesc: "Gracias por contactarnos. Te responderemos pronto.",
    error: "Error al enviar el mensaje. Por favor intenta de nuevo.",

    sendTitle: "Envíanos un mensaje",
    sendDesc:
      "¿Tienes una pregunta o propuesta? Rellena el siguiente formulario.",
    sending: "Enviando...",
    submitting: "Enviando...",
    placeholders: {
      firstName: "Juan",
      lastName: "Pérez",
      phone: "+1 (555) 000-0000",
      subject: "¿De qué se trata?",
      message: "Cuéntanos qué estás pensando o necesitas saber...",
    },
    labels: {
      firstName: "Nombre",
      lastName: "Apellido",
      phone: "Número de Teléfono",
      subject: "Asunto",
      message: "Mensaje",
    },
    agreeToTermsLabel: "Estoy de acuerdo con",
    termsAndConditions: "Términos de servicio",
    privacyPolicy: "Política de Privacidad",
    agreeToTermsRequired:
      "Debes aceptar los Términos de servicio y la Política de Privacidad",
    servicesTitle: "Con nuestros servicios puedes",
    services: {
      "0": "Mejorar la usabilidad de tu producto",
      "1": "Involucrar a los usuarios a un nivel superior y superar a tu competencia",
      "2": "Reducir el tiempo de incorporación y mejorar las ventas",
      "3": "Equilibrar las necesidades del usuario con tu objetivo comercial",
    },
    addresses: {
      usa: {
        country: "EE. UU.",
        line1: "280 W, 17th street",
        line2: "4th floor, Flat no: 407",
        line3: "New York, NY 10011",
      },
      india: {
        country: "India",
        line1: "508, 5th floor, B-wing",
        line2: "Lodha I-think Techno Campus",
        line3: "Kolshet Road, Thane West",
      },
    },
  },
  Waitlist: {
    title: "Únete a la Lista de Espera",
    description: "Sé el primero en saber cuándo lanzamos.",
    email: "Correo Electrónico",
    emailPlaceholder: "Ingresa tu dirección de correo electrónico",
    join: "Unirse a la Lista de Espera",
    joining: "Uniéndose...",
    success: "¡Estás en la lista!",
    successDesc: "Te notificaremos en cuanto lancemos.",
    addAnother: "Añadir otro correo",
    errorJoin: "Fallo al unirse a la lista de espera",
    errorGeneric: "Algo salió mal. Por favor, inténtalo de nuevo.",
    joinSuccess: "¡Has sido añadido a la lista de espera!",
    waitlistSignupTitle: "Reclamar Acceso Anticipado",
    waitlistHighlight: "Únete a la lista de espera",
    waitlistSignupDesc:
      "Actualmente estamos en beta cerrada. Únete a la lista de espera y te avisaremos en cuanto haya un lugar disponible.",
    joinHeading: "Únete a la lista de espera",
    joinDescription:
      "Introduce tus datos a continuación para asegurar tu lugar.",
    namePlaceholder: "Tu Nombre Completo",
    joinButton: "Unirse a la lista de espera",
    alreadyApproved: "¿Ya estás aprobado?",
    successHeading: "¡Estás en la lista!",
    successDescription:
      "Gracias por tu interés. Te enviaremos un correo electrónico tan pronto como tu cuenta sea aprobada.",
    backToHome: "Volver al inicio",
  },
  Blog: {
    title: "Blog",
    postNotFound: "Publicación no encontrada",
    description:
      "Perspectivas, tutoriales y actualizaciones del equipo de {company}.",

    metaTitle: "Blog | {company}",
    metaDescription:
      "Ideas, tutoriales y actualizaciones del equipo {company}.",

    backToBlog: "Volver al Blog",
    pill: "Blog",
    heroTitle: "Perspectivas y Actualizaciones",
    heroDescription:
      "Una colección de artículos seleccionados para freelancers, por freelancers. Profundizaciones, ideas y consejos honestos para navegar el panorama freelance.",
    searchPlaceholder: "Buscar artículos...",
    searchLabel: "Buscar",
    contentsTitle: "Contenido",
    newsletterTitle: "Suscríbete a nuestro boletín",
    newsletterDesc: "Recibe las últimas noticias en tu bandeja de entrada.",
    allArticles: "Todos los artículos",
    noPostsFound: "No se encontraron artículos que coincidan con tu búsqueda.",
    tocIntro: "Introducción",
    newsletterBadge: "Únete a más de 2k lectores",
    tagsTitle: "Etiquetas",
    copyLink: "Copiar enlace",
    recommendedTitle: "Recomendado para ti",
    recommendedDesc: "Descubre más ideas e historias de nuestro equipo.",
    shareX: "Compartir en X",
    shareLinkedIn: "Compartir en LinkedIn",
    backToTop: "Volver arriba",
    copiedLink: "Enlace copiado al portapapeles",
  },

  Pagination: {
    pagination: "Paginación",
  },
  Hero: {
    altMockup: "Maqueta del producto",
  },
  Legal: {
    title: "Legal",
    description: "Revisa nuestras políticas legales y términos.",
  },
} as const;

export default messages;
