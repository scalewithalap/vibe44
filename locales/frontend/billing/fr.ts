/**
 * =============================================================================
 * BILLING LOCALE (fr)
 * =============================================================================
 *
 * French translations for billing-related features.
 */

export const messages = {
  Billing: {
    serverActions: {
      invalidInput: "Entrée invalide",
      unauthorized: "Non autorisé",
      freeTierCheckoutError:
        "Impossible de créer un paiement pour le plan gratuit",
      profileNotFound: "Profil introuvable",
      priceNotConfigured: "Prix non configuré pour {tier} {interval}",
      checkoutCreateError: "Échec de la création du paiement",
      checkoutSessionError: "Échec de la création de la session de paiement",
      noBillingAccount: "Aucun compte de facturation trouvé",
      portalOpenError: "Échec de l'ouverture du portail",
      portalError: "Échec de l'ouverture du portail de facturation",
      noActiveSubscription: "Aucune abonnement actif trouvé",
      subscriptionCancelError: "Échec de l'annulation de l'abonnement",
      billingDataFetchError:
        "Échec de la récupération des données de facturation",
      orgNotFound: "Organisation introuvable",
      onlyOwnerManageSeats:
        "Seul le propriétaire de l'organisation peut gérer les sièges",
      seatUpdateError: "Échec de la mise à jour des sièges",
      noSubscriptionMessage:
        "Vous devez vous abonner à un plan avant d'accéder au portail de facturation.",
      userExistsError:
        "Un compte avec cet email existe déjà. Veuillez vous connecter d'abord.",
      accountCreateError: "Échec de la création du compte. Veuillez réessayer.",
    },
    actions: { cancel: "Annuler l'Abonnement" },
    cancelModal: {
      cancel: "Conserver l'Abonnement",
      confirm: "Oui, Annuler l'Abonnement",
      description: "Êtes-vous sûr de vouloir annuler votre abonnement ?",
      title: "Annuler l'Abonnement",
    },
    status: {
      canceling: "Annulation en cours...",
      expiringBanner: "Votre abonnement expirera le {date}.",
    },
    toasts: {
      cancelSuccess: "Abonnement annulé avec succès.",
    },
  },
} as const;

export default messages;
