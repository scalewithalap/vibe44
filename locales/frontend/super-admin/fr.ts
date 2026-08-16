/**
 * =============================================================================
 * FRONTEND LOCALE — Super Admin (fr)
 * =============================================================================
 *
 * This module contains translations for the super-admin dashboard:
 * - SuperAdmin Dashboard (SuperAdmin)
 * - User Impersonation (Impersonation)
 *
 * @module locales/frontend/super-admin/fr
 * =============================================================================
 */

const messages = {
  SuperAdmin: {
    dashboard: {
      title: "Tableau de Bord Super Admin",
      description:
        "Aperçu global du système et métriques de la base de données en temps réel en un coup d'œil.",
      metrics: {
        totalUsers: "Utilisateurs Totaux",
        organizations: "Organisations",
        lifetimeRevenue: "Revenus Cumulés",
        openTickets: "Tickets de Support Ouverts",
      },
      placeholder: {
        title:
          "Des composants analytiques plus détaillés peuvent être ajoutés ici.",
        description:
          "Consultez les dossiers `actions/super-admin` et `components/super-admin` pour les graphiques disponibles.",
      },
    },
    nav: {
      menu: "Menu Admin",
      posts: "Articles de Blog",
      dashboard: "Tableau de bord",
      blogCategories: "Catégories de Blog",
      conversations: "Conversations IA",
      tickets: "Tickets de Support",
      legal: "Documents Légaux",
      knowledgeBase: "Base de Connaissances",
      waitlist: "Liste d'attente",
      contacts: "Soumissions de Contact",
      newsletter: "Bulletin",
      users: "Utilisateurs",
      apiAnalytics: "Analyses API",
      organizations: "Organisations",
      transactions: "Transactions",
      webhooks: "Webhooks",
      security: "Sécurité",
      system: "Santé du Système",
    },

    /** Notifications Admin */
    notifications: {
      newSupportRequest: "Nouvelle Demande de Support",
      newMessage: 'Nouveau message de {name} : "{preview}..."',
      view: "Voir",
      dismiss: "Ignorer",
    },

    /** Webhook Logs */
    webhooks: {
      title: "Journaux Webhooks",
      description:
        "Surveiller, déboguer et relancer les événements webhook du système.",
      loadError: "Échec du chargement des journaux webhook",
      retryInitiated: "Nouvelle tentative lancée",
      retryError: "Échec de la nouvelle tentative du webhook",
      stats: {
        total: "Total Webhooks",
      },
      filters: {
        provider: "Fournisseur",
        allProviders: "Tous les fournisseurs",
        allStatuses: "Tous les statuts",
        statusOptions: {},
      },
      table: {
        recent: "Journaux Récents",
        provider: "Fournisseur",
        eventType: "Type d'événement",
        attempts: "Tentatives",
        duration: "Durée",
        empty: "Aucun journal de webhook trouvé",
        errorMessage: "Message d'erreur",
        eventId: "ID de l'événement",
        lastAttempt: "Dernière tentative",
        created: "Créé",
      },
      providers: {
        stripe: "Stripe",
        polar: "Polar",
        lemonsqueezy: "Lemon Squeezy",
        creem: "Creem",
        dodo: "Dodo",
      },
      status: {
        success: "Succès",
        failed: "Échoué",
        pending: "En attente",
        processing: "En cours",
      },
      errorMessage: "Message d'Erreur",
      eventId: "ID de l'Événement",
      lastAttempt: "Dernière Tentative",
    },

    /** Transactions */
    transactions: {
      title: "Transactions",
      description: "Surveillez et gérez les transactions, les abonnements et les achats à l'échelle du système.",
      stats: {
        totalAmount: "Revenus Totaux",
        totalCount: "Transactions Totales",
        subscriptionsCount: "Abonnements",
        purchasesCount: "Achats",
      },
      filters: {
        type: "Type de Transaction",
        allTypes: "Tous les Types",
        status: "Statut",
        allStatuses: "Tous les Statuts",
        searchPlaceholder: "Rechercher par nom de client ou e-mail...",
      },
      types: {
        subscription: "Abonnement",
        purchase: "Achat",
      },
      status: {
        paid: "Payé",
        failed: "Échoué",
        refunded: "Remboursé",
        open: "Ouvert",
        canceled: "Annulé",
        incomplete: "Incomplet",
      },
      table: {
        empty: "Aucune transaction trouvée.",
        customer: "Client",
        amount: "Montant",
        status: "Statut",
        date: "Date",
        type: "Type",
        unknownCustomer: "Client Inconnu",
      },
    },

    /** Blog category management */
    blogCategories: {
      title: "Catégories de Blog",
      description: "Organisez vos articles de blog avec des catégories.",
      create: "Nouvelle Catégorie",
      table: {
        icon: "Icône",
        date: "Créé",
        empty: "Pas encore de catégories. Créez votre première.",
        edit: "Modifier la catégorie",
        delete: "Supprimer la catégorie",
        deleteConfirm: 'Êtes-vous sûr de vouloir supprimer "{name}" ?',
        deleteSuccess: "Catégorie supprimée",
        deleteError: "Échec de la suppression de la catégorie",
      },
      dialog: {
        createTitle: "Créer une Catégorie",
        editTitle: "Modifier la Catégorie",
        createDescription:
          "Ajoutez une nouvelle catégorie pour organiser vos articles.",
        editDescription: "Mettre à jour les détails de la catégorie.",
        namePlaceholder: "ex. Technologie",
        slugPlaceholder: "ex. technologie",
        iconLabel: "Icône (emoji)",
        iconPlaceholder: "ex. 🚀",

        validationError: "Le nom et le slug sont requis.",
        createSuccess: "Catégorie créée !",
        updateSuccess: "Catégorie mise à jour !",
        saveError: "Échec de l'enregistrement de la catégorie",
        createBtn: "Créer la Catégorie",
      },
    },

    /** AI conversation monitoring panel */
    conversations: {
      title: "Conversations IA",
      description:
        "Surveillez et gérez les conversations des utilisateurs avec l'assistant IA",
      emptyInbox: "Votre boîte de réception est vide",
      inboxTitle: "Boîte de Réception",
      noSelection: "Sélectionnez une conversation pour la voir.",
      openStatus: "Ouvert",
      stats: {
        total: "Total Conversations",
        fromSupport: "Depuis le support",
        live: "En direct",
        escalated: "Escaladé",
        actionReq: "Action Requise",
      },
      panel: {
        selectTitle: "Sélectionner une Conversation",
        selectDesc:
          "Choisissez une conversation dans la liste pour voir les détails",
        aiConversation: "Conversation IA",
        noSelection: "Sélectionnez une conversation pour la voir.",
        invalidId: "ID de conversation invalide",
        justNow: "À l'instant",
      },
    },

    /** RAG knowledge base management */
    knowledgeBase: {
      title: "Base de Connaissances",
      description:
        "Gérez les connaissances IA. Les documents téléchargés ici sont automatiquement intégrés et utilisés pour les réponses RAG.",
      metaTitle: "Base de Connaissances | Admin",
      metaDescription: "Gérez les documents RAG pour l'agent de support IA.",
      searchPlaceholder: "Rechercher des documents...",
      deleteSuccess: "Document supprimé",
      deleteError: "Échec de la suppression du document",
      deleteConfirmAlert: "Êtes-vous sûr de vouloir supprimer ce document ?",
      statusSuccess: "Statut mis à jour",
      statusError: "Échec de la mise à jour du statut",
      editor: {
        titleLabel: "Titre",
        create: "Créer",
        saving: "Enregistrement...",
        titlePlaceholder: "ex. Comment créer un compte",
        contentLabel: "Contenu",
        createSuccess: "Document créé avec succès",
        updateSuccess: "Document mis à jour avec succès",
        saveError: "Échec de l'enregistrement du document",

        createTitle: "Nouveau Document",
        editTitle: "Modifier le Document",
        createDescription:
          "Créez une nouvelle entrée pour la base de connaissances.",
        editDescription:
          "Mettre à jour le contenu et les paramètres du document.",
        write: "Écrire",
        selectPlaceholder: "Sélectionner un",
        contentPlaceholder: "Supporte **markdown**, listes, titres, etc.",
        visible: "Visible",
        hidden: "Caché",
        noContent: "Aucun contenu à prévisualiser",
        aiHint:
          "L'IA utilisera ce contenu pour répondre aux questions des utilisateurs. Soyez détaillé et précis.",
      },
      categories: {
        billing: "Facturation et Prix",
        general: "Support Général",
        faq: "FAQ",
        product: "Produit",
        technical: "Technique",
      },
      empty: {
        title: "Aucun document trouvé",
        searchDescription: "Essayez d'ajuster vos termes de recherche",
        createDescription: "Commencez par ajouter un nouveau document",
        action: "Créer votre premier document",
      },
      card: {
        activate: "Activer",
        deactivate: "Désactiver",
        inactiveBadge: "INACTIF",
        chars: "{count} cars",
        updatedPrefix: "Mis à jour {time}",
        justNow: "À l'instant",
      },
      filter: {
        title: "Catégories",
        allDocuments: "Tous les Documents",
      },
    },

    /** Gestion des abonnés à la newsletter */
    newsletter: {
      title: "Abonnés à la Newsletter",
      description: "Gérer les inscriptions à la newsletter ({count} au total)",
      table: {
        source: "Source",
        copyAll: "Copier Tous les Emails",
        empty: {
          title: "Aucun abonné pour le moment",
          description:
            "Les inscriptions à la newsletter apparaîtront ici lorsque les utilisateurs s'abonneront.",
        },
        deleteConfirm: "Supprimer cet abonné ?",
        deleteSuccess: "Abonné supprimé",
        deleteError: "Échec de la suppression de l'abonné",
        copySuccess: "Email copié",
        copiedEmails: "{count} emails copiés",
        emailCopied: "Email copié",
        searchPlaceholder: "Rechercher des abonnés à la newsletter...",
        email: "Adresse e-mail",
        date: "Date d'inscription",
      },
    },

    /** Contact form submissions management */
    contacts: {
      title: "Soumissions de Contact",
      description: "Gérer les demandes entrantes ({count} au total)",
      metaTitle: "Soumissions de Contact | Admin",
      metaDescription: "Gérer les messages du formulaire de contact entrant",
      table: {
        searchPlaceholder: "Rechercher des demandes de contact...",
        sender: "Expéditeur",
        copyAll: "Copier Tous les Emails",
        empty: {
          title: "Pas encore de messages",
          description:
            "Les nouvelles soumissions de formulaire de contact apparaîtront ici. Revenez plus tard !",
        },
        viewDetails: "Voir Détails",
        copySuccess: "Email copié !",
        copyAllSuccess: "{count} emails copiés",
        deleteConfirm: "Êtes-vous sûr de vouloir supprimer cette soumission ?",
        deleteSuccess: "Soumission supprimée",
        deleteError: "Échec de la suppression",
        copiedEmails: "Copiés récemment",
        emailCopied: "Email copié",
        exportCSV: "Exporter en CSV",
        exportSuccess: "Exportation CSV lancée",
        deleteConfirmTitle: "Supprimer la Soumission",
        deleteConfirmDescription:
          "Êtes-vous sûr de vouloir supprimer définitivement cette soumission de contact ? Cette action est irréversible.",
        date: "Date",
        name: "Nom",
        email: "Email",
        phone: "Téléphone",
      },
      sheet: {
        details: "Détails de la Soumission",
        sender: "Expéditeur",
        updateError: "Échec de la mise à jour",
        statuses: {
          new: "Nouveau",
          read: "Lu",
          replied: "Répondu",
          archived: "Archivé",
        },
        copyContentSuccess: "Message copié dans le presse-papiers !",
        replyToSender: "Répondre à l'Expéditeur",
        browserOs: "Navigateur / OS",
      },
      detail: {
        opened: "Ouvert le {date}",
        updateStatus: "Mettre à jour le statut",
      },
    },

    /** Affiliate management (applications, payouts, list) */
    affiliates: {
      title: "Gestion des Affiliés",
      description: "Gérer les candidatures d'affiliés et les paiements",
      stats: {
        total: "Total Affiliés",
        pendingApps: "Candidatures En Attente",
        pendingPayouts: "Paiements En Attente",
      },
      tabs: {
        applications: "Candidatures",
        payouts: "Paiements",
        all: "Tous les Affiliés",
      },
      applications: {
        title: "Candidatures d'Affiliation",
        description:
          "Examiner et approuver les nouvelles demandes d'affiliation.",
        empty: "Aucune candidature en attente trouvée.",
        table: {
          code: "Code",
          payout: "Paiement",
          note: "Note",
        },
        toast: {
          approved: "Affilié approuvé avec succès",
          rejected: "Affilié rejeté",
          error: "Échec de la mise à jour de la candidature",
          invalidRate: "Taux de commission invalide",
        },
      },
      payouts: {
        title: "Demandes de Paiement",
        description: "Traiter les demandes de paiement en attente.",
        empty: "Aucun paiement en attente trouvé.",
        table: {
          affiliate: "Affilié",
          method: "Méthode",
          details: "Détails",
          date: "Demandé",
          action: "Action",
          process: "Traiter",
        },
        toast: {
          processed: "Paiement traité avec succès",
          error: "Échec du traitement du paiement",
        },
      },
      all: {
        title: "Tous les Affiliés",
        description: "Voir tous les affiliés inscrits et leur statut.",
        table: {
          code: "Code",
          created: "Rejoint",
        },
      },
      modals: {
        approve: {
          title: "Approuver l'Affilié",
          description: "Définir le taux de commission pour cet affilié.",
          rateLabel: "Taux de Commission (%)",
          confirm: "Approuver",
        },
        reject: {
          title: "Rejeter la Candidature",
          description: "Êtes-vous sûr de vouloir rejeter cette candidature ?",
          reasonLabel: "Raison (Optionnel)",
          placeholder: "Pourquoi est-ce rejeté ?",
          confirm: "Rejeter",
        },
        payout: {
          title: "Traiter le Paiement",
          description:
            "Entrez les détails de la transaction pour marquer ce paiement comme terminé.",
          txLabel: "ID de Transaction (Optionnel)",
          placeholder: "ex. tx_123456789",
          confirm: "Marquer Payé",
        },
      },
      errors: {},
      status: {
        approved: "Approuvé",
        rejected: "Rejeté",
      },
    },

    /** Blog post management (CRUD, editor) */
    posts: {
      title: "Articles de Blog",
      description: "Gérez le contenu de votre blog.",
      create: "Créer un Article",
      table: {
        empty: "Aucun article trouvé.",
        deleteConfirm: 'Êtes-vous sûr de vouloir supprimer "{title}" ?',
        deleteSuccess: "Article supprimé",
        deleteError: "Échec de la suppression de l'article",
        delete: "Supprimer",
        edit: "Modifier",
        view: "Voir",
      },
      editor: {
        createTitle: "Créer un Nouvel Article",
        editTitle: "Modifier l'Article",
        description: "Rédigez et publiez du contenu pour votre blog.",
        back: "Retour aux Articles",
        titleLabel: "Titre de l'Article",
        titlePlaceholder: "Entrez le titre",
        categoryLabel: "Catégorie",
        slugLabel: "Slug",
        draft: "Brouillon",
        published: "Publié",
        slugPlaceholder: "slug-url-article",
        excerptLabel: "Extrait",
        excerptPlaceholder: "Bref résumé pour le SEO et les aperçus",
        coverImageLabel: "URL de l'image de couverture",
        coverImagePlaceholder: "https://...",
        coverImageUploadLabel:
          "Glissez-déposez ou cliquez pour uploader la couverture",
        coverImageRemove: "Supprimer la couverture",
        coverImageTitle: "Image de couverture",
        coverImagePreview: "Aperçu de la couverture",
        publishSettings: "Paramètres de publication",
        orUrl: "ou URL",
        contentPlaceholder:
          "Commencez à écrire votre contenu incroyable ici (Markdown supporté)...",
        categoryPlaceholder: "Sélectionner une catégorie",
        noCategory: "Sans Catégorie",
        saveDraft: "Enregistrer comme Brouillon",
        updatePublish: "Mettre à jour & Publier",
        publish: "Publier",
        validationError: "Veuillez remplir le titre, le slug et le contenu",
        publishSuccess: "Article publié avec succès !",
        draftSuccess: "Brouillon enregistré avec succès !",
        saveError: "Échec de l'enregistrement de l'article",
        uploadProgress: "Téléchargement... {progress}%",
        uploadError: "Échec du téléchargement de l'image",
        uploadSuccess: "Image de couverture téléchargée",
        toolbar: {
          bold: "Gras",
          italic: "Italique",
          strikethrough: "Barré",
          quote: "Citation",
          heading: "Titre",
          unorderedList: "Liste à puces",
          orderedList: "Liste ordonnée",
          link: "Lien",
          image: "Image",
          codeBlock: "Bloc de code",
          table: "Tableau",
        },
      },
    },

    /** AI-powered legal document generator */
    legal: {
      title: "Générateur Légal",
      description:
        "Générez et gérez des documents légaux à l'aide de l'IA Gemini.",
      tabs: {
        privacy: "Politique de Confidentialité",
        terms: "Conditions d'Utilisation",
        refund: "Politique de Remboursement",
      },
      toasts: {
        saveSuccess: "Document enregistré avec succès",
        saveError: "Échec de l'enregistrement du document",
        generateSuccess: "Document Généré",
        generateDesc: "Nouvelle version de {doc} créée avec l'IA.",
        generateError: "Échec de la Génération",
        generateErrorDesc:
          "Échec de la génération du document. Veuillez réessayer.",
        publishSuccess: "Document Publié",
        publishDesc: "{title} est maintenant en ligne.",
        publishError: "Échec de la Publication",
        publishErrorDesc: "Échec de la publication du document.",
      },
      editor: {
        lastUpdated: "Version {version} • Dernière mise à jour {date}",
        noDoc: "Aucun document généré pour le moment",
        generate: "Générer avec Gemini",
        publish: "Publier Maintenant",
        viewApi: "Voir API JSON",
        editorLabel: "Éditeur",
        autoSave: "Les modifications sont enregistrées automatiquement.",
        empty:
          "Aucun document généré pour le moment. Cliquez sur le bouton générer pour en créer un avec l'IA.",
      },
    },

    /** API analytics dashboard */
    analytics: {
      title: "Tableau de Bord Analytique",
      description:
        "Utilisation de l'API et métriques de performance en temps réel.",
      live: "En Direct",
      charts: {
        requests: "Total Requêtes",
        count: "Nombre",
        requestsOverTime: "Requêtes au Fil du Temps",
        topEndpoints: "Top Endpoints",
        noData: "Pas de données disponibles pour cette période",
      },
      stats: {
        totalRequests: "Total Requêtes",
        allTime: "Tout le temps",
        successRate: "Taux de Succès",
        healthy: "Sain",
        needsAttention: "Nécessite Attention",
        issues: "Problèmes Détectés",
        avgResponseTime: "Temps de Réponse Moyen",
        fast: "Rapide",
        slow: "Lent",
        good: "Bon",
        degraded: "Dégradé",
        errors: "Nombre d'Erreurs",
        failedRequests: "Requêtes échouées",
      },
      table: {
        topUsers: "Top Utilisateurs",
        rank: "Rang",
        userId: "ID Utilisateur",
        requests: "Requêtes",
        noData: "Aucun utilisateur trouvé",
        loadError: "Échec du chargement des données analytiques",
      },
    },

    /** System health monitoring */
    system: {
      title: "Santé du Système",
      description: "Surveiller les dépendances critiques du système",
      overallHealth: "Santé Globale",
      lastChecked: "Dernière vérification",
      uptime: "Disponibilité",
      error: "Erreur :",
      dependencies: {
        database: "Base de Données",
        redis: "Cache Redis",
        paymentProvider: "Fournisseur de Paiement",
        backgroundJobs: "Tâches en Arrière-plan",
      },
      maintenance: {
        title: "Actions de Maintenance",
        resetUsage: "Réinitialiser Utilisation Crédit",
        resetUsageDesc:
          "Déclencher manuellement la réinitialisation des crédits pour tous les utilisateurs.",
        triggerReset: "Déclencher Réinitialisation",
      },
      systemInfo: {
        title: "Information Système",
        version: "Version",
        environment: "Environnement",
      },
      failedFetch: "Échec de la récupération de l'état du système",
      statusMessages: {
        databaseUnreachable: "Base de données inaccessible",
        redisNotConfigured:
          "Redis non configuré (limitation de débit désactivée)",
        redisStatus: "Redis a renvoyé {status}",
        redisUnreachable: "Redis inaccessible",
        missingEnvVars: "Variables d'environnement manquantes : {vars}",
        providerActive: "Fournisseur : {provider}",
        qstashNotConfigured: "QStash non configuré (tâches cron désactivées)",
        qstashKeysMissing: "Clés de signature QStash non configurées",
      },
    },

    /** Support ticket management (admin view) */
    tickets: {
      title: "Tickets de Support",
      description:
        "Gérer et répondre aux demandes de support des utilisateurs.",
    },

    organizations: {
      title: "Organisations",
      description: "Gérer toutes les organisations sur la plateforme.",
      descriptionWithCount:
        "Gérer les organisations et équipes de la plateforme ({count} au total)",
      searchPlaceholder: "Rechercher des organisations...",
      table: {
        created: "Créé",
        empty: "Aucune organisation trouvée.",
        seats: "sièges",
        copyId: "Copier ID",
        viewDetails: "Voir Détails",
        deleteConfirmTitle: "Êtes-vous absolument sûr ?",
        deleteConfirmDesc:
          "Cette action est irréversible. Cela supprimera définitivement l'organisation et toutes les données, membres et invitations associés.",
        deleteSuccess: "Organisation supprimée avec succès",
        idCopied: "ID copié dans le presse-papiers",
        deleteError: "Échec de la suppression de l'organisation",
        members: "Membres",
        organization: "Organisation",
        subscription: "Abonnement",
        unknown: "Inconnu",
      },
      sheet: {
        title: "Membres de l'Organisation",
        description: "Voir tous les membres appartenant à cette organisation.",
        membersList: "Membres ({count})",
        empty: "Aucun membre trouvé dans cette organisation.",
        fetchError: "Échec de la récupération des membres",
      },
    },

    users: {
      title: "Utilisateurs",
      description: "Gérer les utilisateurs et permissions de la plateforme.",
      searchPlaceholder: "Rechercher des utilisateurs...",
      table: {
        joined: "Rejoint",
        subscription: "Abonnement",
        role: "Rôle",
        empty: "Aucun utilisateur trouvé.",
        copyId: "Copier ID Utilisateur",
        copyIdSuccess: "ID Utilisateur copié dans le presse-papiers",
        impersonate: "Imiter l'Utilisateur",
        impersonateConfirmTitle: "Imiter l'Utilisateur",
        impersonateConfirmDesc:
          "Vous êtes sur le point de vous connecter en tant que {email}. Continuer ?",
        impersonateSuccess: "Imitation commencée",
        impersonateError: "Échec de l'imitation de l'utilisateur",
        unnamedUser: "Utilisateur sans nom",
        thisUser: "cet utilisateur",
        roleMember: "Membre",
        roleAdmin: "Admin d'Organisation",
        roleOwner: "Propriétaire d'Organisation",
        roleSuperAdmin: "Super Admin",
        roleSolo: "Utilisateur Individuel",
        deleteUser: "Supprimer l'Utilisateur",
        deleteSuccess: "Utilisateur supprimé avec succès",
        deleteError: "Échec de la suppression de l'utilisateur",
        deleteConfirmTitle: "Supprimer l'Utilisateur",
        deleteConfirmDesc:
          "Êtes-vous sûr de vouloir supprimer définitivement {email} ? Cette action est irréversible.",
      },
    },
    waitlist: {
      title: "Liste d'attente",
      description: "Gérer les inscriptions à la liste d'attente.",
      descriptionWithCount:
        "Gérer les inscriptions à la liste d'attente ({count} au total).",
      fetchError:
        "Échec de la récupération des utilisateurs de la liste d'attente.",
      table: {
        copy: "Copier",
        copyAll: "Tout Copier",
        copyAllSuccess: "Tous les emails copiés",
        copySuccess: "Email copié",
        email: "Email",
        empty: "La liste d'attente est vide",
        fetchError:
          "Échec de la récupération des utilisateurs de la liste d'attente",
        remove: "Supprimer",
        removedSuccess: "Supprimé avec succès",
        removeError: "Échec de la suppression",
        signedUp: "Inscrit",
        source: "Source",
        statusApproved: "Approuvé",
        statusRejected: "Rejeté",
        statusPending: "En attente",
        approve: "Approuver",
        reject: "Rejeter",
        approveSuccess: "Entrée approuvée !",
        rejectSuccess: "Entrée rejetée",
        genericError: "Une erreur est survenue",
        filterAll: "Tous",
        filterPending: "En attente",
        filterApproved: "Approuvés",
        filterRejected: "Rejetés",
        name: "Nom",
        status: "Statut",
        copyAllEmail: "Copier E-mails",
      },
    },

    Impersonation: {
      banner: "Imitation en cours : {email}",
      stop: "Arrêter d'imiter",
      errorSelf: "Vous ne pouvez pas vous imiter vous-même.",
      errorAdmin: "Vous ne pouvez pas imiter un autre super-administrateur.",
      stopSuccess: "Imitation arrêtée",
      stopError: "Échec de l'arrêt de l'imitation",
      alreadyImpersonating:
        "Vous imitez déjà un utilisateur. Arrêtez d'abord la session en cours.",
      targetUserNotFound: "Utilisateur cible introuvable",
      startError: "Échec du démarrage de l'imitation",
      noActiveSession: "Aucune session d'imitation active",
      userNoLongerExists: "L'utilisateur imité n'existe plus",
      fetchProfileError: "Échec de la récupération du profil utilisateur imité",
      fetchAuthUserError:
        "Échec de la récupération des données d'authentification de l'utilisateur imité",
      superAdminRequired: "Accès super-administrateur requis",
    },
    serverActions: {
      adminRequired: "Accès super-administrateur requis",
      deleteOrgError: "Échec de la suppression de l'organisation",
      invalidRequest: "Requête invalide",
      invalidInput: "Entrée invalide fournie",
      fetchConversationsError: "Échec de la récupération des conversations",
      conversationNotFound: "Conversation introuvable",
      fetchUsersError: "Échec de la récupération des utilisateurs",
      cannotDeleteSelf: "Vous ne pouvez pas supprimer votre propre compte",
      deleteUserError: "Échec de la suppression de l'utilisateur",
      fetchOrgsError: "Échec de la récupération des organisations",
      orgNotFound: "Organisation introuvable",
      fetchAppsError: "Échec de la récupération des applications",
      affiliateNotFound: "Affilié introuvable",
      approveAffiliateError: "Échec de l'approbation de l'affilié",
      rejectAffiliateError: "Échec du rejet de l'affilié",
      fetchPayoutsError: "Échec de la récupération des paiements",
      payoutNotProcessable:
        "Le paiement n'est plus en attente ou ne peut pas être traité",
      processPayoutError: "Échec du traitement du paiement",
      fetchHealthError: "Échec de la récupération de l'état du système",
      qstashNotConfigured: "QStash non configuré",
      qstashError: "Erreur QStash : {status}",
      resetUsageError:
        "Échec du déclenchement de la réinitialisation de l'utilisation",
      fetchApiStatsError:
        "Échec de la récupération des statistiques d'utilisation de l'API",
      fetchConversationError: "Échec de la récupération de la conversation",
      updateConversationError: "Échec de la mise à jour de la conversation",
      invalidStatus:
        "Statut invalide. Doit être : active, resolved ou escalated",
      messageContentRequired: "Le contenu du message est requis",
      sendReplyError: "Échec de l'envoi de la réponse",
      fetchTicketsError: "Échec de la récupération des tickets de support",
      fetchPostsError: "Échec de la récupération des articles",
      createPostError: "Échec de la création de l'article",
      fetchPostError: "Échec de la récupération de l'article",
      updatePostError: "Échec de la mise à jour de l'article",
      deletePostError: "Échec de la suppression de l'article",
      fetchCategoriesError: "Échec de la récupération des catégories",
      createCategoryError: "Échec de la création de la catégorie",
      categoryNotFound: "Catégorie introuvable",
      internalServerError: "Erreur interne du serveur",
      documentIdRequired: "ID du document requis",
      invalidDocumentId: "ID du document invalide",
      fetchLegalDocsError: "Échec de la récupération des documents légaux",
      invalidDocType: "Type de document invalide",
      generateDocError: "Échec de la génération du document",
      fetchWebhookLogsError: "Échec de la récupération des journaux du webhook",
      fetchWebhookStatsError:
        "Échec de la récupération des statistiques du webhook",
      webhookNotFound: "Journal du webhook introuvable",
      retryFailedOnly: "Seuls les webhooks échoués peuvent être réessayés",
      unknownProvider: "Fournisseur inconnu : {provider}",
      retryError: "Nouvelle tentative échouée",
      retryWebhookError: "Échec de la nouvelle tentative du webhook",
      fetchSecurityOverviewError:
        "Échec de la récupération de l'aperçu de sécurité",
      fetchSecurityEventsError:
        "Échec de la récupération des événements de sécurité",
    },
    security: {
      title: "Aperçu de la Sécurité",
      description:
        "Surveillez les événements d'authentification, les limites de débit et les incidents de sécurité.",
      stats: {
        failedLogins: "Connexions Échouées",
        bruteForce: "Force Brute / Bannissements",
        rateLimitViolations: "Violations de Limite de Débit",
        mfaChanges: "Changements MFA",
        webhookFailures: "Échecs de Webhook",
        noChange: "Aucun changement",
        vsPrevious: "vs période précédente",
      },
      events: {
        title: "Événements de Sécurité Récents",
        total: "total",
        time: "Heure",
        event: "Événement",
        severity: "Sévérité",
        email: "E-mail",
        ip: "Adresse IP",
        noEvents: "Aucun événement de sécurité pour cette période.",
        loadMore: "Charger Plus",
      },
      timeRange: {
        "24h": "Dernières 24 Heures",
        "7d": "Les 7 Derniers Jours",
        "30d": "Les 30 Derniers Jours",
      },
    },
  },
} as const;

export default messages;
