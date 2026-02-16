/**
 * =============================================================================
 * FRONTEND LOCALE — Pages (es)
 * =============================================================================
 *
 * This module contains translations for standalone pages including:
 * - 404 Not Found (NotFound)
 * - Documentation (Docs, ApiDocs)
 * - System Status (SystemStatus)
 * - Public Pages (Contact, Waitlist, Blog, Invite, Error)
 *
 * @module locales/frontend/pages/es
 * =============================================================================
 */

const messages = {
  NotFound: {
    title: "Página No Encontrada",
    description: "La página que buscas no existe o se ha movido.",
    code: "404",
    goHome: "Ir al Inicio",
    goBack: "Volver",
    dashboard: "Panel de Control",
  },
  Docs: {
    searchPlaceholder: "Buscar documentación...",
    tocTitle: "En esta página",
    editLink: "Editar esta página",
    feedback: "¿Preguntas? Danos tu opinión →",
    lastUpdated: "Última actualización el",
  },
  ApiDocs: {
    title: "Documentación API",
    description: "Documentación interactiva para la API de {company}.",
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
    mainTitle: "Estado del Sistema",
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
      queue: "Cola de Trabajos",
      queueDesc: "Trabajadores en segundo plano",
      security: "Seguridad",
      securityDesc: "Limitación de velocidad y WAF",
      app: "Servidor de Aplicación",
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
    metaTitle: "Contáctanos | {company}",
    metaDescription:
      "Ponte en contacto con nuestro equipo para soporte o consultas.",
    description:
      "¿Tienes una pregunta o comentario? Nos encantaría escucharte.",
    emailTitle: "Envíanos un correo",
    emailDesc: "Nuestro amable equipo está aquí para ayudar.",
    visitTitle: "Visítanos",
    visitDesc: "Ven a saludar a nuestra oficina.",
    visitAddress: "100 Smith Street<br />Collingwood VIC 3066 AU",
    callTitle: "Llámanos",
    callDesc: "Lun-Vie de 8am a 5pm.",
    nameLabel: "Tu nombre",
    namePlaceholder: "Juan Pérez",
    emailLabel: "Correo",
    emailPlaceholder: "tu@ejemplo.com",
    subjectLabel: "Asunto",
    subjectPlaceholder: "¿De qué se trata?",
    messagePlaceholder: "Cuéntanos qué estás pensando...",
    submit: "Enviar Mensaje",
    success: "¡Mensaje enviado!",
    successDesc: "Gracias por contactarnos. Te responderemos pronto.",
    error: "Error al enviar el mensaje. Por favor intenta de nuevo.",
    errorGeneric: "Ocurrió un error inesperado. Por favor intenta de nuevo.",
    sendTitle: "Envíanos un mensaje",
    sendDesc:
      "¿Tienes una pregunta o propuesta? Rellena el siguiente formulario.",
    sending: "Enviando...",
    submitting: "Enviando...",
    placeholders: {
      name: "Juan Pérez",
      firstName: "Juan",
      lastName: "Pérez",
      email: "juan@ejemplo.com",
      phone: "+1 (555) 000-0000",
      subject: "¿De qué se trata?",
      message: "Cuéntanos qué estás pensando o necesitas saber...",
    },
    messageLabel: "Mensaje",
    labels: {
      name: "Nombre",
      firstName: "Nombre",
      lastName: "Apellido",
      email: "Correo",
      phone: "Teléfono",
      subject: "Asunto",
      message: "Mensaje",
    },
    agreeToTermsLabel: "Estoy de acuerdo con",
    termsAndConditions: "Términos y Condiciones",
    agreeToTermsRequired: "Debes aceptar los Términos y Condiciones",
    contactUsVia: "Contáctanos Vía",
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
    title: "Unirse a la Lista de Espera",
    description: "Sé el primero en saber cuando lancemos.",
    emailPlaceholder: "Introduce tu correo",
    join: "Unirse a la Lista",
    joining: "Uniéndose...",
    success: "¡Estás en la lista!",
    successDesc: "Te notificaremos tan pronto como lancemos.",
    addAnother: "Añadir otro correo",
    errorJoin: "Error al unirse a la lista de espera",
    errorGeneric: "Ocurrió un error inesperado. Por favor intenta de nuevo.",
  },
  Blog: {
    title: "Blog",
    description: "Ideas, tutoriales y actualizaciones del equipo {company}.",
    noPosts: "No se encontraron entradas. ¡Vuelve pronto!",
    readMore: "Leer Más",
    back: "Volver al Blog",
    metaTitle: "Blog | {company}",
    metaDescription:
      "Ideas, tutoriales y actualizaciones del equipo {company}.",
    postNotFound: "Entrada no encontrada",
    backToBlog: "Volver al Blog",
    pill: "Blog",
    heroTitle: "Perspectivas y Actualizaciones",
    heroDescription:
      "Una colección de artículos seleccionados para freelancers, por freelancers. Profundizaciones, ideas y consejos honestos para navegar el panorama freelance.",
    allArticles: "Todos los Artículos",
    allArticlesDesc:
      "Encuentra o lista herramientas que ayudarán a los diseñadores a construir para durar. Simplifica el diseño con nuestra biblioteca completa y cuidadosamente revisada desde el principio.",
    spotlight: "Destacado",
    productUpdates: "Actualizaciones de Producto",
    company: "Empresa",
    productivity: "Productividad",
    searchPlaceholder: "Buscar artículos...",
    noPostsFound: "No se encontraron artículos que coincidan con tu búsqueda.",
  },
  Error: {
    title: "Algo salió mal",
    description:
      "Encontramos un error inesperado. No te preocupes, nuestro equipo ha sido notificado.",
    errorId: "ID de Error: {digest}",
    tryAgain: "Intentar de Nuevo",
    home: "Inicio",
    report: "Reportar",
    message:
      "Intenta actualizar la página o volver al inicio. Si el problema persiste, contacta a soporte.",
  },
} as const;

export default messages;
