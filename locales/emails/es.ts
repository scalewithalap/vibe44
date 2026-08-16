/**
 * =============================================================================
 * EMAIL LOCALE — Spanish (es)
 * =============================================================================
 *
 * Spanish translations for transactional email templates.
 * Structure must mirror en.ts exactly. See en.ts for variable documentation.
 *
 * @module locales/emails/es
 * =============================================================================
 */

const messages = {
  /** Correo de bienvenida enviado después del registro */
  welcome: {
    subject: "¡Bienvenido a {{appName}}! 🎉",
    previewText: "¡Bienvenido! Así es como empezar.",
    heading: "¡Bienvenido a {{appName}}! 🎉",
    greeting: "Hola {{name}},",
    body: [
      "¡Gracias por registrarte! Estamos emocionados de tenerte a bordo. Tu cuenta está lista.",
      "Así es como empezar:",
    ],
    steps: [
      { number: 1, text: "Completa tu perfil" },
      { number: 2, text: "Explora el panel de control" },
      { number: 3, text: "Descubre nuestras funciones" },
    ],
    primaryCta: "Ir al panel →",
    footer:
      "Si tienes alguna pregunta, simplemente responde a este correo. ¡Estamos siempre encantados de ayudar!",
    signOff: "Saludos,\nEl equipo de {{appName}}",
  },

  /** Correo de restablecimiento de contraseña */
  passwordReset: {
    subject: "Restablece tu contraseña de {{appName}}",
    previewText: "Instrucciones para restablecer tu contraseña.",
    heading: "Restablece tu contraseña",
    greeting: "Hola {{name}},",
    body: [
      "Recibimos una solicitud para restablecer tu contraseña. Si no hiciste esta solicitud, puedes ignorar este correo.",
      "Haz clic en el botón de abajo para establecer una nueva contraseña. Este enlace expirará en {{expiresIn}} minutos.",
    ],
    primaryCta: "Restablecer contraseña →",
    warning:
      "⏱️ Este enlace expira en {{expiresIn}} minutos.\nSi no solicitaste esto, puedes ignorar este correo de forma segura.",
    linkHelp: "Si el botón no funciona, copia y pega este enlace en tu navegador:",
    footer:
      "Si no solicitaste un restablecimiento de contraseña, ignora este correo o contacta a soporte si tienes inquietudes.",
    signOff: "El equipo de seguridad de {{appName}}",
  },

  /** Confirmación de suscripción */
  subscriptionConfirmed: {
    subject: "¡Ahora estás en {{appName}} {{planName}}! 🚀",
    previewText: "Tu suscripción está activa. Esto es lo que incluye.",
    heading: "¡Suscripción confirmada! 🚀",
    greeting: "Hola {{name}},",
    body: [
      "¡Buenas noticias! Tu suscripción a {{planName}} está activa.",
      "Tu plan: {{planName}}\nFacturación: {{amount}}/{{interval}}\nPróxima fecha de facturación: {{nextBillingDate}}",
    ],
    steps: [
      { number: 1, text: "Todas las funciones principales" },
      { number: 2, text: "Soporte prioritario" },
      { number: 3, text: "Analíticas avanzadas" },
      { number: 4, text: "Y mucho más..." },
    ],
    primaryCta: "Gestionar suscripción →",
    detailsHeading: "Detalles de la suscripción",
    featuresIntroduction: "Ahora tienes acceso a todas las funciones de {{planName}}. Esto es lo que incluye:",
    footer:
      "Puedes gestionar tu suscripción, actualizar métodos de pago o cancelar en cualquier momento desde la configuración de tu cuenta.",
    signOff: "¡Gracias por tu apoyo!\nEl equipo de {{appName}}",
  },

  /** Recibo de pago */
  paymentReceipt: {
    subject: "Recibo de pago de {{appName}}",
    previewText: "Tu pago ha sido procesado exitosamente.",
    heading: "Recibo de pago",
    greeting: "Hola {{name}},",
    body: [
      "Hemos recibido tu pago. Aquí están los detalles:",
      "Monto: {{amount}}\nFecha: {{date}}\nDescripción: {{description}}\nFactura #: {{invoiceNumber}}",
    ],
    primaryCta: "Ver recibo →",
    amountPaidLabel: "Monto pagado",
    dateLabel: "Fecha",
    descriptionLabel: "Descripción",
    invoiceNumberLabel: "Factura #",
    supportInstructions: "Si tienes alguna pregunta sobre este cargo, responde a este correo o contacta a nuestro equipo de soporte.",
    footer: "Guarda este correo para tus registros.",
    signOff: "El equipo de facturación de {{appName}}",
  },

  /** Recordatorio de expiración de prueba */
  trialExpiring: {
    subject: "Tu prueba de {{appName}} termina en {{daysLeft}} días",
    previewText:
      "¡No pierdas el acceso! Mejora tu plan antes de que expire tu prueba.",
    heading: "Tu prueba está por terminar",
    greeting: "Hola {{name}},",
    body: [
      "Tu prueba gratuita de {{planName}} termina en {{daysLeft}} días ({{expirationDate}}).",
      "Para mantener acceso completo a todas las funciones, mejora a un plan de pago antes de que expire tu prueba.",
    ],
    steps: [
      { number: 1, text: "Conserva todos tus datos y configuración" },
      { number: 2, text: "Continúa usando funciones premium" },
      { number: 3, text: "Desbloquea soporte prioritario" },
    ],
    primaryCta: "Mejorar ahora →",
    secondaryCta: "Comparar planes",
    headingTomorrow: "⚠️ Tu prueba termina mañana",
    headingDays: "Tu prueba termina en {{daysLeft}} días",
    daysRemainingLabel: "Quedan {{daysLeft}} días en tu prueba de {{planName}}",
    featuresIntroduction: "Esto es lo que conservarás con {{planName}}:",
    footer:
      "¿Tienes preguntas sobre la mejora? Simplemente responde a este correo. ¡Estamos encantados de ayudar!",
    signOff: "El equipo de {{appName}}",
  },

  /** Notificación al admin de formulario de contacto */
  contactNotification: {
    subject: "Nuevo mensaje del formulario de contacto",
    previewText: "Se ha recibido un nuevo mensaje del formulario de contacto.",
    heading: "Nuevo mensaje de contacto",
    greeting: "Hola,",
    body: [
      "Se ha enviado un nuevo mensaje a través del formulario de contacto.",
    ],
    fromLabel: "De",
    phoneLabel: "Teléfono",
    subjectLabel: "Asunto",
    dateLabel: "Fecha",
    messageLabel: "Mensaje",
    replyInstructions: "Responde directamente a {{senderEmail}} para contestar.",
    footer: "Esta es una notificación automática de tu formulario de contacto.",
    signOff: "Notificaciones de {{appName}}",
  },

  /** Correo de confirmación de compra de producto digital */
  purchaseConfirmation: {
    subject: "Tu compra en {{appName}} — {{productName}}",
    previewText: "Tu compra está confirmada. Descarga tus archivos abajo.",
    heading: "¡Compra confirmada! 🎉",
    greeting: "Hola {{name}},",
    body: [
      "¡Gracias por comprar {{productName}}! Tu pago ha sido procesado exitosamente.",
      "Este enlace de descarga expira en {{hours}} horas. Después, puedes solicitar un nuevo enlace desde tu página de confirmación de compra.",
    ],
    primaryCta: "Descargar {{fileName}} →",
    productLabel: "Producto",
    footer:
      "Si tienes alguna pregunta sobre esta compra, responde a este correo o contacta a nuestro equipo de soporte.",
    signOff: "El equipo de {{appName}}",
  },

  /** Correo de notificación de aprobación de lista de espera */
  waitlistApproved: {
    subject: "¡Estás dentro! Bienvenido a {{appName}} 🎉",
    previewText: "¡Tu solicitud de lista de espera ha sido aprobada!",
    heading: "¡Estás aprobado! 🎉",
    greeting: "Hola {{name}},",
    body: [
      "¡Buenas noticias! Tu solicitud para unirte a la lista de espera ha sido aprobada. Ahora tienes acceso completo para crear tu cuenta y comenzar a usar la plataforma.",
      "Haz clic en el botón de abajo para iniciar sesión y comenzar:",
    ],
    primaryCta: "Iniciar sesión →",
    footer:
      "Si no te inscribiste en la lista de espera, puedes ignorar este correo.",
    signOff: "¡Bienvenido a bordo!\nEl equipo de {{appName}}",
  },

  /** Seguimiento día 3 de onboarding para usuarios que no han desplegado */
  onboardingDay3: {
    subject: "¿Ya desplegaste tu primer proyecto, {{name}}?",
    previewText: "Inicia tu primer despliegue en menos de 5 minutes.",
    heading: "¿Listo para lanzar? 🚀",
    greeting: "Hola {{name}},",
    body: [
      "Han pasado unos días desde que te registraste y notamos que aún no has desplegado tu primer proyecto.",
      "Nuestra guía de inicio rápido te guía en tu primer despliegue en menos de 5 minutos — no se requiere experiencia en DevOps.",
    ],
    steps: [
      { number: 1, text: "Sigue la guía de inicio rápido" },
      { number: 2, text: "Despliega tu primer proyecto" },
      { number: 3, text: "Únete a la comunidad para obtener ayuda" },
    ],
    primaryCta: "Iniciar guía rápida →",
    secondaryCta: "Unirse a la comunidad",
    footer: "¿Ya desplegaste? Ignora este correo — ¡y felicidades! 🎉",
    signOff: "¡Feliz construcción!\nEl equipo de {{appName}}",
  },

  /** Notificación al dueño de la org cuando un nuevo miembro se une */
  orgMemberJoined: {
    subject: "{{newMemberName}} se unió a {{orgName}}",
    previewText: "Un nuevo miembro se ha unido a tu organización.",
    heading: "Nuevo miembro del equipo 🤝",
    greeting: "Hola {{ownerName}},",
    body: [
      "{{newMemberName}} ({{newMemberEmail}}) ha unido a {{orgName}} como {{role}}.",
      "Puedes gestionar sus permisos desde la configuración del equipo.",
    ],
    primaryCta: "Ver equipo →",
    memberLabel: "Nombre",
    emailLabel: "Correo electrónico",
    roleLabel: "Rol",
    organizationLabel: "Organización",
    footer: "Recibiste este correo porque eres el propietario de {{orgName}}.",
  },

  /** Advertencia cuando los créditos de IA bajan del umbral */
  creditsLow: {
    subject:
      "Tus créditos de IA se están agotando ({{creditsRemaining}} restantes)",
    previewText: "Recarga tus créditos para evitar interrupciones del servicio.",
    heading: "Créditos bajos ⚠️",
    greeting: "Hola {{name}},",
    body: [
      "Tu saldo de créditos de IA en {{planName}} ha bajado a {{creditsRemaining}} de {{creditsLimit}}.",
      "Para evitar cualquier interrupción en el servicio, considera mejorar tu plan o comprar créditos adicionales.",
    ],
    primaryCta: "Mejorar plan →",
    creditsRemainingLabel: "Créditos restantes:",
    currentPlanLabel: "Plan actual:",
    footer: "Los créditos se reinician al inicio de cada ciclo de facturación.",
    signOff: "El equipo de {{appName}}",
  },

  /** Notificación cuando falla un pago de suscripción */
  paymentFailed: {
    subject: "Acción requerida: Pago fallido para {{planName}}",
    previewText: "No pudimos procesar tu último pago.",
    heading: "Pago fallido ❌",
    greeting: "Hola {{name}},",
    body: [
      "No pudimos procesar el pago de {{amount}} para tu plan {{planName}}.",
      "Por favor, actualiza tu método de pago para mantener tu suscripción activa. Reintentaremos automáticamente el {{nextRetryDate}}.",
    ],
    primaryCta: "Actualizar método de pago →",
    planLabel: "Plan:",
    amountLabel: "Cantidad:",
    nextRetryLabel: "Próximo intento:",
    footer: "Si crees que esto es un error, por favor contacta a soporte.",
    signOff: "El equipo de facturación de {{appName}}",
  },

  /** Correo de resumen semanal de uso */
  weeklyDigest: {
    subject: "Tu resumen semanal: {{weekStart}} – {{weekEnd}}",
    previewText: "Esto es lo que lograste esta semana.",
    heading: "Tu semana en resumen 📊",
    greeting: "Hola {{name}},",
    body: [
      "Aquí tienes un resumen de tu actividad del {{weekStart}} al {{weekEnd}}.",
    ],
    primaryCta: "Ver panel completo →",
    projectsCreatedLabel: "Proyectos creados",
    apiRequestsLabel: "Solicitudes API",
    creditsUsedLabel: "Créditos usados",
    creditsRemainingLabel: "Créditos restantes",
    footer:
      "Recibes este resumen semanalmente. Gestiona tus preferencias en la configuración.",
    signOff: "¡Sigue construyendo!\nEl equipo de {{appName}}",
  },
} as const;

export default messages;
