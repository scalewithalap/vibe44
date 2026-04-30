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
      actions: "Actions",
      roles: {
        owner: "Propriétaire",
        admin: "Administrateur",
        member: "Membre",
      },
      toasts: {
        roleUpdated: "Rôle mis à jour à {role}",
        roleUpdateFailed: "Échec de la mise à jour du rôle",
        memberRemoved: "{name} a été supprimé",
        removeFailed: "Échec de la suppression du membre",
      },
      you: "(vous)",
      makeAdmin: "Rendre Admin",
      makeMember: "Rendre Membre",
      removeFromTeam: "Retirer de l'équipe",
      empty: "Aucun membre pour l'instant. Invitez quelqu'un pour commencer.",
      description: "Gérez les membres de votre équipe et leurs rôles.",
    },
    invite: {
      title: "Inviter un Membre",
      description: "Invitez un nouveau membre dans votre organisation.",
      emailPlaceholder: "collegue@exemple.com",
      roleLabel: "Rôle",
      rolePlaceholder: "Sélectionner un rôle",
      adminDescription:
        "Les administrateurs peuvent gérer la facturation et les membres.",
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
      slugLabel: "Organisation URL",
      slugPlaceholder: "acme-corp",
      uploadLogo: "Télécharger le Logo",
      logoHelp: "Taille recommandée 256x256px.",
      submit: "Créer une Organisation",
      submitting: "Création...",
      created: "Organisation créée !",
      createFailed: "Échec de la création de l'organisation",
      genericError: "Une erreur s'est produite. Veuillez réessayer.",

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
      accept: "Accepter",
      accepting: "Acceptation...",
      accepted: "Invitation acceptée",
      acceptFailed: "Échec de l'acceptation de l'invitation",
      decline: "Refuser",
    },
    emptyState: {
      title: "Aucune organisation.",
      description: "Créez ou rejoignez une organisation pour commencer.",
      upgrade: "Passer à Pro",
      descriptionPro:
        "Les organisations sont une fonctionnalité Pro. Mettez à niveau pour débloquer la collaboration d'équipe.",
    },
    dashboard: {
      title: "Tableau de Bord de l'Organisation",
      description: "Gérez les membres de votre équipe et les permissions.",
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
    },
    settings: {
      pageTitle: "Paramètres de l'Organisation",
      noOrgSelected: "Aucune Organisation Sélectionnée",
      noOrgDescription:
        "Veuillez sélectionner ou créer une organisation depuis la barre latérale pour gérer les paramètres.",

      tabs: {
        profile: "Profil",
        developer: "Développeur",
        activity: "Activité",
      },
      general: {
        identityTitle: "Identité de l'Organisation",
        identityDescription: "Gérez le logo et le nom de votre organisation.",
        nameLabel: "Nom de l'Organisation",
        slugLabel: "Organisation URL",
        slugHelp:
          "L'URL de l'organisation ne peut pas être modifié après la création.",
        dangerZone: "Zone de Danger",
        deleteWarning:
          "La suppression de cette organisation est irréversible. Tous les projets et données seront perdus.",
        deleteConfirmTitle: 'Supprimer "{name}" ?',
        deleteConfirmDescription:
          "Cette action ne peut pas être annulée. Cela supprimera définitivement votre organisation, tous les membres perdront l'accès et toutes les données associées seront supprimées de nos serveurs.",
        deleteConfirm: "Oui, supprimer l'organisation",
        deleteConfirmTypeToConfirm:
          'Veuillez taper "<bold>{name}</bold>" pour confirmer.',
        deleting: "Suppression...",
        toasts: {
          updated: "Organisation mise à jour avec succès",
          updateFailed: "Échec de la mise à jour de l'organisation",
          deleted: "Organisation supprimée",
          deleteFailed: "Échec de la suppression de l'organisation",
        },
        save: "Enregistrer les modifications",
        cancel: "Annuler",
      },
      members: {
        title: "Membres de l'Équipe",
        you: "(vous)",
        description:
          "Gérez qui a accès à cette organisation. ({count} membres)",
        empty: "Aucun membre trouvé.",
        makeAdmin: "Passer Admin",
        makeMember: "Passer Membre",

        roles: {
          owner: "Propriétaire",
          admin: "Administrateur",
          member: "Membre",
        },
        toasts: {
          removed: "Membre supprimé",
          removeFailed: "Échec de la suppression du membre",
          roleUpdated: "Rôle mis à jour",
          roleFailed: "Échec de la mise à jour du rôle",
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
      ownerOnly: "Seul le propriétaire peut supprimer cette organisation",
      notMember: "Pas membre de cette organisation",
      cannotChangeOwner: "Impossible de modifier le rôle du propriétaire",
      cannotRemoveOwner:
        "Impossible de supprimer le propriétaire de l'organisation",
      ownerCannotLeave:
        "Le propriétaire ne peut pas partir. Transférez la propriété ou supprimez l'organisation.",
      memberLimitReached:
        "Limite de membres atteinte ({limit}). Mettez à niveau pour en ajouter plus.",
      alreadyMember: "L'utilisateur est déjà membre",
      invitePending: "Invitation déjà en attente pour cet email",
      inviteExpired: "L'invitation a expiré",
      inviteEmailMismatch:
        "Cette invitation a été envoyée à {email}. Veuillez vous connecter avec cet email.",
      memberCapacityReached: "L'organisation a atteint sa capacité de membres",
      signInRequired: "Veuillez vous connecter ou créer un compte d'abord",
    },
  },
  Dashboard: {
    Analytics: {
      description: "Mesures de performance détaillées et informations",
    },
    Overview: {
      title: "Aperçu",
      description:
        "Aperçu des indicateurs de performance et des informations de votre entreprise.",
    },
    serverActions: {
      metrics: {
        revenue: "Revenu",
        activity: "Activité",
        avgOrder: "Panier Moyen",
        transactions: "Transactions",
        subscriptions: "Abonnements",
        sales: "Ventes",
        activeNow: "Actifs",
      },
      sales: {
        revenue: "Revenu",
        sales: "Ventes",
        subscriptions: "Abonnements",
        activeNow: "Actifs",
        activity: "Activité",
        avgOrder: "Panier Moyen",
        transactions: "Transactions",
        unknown: "Inconnu",
        status: {
          success: "Succès",
          failed: "Échoué",
          processing: "En cours",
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
      limitReached: "Limite de projets atteinte",
      createTitle: "Créer un Projet",
      createDesc: "Ajoutez un nouveau projet à votre espace de travail.",
      editTitle: "Modifier le Projet",
      editDesc: "Mettre à jour les détails du projet.",
      deleteConfirmation: "Êtes-vous sûr de vouloir supprimer ce projet ? Cette action est irréversible et toutes les données associées à ce projet seront définitivement supprimées.",
      placeholders: {
        name: "Nom du Projet",
        desc: "Description du Projet",
        search: "Rechercher des projets...",
        status: "Statut du Projet",
      },
      buttons: {
        create: "Créer un Projet",
        creating: "Création du Projet...",
      },
      toasts: {
        created: "Projet créé avec succès",
        deleted: "Projet supprimé",
        updated: "Projet mis à jour",
        titleRequired: "Le titre est requis",
        createFailed: "Échec de la création du projet",
        deleteFailed: "Échec de la suppression du projet",
        updateFailed: "Échec de la mise à jour du projet",
        projectLimitReached: "Vous avez atteint le nombre maximum de projets pour votre forfait actuel.",
      },
      empty: "Aucun projet trouvé",
      emptySearch: "Aucun projet ne correspond à votre recherche",
      created: "Créé {date}",
      updated: "Mis à jour {date}",
      time: {
        minutesAgo: "il y a {count}m",
        hoursAgo: "il y a {count}h",
        daysAgo: "il y a {count}j",
        unknown: "Inconnu",
      },
      status: {
        active: "Actif",
        in_progress: "En Cours",
        completed: "Terminé",
        archived: "Archivé",
      },
      details: {
        title: "Détails du Projet",
        description: "Gérer les détails du projet.",
        status: "Statut du Projet",
        back: "Retour aux Projets",
        meta: "Méta",
        created: "Créé",
        lastUpdated: "Dernière Mise à Jour",
      },
    },
    RecentSales: {
      title: "Produits les Plus Vendus",
      description: "Vous avez réalisé {count} ventes ce mois-ci.",
      noSalesTitle: "Pas de ventes récentes",
      noSalesDescription:
        "Vous n'avez pas encore réalisé de ventes. Les transactions apparaîtront ici une fois qu'elles auront lieu.",
      headers: {
        stock: "Stock",
        trend: "Tendance",
        price: "Prix",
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
      description:
        "Gérez vos informations personnelles, votre abonnement et vos préférences de sécurité.",
      deleteAccount: {
        title: "Supprimer le Compte",
        description:
          "Cette action est irréversible. Cela supprimera définitivement votre compte et effacera vos données de nos serveurs.",
        button: "Supprimer le Compte",
        confirmPlaceholder: 'Tapez "{email}" pour confirmer',
        dangerZoneTitle: "Zone de Danger : Suppression de Compte",
        dangerZoneDesc: "Actions de Compte Irréversibles",
      },
      profile: {
        title: "Profil",
        desc: "Informations Publiquement Disponibles",
        save: "Enregistrer les modifications",
        fullName: "Nom Complet",
        bio: "Bio",
        bioDesc: "Parlez-nous un peu de vous.",
        placeholders: {
          username: "vibecoder",
          bio: "Je code des trucs.",
        },
        avatar: {
          uploadNew: "Télécharger Avatar",
          uploading: "Téléchargement...",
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
        desc: "Informations Immuables",
        email: "Email",
        emailProvider: "Fournisseur d'email",
        emailDesc: "L'email ne peut pas être modifié manuellement.",
        signedInVia: "Connecté via",
        preferences: "Vos Préférences",
        experience: "Expérience",
        usage: "Utilisation",
        goals: "Objectifs",
      },
      toasts: {
        profileUpdated: "Profil mis à jour avec succès",
        updateFailed: "Échec de la mise à jour du profil",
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
          description:
            "Restez à jour avec les dernières fonctionnalités et améliorations.",
        },
        digest: {
          title: "Résumé hebdomadaire",
          description: "Recevez un résumé hebdomadaire de votre activité.",
        },
        toasts: {
          updateSuccess: "Préférences mises à jour avec succès",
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
        create: "Créer Clé",
        cancel: "Annuler",
        revoke: "Révoquer la Clé",
        revoking: "Révocation...",
        creating: "Création...",
        revokeConfirm: "Oui, Révoquer la Clé",
      },
      toasts: {
        copied: "Copié dans le presse-papiers",
        revoked: "Clave API révoquée",
        created: "Clé API créée !",
        deleteFailed: "Échec de la suppression de la clé",
        createFailed: "Échec de la création de la clé",
        nameRequired: "Veuillez entrer un nom pour la clé",
      },
      keyNameLabel: "Nom de la Clé",
      createdOn: "(Créé le {date})",
      revokeConfirmTitle: "Révoquer la Clé API",
      revokeConfirmDesc:
        "Êtes-vous sûr de vouloir révoquer <bold>{name}</bold> ? Cette action est irréversible.",
      usageLimit: "{count} sur {max} clés utilisées",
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
      table: {},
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
        payout: {
          methodLabel: "Méthode de paiement",
          emailLabel: "Email de paiement",
          help: "Utilisez l'email connecté à votre compte Wise, PayPal ou Payoneer.",
          methods: {
            wise: "Wise",
            paypal: "PayPal",
            payoneer: "Payoneer",
          },
        },
        toasts: {
          submitted: "Candidature soumise avec succès !",
        },
      },
      errors: {
        pending: "Candidature déjà en attente",
        alreadyApproved: "Déjà un affilié approuvé",
        notApproved: "Pas un affilié approuvé",
        minPayout: "Le paiement minimum est de {amount}",
        payoutDetailsRequired:
          "Ajoutez d'abord une méthode de paiement et un email de paiement",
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
  Security: {
    Mfa: {
      title: "Authentification à Deux Facteurs",
      active: "Actif",
      descriptionEnabled:
        "Votre compte est protégé par une authentification à deux facteurs TOTP.",
      descriptionDisabled:
        "Ajoutez une couche de sécurité supplémentaire avec une application d'authentification.",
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
      added: "Ajouté le {date}",
      defaultName: "Nouvelle Passkey",
      thisPasskey: "cette passkey",
      unnamed: "Passkey sans nom",
      lastUsed: "Dernier usage {date}",
      neverUsed: "Jamais utilisé",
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
        deleteTitle: "Supprimer Passkey",
        renameTitle: "Renommer Passkey",
      },
      removeDialog: {
        title: "Supprimer Passkey ?",
        description:
          'Supprimer "{name}" ? Vous ne pourrez plus l\'utiliser pour vous connecter.',
      },
      toasts: {
        registerOptionsFailed: "Échec de l'obtention des options de passkey",
        verificationFailed: "Échec de la vérification de la passkey",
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
        success: "Succès",
        warning: "Avertissement",
      },
      time: {
        minutesAgo: "il y a {count} minutes",
        hoursAgo: "il y a {count} h",
        daysAgo: "il y a {count} j",
      },
    },
    Password: {
      title: "Gestion du mot de passe",
      description:
        "Mettez à jour le mot de passe de votre compte pour sécuriser vos données.",
      button: "Réinitialiser le mot de passe",
    },
    Verification: {
      title: "Vérifiez votre identité",
      description:
        "Pour des raisons de sécurité, veuillez entrer votre mot de passe actuel pour continuer.",
      passwordLabel: "Mot de passe actuel",
      passwordPlaceholder: "Entrez votre mot de passe actuel",
      cancel: "Annuler",
      verify: "Vérifier",
      verifying: "Vérification...",
      successMessage: "Identité vérifiée avec succès !",
      errors: {
        incorrectPassword: "Le mot de passe que vous avez entré est incorrect!",
        tooManyAttempts: "Trop de tentatives! Veuillez réessayer plus tard.",
      },
    },
  },
  Affiliate: {
    dashboard: {
      title: "Tableau de Bord Affilié",
      description: "Gérez vos liens d'affiliation, parrainages et paiements.",
    },
  },
} as const;

export default messages;
