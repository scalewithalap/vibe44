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
} as const;

export default messages;
