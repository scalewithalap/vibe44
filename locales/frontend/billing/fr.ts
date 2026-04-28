/**
 * =============================================================================
 * BILLING LOCALE (fr)
 * =============================================================================
 *
 * French translations for billing-related features.
 */

export const messages = {
  Billing: {
    title: "Facturation",
    description:
      "Gérez votre abonnement, vos méthodes de paiement et vos factures.",
    actions: {
      cancel: "Résilier l'abonnement",
      upgrade: "Améliorer le plan",
    },
    intervals: {
      month: "/mois",
      year: "/an",
      one_time: "À vie",
    },
    cancelModal: {
      title: "Êtes-vous sûr ?",
      description:
        "Votre abonnement restera actif jusqu'à la fin de votre période de facturation actuelle. Après cela, vous passerez au plan Gratuit.",
      confirm: "Oui, Annuler",
      cancel: "Garder l'Abonnement",
    },
    status: {
      active: "Active",
      canceled: "Annulée",
      past_due: "En retard",
      unpaid: "Impayé",
      incomplete: "Incomplète",
      incomplete_expired: "Expirée",
      trialing: "Essai",
      pending: "En attente",
      all: "Tous les statuts",
      canceling: "Annulation",
      expiringBanner:
        "Votre abonnement se termine le {date}. Vous passerez au plan Gratuit après cette date.",
      expired: "Expirée",
    },
    overview: {
      title: "Aperçu de l'Abonnement",
      currentPlan: "Plan Actuel",
      planPrefix: "Vous êtes sur le plan ",
      planSuffix: "",
      nextBillingDate: "Prochaine date de facturation",
    },
    usage: {
      title: "Limites d'Utilisation",
      projects: "Projets",
      teamMembers: "Membres de l'Équipe",
      apiCalls: "Appels API/jour",
      storage: "Stockage",
      unlimited: "Illimité",
    },
    history: {
      title: "Historique de Facturation",
      table: {},
      date: "Date",
      description: "Description",
      amount: "Montant",
      status: "Statut",
      invoice: "Facture",
      download: "Télécharger",
      invoiceNumber: "Facture #",
      empty: "Aucune facture pour l'instant",
      filter: {
        all: "Toutes les Factures",
        paid: "Payées",
        failed: "Échouées",
        pending: "En attente",
      },
    },
    subscriptions: {
      title: "Abonnements Actifs",
      empty: "Aucun abonnement actif",
      plan: "Plan",
      provider: "Fournisseur",
      status: "Statut",
      billingPeriod: "Période de Facturation",
      endsOn: "Se termine le {date}",
      trialEnds: "L'essai se termine le {date}",
      paidWithPolar: "Payé avec Polar",
      from: "Du",
      to: "Au",
    },
    purchases: {
      title: "Produits Achetés",
      empty: "Aucun achat pour l'instant",
      product: "Produit",
      date: "Date",
      amount: "Montant",
      status: "Statut",
      digital: "Produit Numérique",
      download: "Télécharger",
    },
    paymentMethod: {
      title: "Méthode de Paiement",
      cardOnFile: "Carte enregistrée",
      manageViaPortal: "Gérer les Méthodes de Paiement",
      openCustomerPortal: "Ouvrir le Portail Client",
      noPaymentMethod: "Aucun moyen de paiement",
      expires: "Expire le {date}",
      creemPortalNote:
        "La gestion de votre abonnement ouvrira Creem dans une nouvelle fenêtre. Veuillez revenir à cette page après avoir effectué des modifications.",
    },
    empty: {
      title: "Aucune donnée de facturation",
      description:
        "Veuillez contacter le support si vous pensez qu'il s'agit d'une erreur.",
      action: "Contacter le Support",
    },
    toasts: {
      cancelSuccess: "Abonnement annulé avec succès",
      loadFailed: "Échec du chargement des données de facturation",
      openingPortal: "Ouverture du portail...",
      downloadingInvoice: "Téléchargement de la facture...",
      unexpectedError: "Une erreur inattendue s'est produite",
    },
    serverActions: {
      featureDisabled:
        "Cette fonctionnalité de facturation n'est pas disponible",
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
      alreadySubscribedError:
        "Vous êtes déjà abonné à ce plan. Rendez-vous sur votre tableau de bord de facturation pour gérer votre abonnement.",
    },
  },
  Checkout: {
    guest: {
      title: "Terminez votre achat",
      description:
        "Entrez vos coordonnées pour accéder à la page de paiement et souscrire au forfait {planName} {billingInterval}.",
      productDescription:
        "Entrez vos coordonnées pour accéder à la page de paiement et finaliser votre achat de {productName}.",
      plans: {
        starter: "Starter",
        pro: "Pro",
      },
      intervals: {
        month: "(mensuel)",
        year: "(annuel)",
        one_time: "(à vie)",
      },
      labels: {
        name: "Nom Complet",
      },
      placeholders: {},
      disclaimer:
        "Les comptes d'abonnement sont créés après confirmation du paiement. L'accès aux achats uniques est envoyé par email.",
      submit: "Procéder au Paiement",
      processing: "Traitement...",
      loginLink: "Vous avez déjà un compte ? Se connecter",
      errors: {
        exists: "Le compte existe déjà. Veuillez vous connecter.",
        error: "Une erreur s'est produite lors du paiement.",
      },
    },
    success: {
      subscriptionTitle: "Abonnement Réussi !",
      subscriptionDescription:
        "Bienvenue dans le forfait {planName} {billingInterval}. Votre compte a été mis à niveau et vous avez désormais un accès complet aux fonctionnalités premium dans le {planName}.",
      productTitle: "Achat Réussi !",
      productDescription:
        "Merci d'avoir acheté {planName}. Votre commande est terminée et vous pouvez télécharger vos fichiers en cliquant sur le bouton ci-dessous.",
      guest: {
        title: "Vérifiez votre email",
        description:
          "Si vous avez acheté un abonnement, utilisez l'email de configuration de compte envoyé après confirmation du paiement. Les reçus et téléchargements d'achats uniques sont envoyés séparément.",
      },
      invalid: {
        title: "Aucun paiement actif",
        description:
          "Nous n'avons pas pu trouver de session de paiement valide. Si vous avez effectué un achat récemment, veuillez vérifier votre e-mail pour le reçu ou le lien de téléchargement.",
        action: "Voir les Prix",
      },
      actions: {
        receipt: "Voir le Reçu",
        goHome: "Accueil",
      },
      download: {
        preparing: "Préparation de votre téléchargement...",
        button: "Télécharger {fileName}",
        expiry:
          "Ce lien de téléchargement expire dans 72 heures. Une copie a également été envoyée à votre email.",
        error:
          "Le téléchargement n'est pas encore disponible. Consultez votre email pour le lien de téléchargement.",
      },
    },
    products: {
      pill: "Produits",
      title: "Produits Numériques",
      description:
        "Des ressources premium pour accélérer votre prochain projet.",
      errorCreate: "Échec de la création du paiement. Veuillez réessayer.",
      errorGeneric: "Un problème est survenu. Veuillez réessayer.",
      buyNow: "Acheter",
      processing: "Traitement...",
      oneTime: "paiement unique",
    },
  },
} as const;

export default messages;
