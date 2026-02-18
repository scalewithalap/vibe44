/**
 * =============================================================================
 * BILLING LOCALE (es)
 * =============================================================================
 *
 * Spanish translations for billing-related features.
 */

export const billing = {
  serverActions: {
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
  },
} as const;

export default billing;
