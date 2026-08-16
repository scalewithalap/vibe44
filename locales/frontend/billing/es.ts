/**
 * =============================================================================
 * BILLING LOCALE (es)
 * =============================================================================
 *
 * Spanish translations for billing-related features.
 */

export const messages = {
  Billing: {
    title: "Facturación",
    description: "Gestiona tu suscripción, métodos de pago y facturas.",
    actions: {
      cancel: "Cancelar Suscripción",
      upgrade: "Mejorar Plan",
    },
    intervals: {
      month: "/mes",
      year: "/año",
      one_time: "De por vida",
    },
    cancelModal: {
      title: "¿Estás seguro?",
      description:
        "Tu suscripción permanecerá activa hasta el final de tu período de facturación actual. Después de eso, serás degradado al plan Gratuito.",
      confirm: "Sí, Cancelar",
      cancel: "Mantener Suscripción",
    },
    status: {
      active: "Activa",
      canceled: "Cancelada",
      past_due: "Vencida",
      unpaid: "Impago",
      incomplete: "Incompleta",
      incomplete_expired: "Expirada",
      trialing: "De prueba",
      pending: "Pendiente",
      all: "Todos los Estados",
      canceling: "Cancelando",
      expiringBanner:
        "Tu suscripción termina el {date}. Serás degradado al plan Gratuito después de esta fecha.",
      expired: "Expirada",
    },
    overview: {
      title: "Resumen de Suscripción",
      currentPlan: "Plan Actual",
      planPrefix: "Estás en el plan ",
      planSuffix: "",
      nextBillingDate: "Próxima fecha de facturación",
    },
    usage: {
      title: "Límites de Uso",
      projects: "Proyectos",
      teamMembers: "Miembros del Equipo",
      apiCalls: "Llamadas API/día",
      storage: "Almacenamiento",
      unlimited: "Ilimitado",
    },
    history: {
      title: "Historial de Facturación",
      table: {},
      date: "Fecha",
      description: "Descripción",
      amount: "Monto",
      status: "Estado",
      invoice: "Factura",
      download: "Descargar",
      invoiceNumber: "Factura #",
      empty: "Aún no hay facturas",
      filter: {
        all: "Todas las Facturas",
        paid: "Pagadas",
        failed: "Fallidas",
        pending: "Pendientes",
      },
    },
    subscriptions: {
      title: "Suscripciones Activas",
      empty: "No hay suscripciones activas",
      plan: "Plan",
      provider: "Proveedor",
      status: "Estado",
      billingPeriod: "Periodo de Facturación",
      endsOn: "Termina el {date}",
      trialEnds: "La prueba termina el {date}",
      paidWithPolar: "Pagado con Polar",
      from: "Desde",
      to: "Hasta",
    },
    purchases: {
      title: "Productos Comprados",
      empty: "Aún no hay compras",
      product: "Producto",
      date: "Fecha",
      amount: "Monto",
      status: "Estado",
      digital: "Producto Digital",
      download: "Descargar",
    },
    paymentMethod: {
      title: "Método de Pago",
      cardOnFile: "Tarjeta registrada",
      manageViaPortal: "Gestionar Métodos de Pago",
      openCustomerPortal: "Abrir Portal de Cliente",
      noPaymentMethod: "Sin método de pago",
      expires: "Expira en {date}",
      creemPortalNote:
        "Administrar su suscripción abrirá Creem en una nueva ventana. Regrese a esta página después de realizar cambios.",
    },
    empty: {
      title: "Sin datos de facturación",
      description: "Por favor contacta soporte si crees que esto es un error.",
      action: "Contactar Soporte",
    },
    toasts: {
      cancelSuccess: "Suscripción cancelada exitosamente",
      loadFailed: "Error al cargar datos de facturación",
      openingPortal: "Abriendo Portal...",
      downloadingInvoice: "Descargando factura...",
      unexpectedError: "Ocurrió un error inesperado",
    },
    serverActions: {
      featureDisabled: "Esta función de facturación no está disponible",
      invalidInput: "Entrada inválida",
      unauthorized: "No autorizado",
      freeTierCheckoutError: "No se puede crear pago para el plan gratuito",
      profileNotFound: "Perfil no encontrado",
      priceNotConfigured: "Precio no configurado para {tier} {interval}",
      checkoutCreateError: "Error al crear pago",
      checkoutSessionError: "Error al crear sesión de pago",
      noBillingAccount: "No se encontró cuenta de facturación",
      portalOpenError: "Error al abrir portal",
      portalError: "Error al abrir portal de facturación",
      noActiveSubscription: "No se encontró suscripción activa",
      subscriptionCancelError: "Error al cancelar suscripción",
      billingDataFetchError: "Error al obtener datos de facturación",
      orgNotFound: "Organización no encontrada",
      onlyOwnerManageSeats:
        "Solo el propietario de la organización puede gestionar los asientos",
      seatUpdateError: "Error al actualizar asientos",
      noSubscriptionMessage:
        "Necesitas suscribirte a un plan antes de acceder al portal de facturación.",
      userExistsError:
        "Ya existe una cuenta con este correo electrónico. Por favor, inicia sesión primero.",
      accountCreateError:
        "Error al crear la cuenta. Por favor, inténtalo de nuevo.",
      alreadySubscribedError:
        "Ya estás suscrito a este plan. Visita tu panel de facturación para gestionar tu suscripción.",
    },
  },
  Checkout: {
    guest: {
      title: "Completa tu compra",
      description:
        "Introduce tus datos para proceder a la página de pago y suscribirte al plan {planName} {billingInterval}.",
      productDescription:
        "Introduce tus datos para proceder a la página de pago y completar tu compra de {productName}.",
      plans: {
        starter: "Starter",
        pro: "Pro",
      },
      intervals: {
        month: "(mensual)",
        year: "(anual)",
        one_time: "(de por vida)",
      },
      labels: {
        name: "Nombre Completo",
      },
      placeholders: {},
      disclaimer:
        "Las cuentas de suscripción se crean después de confirmar el pago. El acceso a compras únicas se entrega por correo.",
      submit: "Proceder al Pago",
      processing: "Procesando...",
      loginLink: "¿Ya tienes cuenta? Iniciar Sesión",
      errors: {
        exists: "La cuenta ya existe. Por favor inicia sesión.",
        error: "Ocurrió un error duranta el pago.",
      },
    },
    success: {
      subscriptionTitle: "¡Suscrito con Éxito!",
      subscriptionDescription:
        "Bienvenido al plan {planName} {billingInterval}. Tu cuenta ha sido actualizada y ahora tienes acceso completo a las funciones premium en el {planName}.",
      productTitle: "¡Compra Exitosa!",
      productDescription:
        "Gracias por comprar {planName}. Tu pedido se ha completado y puedes descargar tus archivos haciendo clic en el botón de abajo.",
      guest: {
        title: "Revisa tu correo",
        description:
          "Si compraste una suscripción, usa el correo de configuración de cuenta enviado después de confirmar el pago. Los recibos y descargas de compras únicas se envían por separado.",
      },
      invalid: {
        title: "No hay pago activo",
        description:
          "No pudimos encontrar una sesión de pago válida. Si realizaste una compra recientemente, revisa tu correo electrónico para obtener el recibo o enlace de descarga.",
        action: "Ver Precios",
      },
      actions: {
        receipt: "Ver Recibo",
        goHome: "Inicio",
      },
      download: {
        preparing: "Preparando tu descarga...",
        button: "Descargar {fileName}",
        expiry:
          "Este enlace de descarga expira en 72 horas. También se ha enviado una copia a tu correo.",
        error:
          "La descarga aún no está disponible. Revisa tu correo para el enlace de descarga.",
      },
    },
    products: {
      pill: "Productos",
      title: "Productos Digitales",
      description: "Recursos premium para acelerar tu próximo proyecto.",
      errorCreate: "Error al crear pago. Por favor, inténtalo de nuevo.",
      errorGeneric: "Algo salió mal. Por favor, inténtalo de nuevo.",
      buyNow: "Comprar ahora",
      processing: "Procesando...",
      oneTime: "pago único",
    },
  },
} as const;

export default messages;
