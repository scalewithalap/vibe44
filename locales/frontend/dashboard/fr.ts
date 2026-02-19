/**
 * =============================================================================
 * FRONTEND LOCALE — Dashboard (fr)
 * =============================================================================
 *
 * This module contains translations for the authenticated user dashboard:
 * - Organization Management (Organization)
 * - Project Management (Projects)
 * - Sales Analytics (RecentSales)
 * - User Settings (Settings)
 * - API Key Management (ApiKeys)
 * - Affiliate Program (Affiliate)
 * - Dashboard Components (Components)
 *
 * @module locales/frontend/dashboard/fr
 * =============================================================================
 */

const messages = {
  Organization: {
    switcher: {
      label: "Changer d'Organisation",
      placeholder: "Rechercher une équipe...",
      empty: "Aucune organisation trouvée.",
      personal: "Compte Personnel",
      teams: "Équipes",
      switched: "Organisation changée",
      switchedPersonal: "Passé au compte personnel",
      switchFailed: "Échec du changement d'organisation",
      create: "Créer une Organisation",
    },
    members: {
      roles: {
        owner: "Propriétaire",
        admin: "Admin",
        member: "Membre",
      },
      toasts: {
        roleUpdated: "Rôle mis à jour à {role}",
        roleUpdateFailed: "Échec de la mise à jour du rôle",
        memberRemoved: "{name} a été supprimé",
        removeFailed: "Échec de la suppression du membre",
      },
      you: "(vous)",
      actions: "Actions",
      makeAdmin: "Rendre Admin",
      makeMember: "Rendre Membre",
      removeFromTeam: "Retirer de l'équipe",
      empty: "Aucun membre pour l'instant. Invitez quelqu'un pour commencer.",
      title: "Membres de l'Équipe",
      description: "Gérez les membres de votre équipe et leurs rôles.",
      invite: "Inviter un Membre",
    },
    invite: {
      title: "Inviter un Membre",
      description: "Invitez un nouveau membre dans votre organisation.",
      emailLabel: "Email",
      emailPlaceholder: "collegue@exemple.com",
      roleLabel: "Rôle",
      rolePlaceholder: "Sélectionner un rôle",
      roleMember: "Membre",
      roleAdmin: "Admin",
      adminDescription:
        "Les administrateurs peuvent gérer la facturation et les membres.",
      cancel: "Annuler",
      submit: "Envoyer l'Invitation",
      validEmail: "Veuillez entrer une adresse email valide",
      configError: "Gestionnaire d'invitation non configuré",
      inviteFailed: "Échec de l'envoi de l'invitation",
      invited: "Invitation envoyée avec succès",
    },
    create: {
      title: "Créer une Organisation",
      description:
        "Ajoutez une nouvelle organisation pour gérer les projets et les membres.",
      nameLabel: "Nom de l'Organisation",
      namePlaceholder: "Acme Corp.",
      slugLabel: "Slug URL",
      slugPlaceholder: "acme-corp",
      uploadLogo: "Télécharger le Logo",
      logoHelp: "Taille recommandée 256x256px.",
      submit: "Créer une Organisation",
      submitting: "Création...",
      created: "Organisation créée !",
      createFailed: "Échec de la création de l'organisation",
      genericError: "Une erreur inattendue s'est produite. Veuillez réessayer.",
      validation: {
        nameMin:
          "Le nom de l'organisation doit contenir au moins 2 caractères.",
        slugMin: "Le slug doit contenir au moins 2 caractères.",
        slugRegex:
          "Le slug ne peut contenir que des lettres minuscules, des chiffres et des tirets.",
      },
    },
    inviteCard: {
      title: "Invitation d'Équipe",
      description: "Vous avez été invité à rejoindre <bold>{orgName}</bold>",
      joiningAs: "Rejoindre en tant que",
      loginPrompt:
        "Veuillez vous connecter ou vous inscrire pour accepter cette invitation.",
      login: "Se connecter",
      signup: "S'inscrire",
      accept: "Accepter",
      decline: "Refuser",
      alert: "Logique d'acceptation à implémenter",
    },
    emptyState: {
      title: "Aucune organisation.",
      description: "Créez ou rejoignez une organisation pour commencer.",
      descriptionPro:
        "Les organisations sont une fonctionnalité Pro. Mettez à niveau pour débloquer la collaboration d'équipe.",
      upgrade: "Passer à Pro",
    },
    dashboard: {
      title: "Organisation",
      description: "Gérez les membres de votre équipe et les permissions.",
      invite: "Inviter un Membre",
      membersTitle: "Membres de l'Équipe",
      membersDescription:
        "{count, plural, =0 {Aucun membre} one {1 membre} other {# membres}} dans votre organisation",
      membersEmpty: "Aucun membre pour le moment",
      membersEmptyDesc: "Invitez des membres de l'équipe pour commencer",
      searchPlaceholder: "Rechercher des membres...",
      invitesTitle: "Invitations en Attente",
      invitesDescription:
        "Invitations envoyées aux utilisateurs qui n'ont pas encore accepté.",
      revoke: "Révoquer",
      invitesEmpty: "Aucune invitation en attente.",
      invitedTime: "Invité {time}",
      toasts: {
        ownerRoleError:
          "Impossible d'attribuer le rôle de propriétaire. Transférez la propriété à la place.",
        roleUpdateFailed: "Échec de la mise à jour du rôle",
        roleUpdated: "Rôle mis à jour avec succès",
        removeFailed: "Échec de la suppression du membre",
        memberRemoved: "Membre supprimé",
        revokeFailed: "Échec de la révocation de l'invitation",
        revoked: "Invitation révoquée",
        inviteFailed: "Échec de l'envoi de l'invitation",
        invited: "Invitation envoyée à {email}",
      },
      relativeTime: {
        today: "aujourd'hui",
        yesterday: "hier",
        daysAgo: "il y a {days} jours",
      },
    },
    settings: {
      pageTitle: "Paramètres de l'Organisation",
      noOrgSelected: "Aucune Organisation Sélectionnée",
      noOrgDescription:
        "Veuillez sélectionner ou créer une organisation dans la barre latérale pour gérer les paramètres.",
      loadError: "Échec du chargement des détails de l'organisation",
      tabs: {
        general: "Général",
        members: "Membres",
        billing: "Facturation",
        profile: "Profil",
        security: "Sécurité",
        notifications: "Notifications",
        developer: "Développeur",
        activity: "Activité",
      },
      general: {
        identityTitle: "Identité de l'Organisation",
        identityDescription: "Gérez le logo et le nom de votre organisation.",
        nameLabel: "Nom de l'Organisation",
        slugLabel: "Slug URL",
        slugHelp: "Le slug ne peut pas être modifié après la création.",
        save: "Enregistrer les Modifications",
        saving: "Enregistrement...",
        dangerZone: "Zone de Danger",
        deleteWarning:
          "La suppression de cette organisation est irréversible. Tous les projets et données seront perdus.",
        delete: "Supprimer l'Organisation",
        deleteConfirmTitle: 'Supprimer "{name}" ?',
        deleteConfirmDescription:
          "Cette action ne peut pas être annulée. Cela supprimera définitivement votre organisation, tous les membres perdront l'accès et toutes les données associées seront supprimées de nos serveurs.",
        deleteConfirm: "Oui, supprimer l'organisation",
        deleting: "Suppression...",
        cancel: "Annuler",
        toasts: {
          updated: "Organisation mise à jour avec succès",
          updateFailed: "Échec de la mise à jour de l'organisation",
          deleted: "Organisation supprimée",
          deleteFailed: "Échec de la suppression de l'organisation",
          genericError: "Une erreur inattendue s'est produite",
        },
      },
      members: {
        title: "Membres de l'Équipe",
        description:
          "Gérez qui a accès à cette organisation. ({count} membres)",
        empty: "Aucun membre trouvé.",
        makeAdmin: "Passer Admin",
        makeMember: "Passer Membre",
        remove: "Supprimer",
        you: "Vous",
        roles: {
          owner: "Propriétaire",
          admin: "Admin",
          member: "Membre",
        },
        toasts: {
          removed: "Membre supprimé",
          removeFailed: "Échec de la suppression du membre",
          roleUpdated: "Rôle mis à jour",
          roleFailed: "Échec de la mise à jour du rôle",
          genericError: "Une erreur inattendue s'est produite",
        },
      },
      billing: {
        title: "Abonnement et Facturation",
        description:
          "Gérez votre forfait, vos méthodes de paiement et consultez vos factures.",
        portalTitle: "Portail de Facturation",
        portalDescription:
          "Mettez à jour le mode de paiement, consultez les factures et gérez votre abonnement.",
        openPortal: "Ouvrir le Portail de Facturation",
        opening: "Ouverture...",
        footer:
          "Le portail de facturation est propulsé par Stripe. Vous pouvez mettre à jour votre mode de paiement en toute sécurité, télécharger les factures et annuler votre abonnement à tout moment.",
        toasts: {
          openFailed: "Échec de l'ouverture du portail de facturation",
        },
      },
    },
    inviteSubject: "Vous êtes invité à rejoindre {orgName}",
    inviteTitle: "Vous avez été invité !",
    inviteBody:
      "<strong>{inviterName}</strong> vous a invité à rejoindre <strong>{orgName}</strong>.",
    defaultInviter: "Un membre de l'équipe",
    inviteClick:
      "Cliquez sur le bouton ci-dessous pour accepter l'invitation :",
    acceptInvite: "Accepter l'invitation",
    inviteExpiry: "Cette invitation expire dans 7 jours.",
    createAccountHint:
      "Si vous n'avez pas de compte, vous pourrez en créer un.",
    errors: {
      disabled: "Les organisations sont désactivées",
      upgradeRequired:
        "Passez au plan Pro pour créer des organisations avec des membres d'équipe",
      adminRequired: "Accès administrateur requis",
      ownerOnly: "Seul le propriétaire peut supprimer cette organisation",
      notMember: "Pas membre de cette organisation",
      memberNotFound: "Membre non trouvé",
      cannotChangeOwner: "Impossible de modifier le rôle du propriétaire",
      cannotRemoveOwner:
        "Impossible de supprimer le propriétaire de l'organisation",
      ownerCannotLeave:
        "Le propriétaire ne peut pas partir. Transférez la propriété ou supprimez l'organisation.",
      memberLimitReached:
        "Limite de membres atteinte ({limit}). Mettez à niveau pour en ajouter plus.",
      alreadyMember: "L'utilisateur est déjà membre",
      invitePending: "Invitation déjà en attente pour cet email",
      inviteNotFound: "Invitation non trouvée",
      inviteStatus: "L'invitation a été {status}",
      inviteExpired: "L'invitation a expiré",
      inviteEmailMismatch:
        "Cette invitation a été envoyée à {email}. Veuillez vous connecter avec cet email.",
      memberCapacityReached: "L'organisation a atteint sa capacité de membres",
      signInRequired: "Veuillez vous connecter ou créer un compte d'abord",
    },
  },
  Dashboard: {
    Analytics: {
      title: "Analytique",
      description: "Mesures de performance détaillées et informations",
    },
    Overview: {
      title: "Tableau de Bord",
      description:
        "Aperçu des indicateurs de performance et des informations de votre entreprise.",
    },
    serverActions: {
      metrics: {
        revenue: "Revenu",
        activity: "Activité",
        transactions: "Transactions",
        avgOrder: "Panier Moyen",
      },
      sales: {
        subscription: "Abonnement",
        unknown: "Inconnu",
        status: {
          success: "Succès",
          processing: "Traitement",
          failed: "Échec",
        },
      },
      days: {
        sun: "Dim",
        mon: "Lun",
        tue: "Mar",
        wed: "Mer",
        thu: "Jeu",
        fri: "Ven",
        sat: "Sam",
      },
    },
    Projects: {
      title: "Projets",
      description: "Gérez et organisez vos projets.",
      newProject: "Nouveau Projet",
      createTitle: "Créer un Projet",
      createDesc: "Ajoutez un nouveau projet à votre espace de travail.",
      editTitle: "Modifier le Projet",
      editDesc: "Mettre à jour les détails du projet.",
      placeholders: {
        name: "Nom du Projet",
        desc: "Description du Projet",
        search: "Rechercher des projets...",
      },
      buttons: {
        create: "Créer un Projet",
        save: "Enregistrer",
        edit: "Modifier",
        delete: "Supprimer",
        cancel: "Annuler",
      },
      toasts: {
        created: "Projet créé avec succès",
        deleted: "Projet supprimé",
        updated: "Projet mis à jour",
        titleRequired: "Le titre est requis",
        createFailed: "Échec de la création du projet",
        deleteFailed: "Échec de la suppression du projet",
        updateFailed: "Échec de la mise à jour du projet",
        genericError: "Une erreur est survenue",
      },
      empty: "Aucun projet trouvé",
      emptySearch: "Aucun projet ne correspond à votre recherche",
      openMenu: "Ouvrir le menu",
      created: "Créé {date}",
      updated: "Mis à jour {date}",
      time: {
        justNow: "À l'instant",
        minutesAgo: "il y a {count}m",
        hoursAgo: "il y a {count}h",
        daysAgo: "il y a {count}j",
        unknown: "Inconnu",
      },
    },
    RecentSales: {
      title: "Produits les Plus Vendus",
      description: "Vous avez réalisé {count} ventes ce mois-ci.",
      viewAll: "Voir Tout",
      noSalesTitle: "Pas de ventes récentes",
      noSalesDescription:
        "Vous n'avez pas encore réalisé de ventes. Les transactions apparaîtront ici une fois qu'elles auront lieu.",
      headers: {
        product: "Produit",
        category: "Catégorie",
        stock: "Stock",
        trend: "Tendance",
        price: "Prix",
        date: "Date",
      },
      stockStatus: {
        inStock: "En Stock",
        lowStock: "Stock Faible",
        outOfStock: "Rupture de Stock",
        unknown: "Inconnu",
      },
      categoryFallback: "Général",
      altAvatar: "Avatar",
    },
    Settings: {
      title: "Paramètres",
      description:
        "Gérez vos informations personnelles, votre abonnement et vos préférences de sécurité.",
      deleteAccount: {
        title: "Supprimer le Compte",
        description:
          "Cette action est irréversible. Cela supprimera définitivement votre compte et effacera vos données de nos serveurs.",
        button: "Supprimer le Compte",
        confirmPlaceholder: 'Tapez "{email}" pour confirmer',
        dangerZoneTitle: "Zone de Danger",
        dangerZoneDesc: "Actions Permanentes",
      },
      profile: {
        title: "Profil",
        desc: "Informations Publiquement Disponibles",
        fullName: "Nom Complet",
        bio: "Bio",
        bioDesc: "Parlez-nous un peu de vous.",
        save: "Enregistrer",
        saving: "Enregistrement...",
        placeholders: {
          username: "vibecoder",
          bio: "Je code des trucs.",
        },
        avatar: {
          uploadNew: "Télécharger nouveau",
          uploading: "Téléchargement...",
          remove: "Supprimer",
          helper: "JPG, PNG, WebP ou GIF. 5 Mo max.",
          toasts: {
            invalidType:
              "Type de fichier invalide. Utilisez JPEG, PNG, WebP ou GIF.",
            tooLarge: "Fichier trop volumineux. Maximum 5 Mo pour les avatars.",
            updated: "Avatar mis à jour avec succès",
            uploadFailed: "Échec du téléchargement de l'avatar",
            removed: "Avatar supprimé",
            removeFailed: "Échec de la suppression de l'avatar",
          },
        },
      },
      otherInfo: {
        title: "Autres Infos",
        desc: "Informations Immuables",
        email: "Email",
        emailDesc: "L'email ne peut pas être modifié manuellement.",
        emailProvider: "Email",
        signedInVia: "Connecté via",
        preferences: "Vos Préférences",
        experience: "Expérience",
        usage: "Utilisation",
        goals: "Objectifs",
      },
      toasts: {
        profileUpdated: "Profil mis à jour avec succès",
        updateFailed: "Échec de la mise à jour du profil",
        genericError: "Une erreur est survenue",
        emailMismatch: "La confirmation de l'email ne correspond pas",
        accountDeleted: "Compte supprimé. Redirection...",
        deleteFailed: "Échec de la suppression du compte",
      },
      Notifications: {
        title: "Préférences de messagerie",
        subtitle: "Notifications et alertes",
        security: {
          title: "E-mails de sécurité",
          description:
            "Alertes importantes concernant la sécurité de votre compte.",
        },
        marketing: {
          title: "E-mails marketing",
          description:
            "Recevez des e-mails sur les nouveaux produits, fonctionnalités et offres.",
        },
        updates: {
          title: "Mises à jour produits",
          description:
            "Restez à jour avec les dernières fonctionnalités et améliorations.",
        },
        digest: {
          title: "Résumé hebdomadaire",
          description: "Recevez un résumé hebdomadaire de votre activité.",
        },
        toasts: {
          updateFailed: "Échec de la mise à jour des préférences",
        },
      },
    },
    ApiKeys: {
      cardTitle: "Clés API",
      cardDesc: "Accès Développeur",
      title: "Clé API Créée",
      yourKey: "Votre Clé API",
      createTitle: "Créer une Clé API",
      createDesc: "Donnez un nom descriptif à votre clé.",
      placeholder: "ex. Backend Production",
      copyKeyDesc: "Copiez votre clé maintenant. Vous ne la verrez plus !",
      empty: {
        title: "Pas encore de clés API",
        desc: "Créez-en une pour commencer",
      },
      buttons: {
        createNew: "Créer une Nouvelle Clé",
        done: "Terminé",
        cancel: "Annuler",
        create: "Créer Clé",
      },
      toasts: {
        copied: "Copié dans le presse-papiers",
        revoked: "Clé API révoquée",
        created: "Clé API créée !",
        deleteFailed: "Échec de la suppression de la clé",
        createFailed: "Échec de la création de la clé",
        nameRequired: "Veuillez entrer un nom pour la clé",
        genericError: "Une erreur est survenue",
      },
      keyNameLabel: "Nom de la Clé",
    },
    Affiliate: {
      dashboard: {
        title: "Tableau de Bord Affilié",
        description: "Suivez vos parrainages et revenus",
      },
      referralLink: "Votre Lien de Parrainage",
      referralDesc: "Partagez ce lien pour gagner des commissions.",
      copyToast: "Lien copié dans le presse-papiers !",
      payoutHistory: "Historique des Paiements",
      stats: {
        totalClicks: "Total Clics",
        conversions: "Conversions",
        conversionRate: "{rate}% taux de conversion",
        totalEarnings: "Gains Totaux",
        pendingEarnings: "Gains en Attente",
        readyForPayout: "Prêt pour paiement",
        minPayout: "Min ${amount} pour paiement",
      },
      payoutDesc: "Historique de vos paiements de commission",
      payoutEmpty:
        "Pas encore de paiements. Commencez à parrainer pour gagner des commissions !",
      table: {
        date: "Date",
        amount: "Montant",
        status: "Statut",
      },
      application: {
        underReview: "Candidature en Cours d'Examen",
        programTitle: "Programme d'Affiliation",
        reviewDesc:
          "Nous examinons votre candidature. Nous reviendrons vers vous bientôt.",
        rejectedDesc: "Votre candidature n'a pas été approuvée.",
        programDesc:
          "Les organisations sont meilleures entre amis. Parrainez et gagnez 20% de commission.",
        benefits: {
          commission: "20% Commission Récurrente",
          payouts: "Paiements Mensuels Fiables",
          analytics: "Analytique en Temps Réel",
        },
        buttons: {
          reapply: "Ré-appliquer",
          join: "Rejoindre le Programme",
        },
        toasts: {
          submitted: "Candidature soumise avec succès !",
        },
      },
      errors: {
        pending: "Candidature déjà en attente",
        alreadyApproved: "Déjà un affilié approuvé",
        notApproved: "Pas un affilié approuvé",
        minPayout: "Le paiement minimum est de 50 $",
      },
    },
    Components: {
      datePicker: {
        pickDate: "Choisir une date",
      },
      chart: {
        loading: "Chargement du graphique...",
      },
    },
  },
  Checkout: {
    guest: {
      title: "Terminez votre achat",
      description:
        "Entrez vos coordonnées pour créer un compte et procéder au paiement.",
      labels: {
        name: "Nom Complet",
        email: "Email",
      },
      placeholders: {
        name: "Jean Dupont",
        email: "jean@exemple.com",
      },
      disclaimer:
        "Nous allons créer un compte sécurisé pour vous. Vous recevrez un email pour définir votre mot de passe après le paiement.",
      submit: "Procéder au Paiement",
      processing: "Traitement...",
      loginLink: "Vous avez déjà un compte ? Se connecter",
      errors: {
        exists: "Le compte existe déjà. Veuillez vous connecter.",
      },
    },
    success: {
      title: "Bienvenue sur {planName} !",
      description:
        "Votre paiement a réussi et votre compte a été mis à niveau. Vous avez maintenant un accès complet à toutes les fonctionnalités de {planName}.",
      guest: {
        title: "Vérifiez votre email",
        description:
          "Nous avons envoyé un lien de réinitialisation de mot de passe à votre email. Veuillez définir votre mot de passe pour accéder à votre tableau de bord en toute sécurité.",
      },
      actions: {
        dashboard: "Aller au Tableau de Bord",
        receipt: "Voir le Reçu",
      },
    },
  },
  Billing: {
    title: "Facturation",
    description:
      "Gérez votre abonnement, vos méthodes de paiement et vos factures.",
    actions: {
      cancel: "Annuler l'Abonnement",
      upgrade: "Mettre à niveau",
      managePayment: "Gérer les Méthodes de Paiement",
      openingPortal: "Ouverture du Portail...",
      download: "Télécharger",
      filter: "Filtrer",
    },
    cancelModal: {
      title: "Êtes-vous sûr ?",
      description:
        "Votre abonnement restera actif jusqu'à la fin de votre période de facturation actuelle. Après cela, vous passerez au plan Gratuit.",
      confirm: "Oui, Annuler",
      cancel: "Garder l'Abonnement",
    },
    status: {
      canceling: "Annulation",
      active: "Actif",
      pastDue: "En retard",
      unpaid: "Impayé",
      expiringBanner:
        "Votre abonnement se termine le {date}. Vous passerez au plan Gratuit après cette date.",
    },
    overview: {
      title: "Aperçu de l'Abonnement",
      currentPlan: "Plan Actuel",
      planDesc: "Vous êtes sur le Plan <bold>{plan}</bold>.",
      nextBilling: "Prochaine facturation : <mono>{date}</mono>.",
    },
    usage: {
      title: "Limites d'Utilisation",
      apiCalls: "Appels API/jour",
      storage: "Stockage",
    },
    history: {
      title: "Historique de Facturation",
      table: {
        date: "Date",
        desc: "Description",
        amount: "Montant",
        status: "Statut",
        invoice: "Facture",
      },
      empty: "Aucune facture pour l'instant",
    },
    paymentMethod: {
      title: "Méthode de Paiement",
      debit: "DÉBIT",
    },
    empty: {
      title: "Aucune donnée de facturation",
      description:
        "Veuillez contacter le support si vous pensez qu'il s'agit d'une erreur.",
    },
    toasts: {
      cancelSuccess: "Abonnement annulé avec succès",
      cancelFailed: "Échec de l'annulation de l'abonnement",
      openPortalFailed: "Échec de l'ouverture du portail de facturation",
      loadFailed: "Échec du chargement des données de facturation",
      downloading: "Téléchargement de la facture {id}...",
      filterComingSoon: "Filtre bientôt disponible",
      genericError: "Une erreur est survenue",
    },
  },
  Security: {
    Mfa: {
      title: "Authentification à Deux Facteurs",
      descriptionEnabled:
        "Votre compte est protégé par une authentification à deux facteurs TOTP.",
      descriptionDisabled:
        "Ajoutez une couche de sécurité supplémentaire avec une application d'authentification.",
      active: "Actif",
      buttons: {
        enable: "Activer MFA",
        disable: "Désactiver",
        disabling: "Désactivation...",
        verify: "Vérifier et Activer",
        verifying: "Vérification...",
        cancel: "Annuler",
      },
      enrollment: {
        title: "Activer l'Authentification à Deux Facteurs",
        description:
          "Scannez le code QR ci-dessous avec votre application d'authentification, puis entrez le code à 6 chiffres pour vérifier.",
        manualEntry: "Impossible de scanner ? Entrez ce secret manuellement :",
        enterCode: "Entrez le code à 6 chiffres de votre application :",
      },
      disableDialog: {
        title: "Désactiver l'Authentification à Deux Facteurs ?",
        description:
          "Cela supprimera la couche de sécurité supplémentaire de votre compte. Vous pourrez la réactiver à tout moment.",
      },
      toasts: {
        enrollStartFailed: "Échec du démarrage de l'enrôlement MFA",
        enabled: "MFA activé avec succès !",
        invalidCode: "Code de vérification invalide",
        disableFailed: "Échec de la désactivation du MFA",
        disabled: "MFA a été désactivé",
      },
    },
    Passkeys: {
      title: "Clés d'accès (Passkeys)",
      description:
        "Connectez-vous avec la biométrie, des clés de sécurité ou l'authentificateur intégré de votre appareil.",
      buttons: {
        add: "Ajouter Passkey",
        registering: "Enregistrement...",
        remove: "Supprimer Passkey",
        removing: "Suppression...",
        cancel: "Annuler",
      },
      empty: {
        title: "Aucune passkey enregistrée.",
        description:
          "Ajoutez une passkey pour activer la connexion sans mot de passe.",
      },
      list: {
        unnamed: "Passkey sans nom",
        added: "Ajouté le {date}",
        lastUsed: "Dernier usage {date}",
        neverUsed: "Jamais utilisé",
        renameTitle: "Renommer",
        deleteTitle: "Supprimer",
      },
      deleteDialog: {
        title: "Supprimer Passkey ?",
        description:
          'Supprimer "{name}" ? Vous ne pourrez plus l\'utiliser pour vous connecter.',
      },
      toasts: {
        registered: "Passkey enregistré avec succès !",
        registerFailed: "Échec de l'enregistrement de la passkey",
        removed: "Passkey supprimé",
        removeFailed: "Échec de la suppression de la passkey",
        renamed: "Passkey renommé",
        renameFailed: "Échec du renommage",
      },
    },
    ActivityLogs: {
      title: "Journaux d'Activité",
      subtitle: "Sécurité et Événements",
      empty: {
        title: "Aucune activité récente",
        description: "Vos actions récentes apparaîtront ici",
      },
      status: {
        warning: "Avertissement",
        success: "Succès",
      },
      time: {
        justNow: "À l'instant",
        minsAgo: "il y a {count} min",
        hoursAgo: "il y a {count} h",
        daysAgo: "il y a {count} j",
      },
    },
  },
} as const;

export default messages;
