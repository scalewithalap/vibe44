/**
 * =============================================================================
 * FRONTEND LOCALE — Admin (fr)
 * =============================================================================
 *
 * This module contains translations for the super-admin dashboard:
 * - SuperAdmin Dashboard (SuperAdmin)
 * - User Impersonation (Impersonation)
 *
 * @module locales/frontend/admin/fr
 * =============================================================================
 */

const messages = {
  SuperAdmin: {
    dashboard: {
      title: "Tableau de Bord Admin",
      description: "Bienvenue dans la zone d'administration.",
    },
    nav: {
      menu: "Menu Admin",
      posts: "Articles de Blog",
      blogCategories: "Catégories de Blog",
      affiliates: "Affiliés",
      conversations: "Conversations IA",
      tickets: "Tickets de Support",
      analytics: "Analytiques",
      system: "État du Système",
      legal: "Documents Légaux",
      knowledgeBase: "Base de Connaissances",
      waitlist: "Liste d'attente",
      contacts: "Soumissions de Contact",
      users: "Utilisateurs",
      organizations: "Organisations",
      webhooks: "Webhooks",
    },

    /** Webhook Logs */
    webhooks: {
      status: {
        success: "Succès",
        pending: "En attente",
        processing: "En cours",
        failed: "Échoué",
      },
    },

    /** Blog category management */
    blogCategories: {
      title: "Catégories de Blog",
      description: "Organisez vos articles de blog avec des catégories.",
      create: "Nouvelle Catégorie",
      table: {
        icon: "Icône",
        name: "Nom",
        slug: "Slug",
        date: "Créé",
        actions: "Actions",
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
        nameLabel: "Nom",
        namePlaceholder: "ex. Technologie",
        slugLabel: "Slug",
        slugPlaceholder: "ex. technologie",
        iconLabel: "Icône (emoji)",
        iconPlaceholder: "ex. 🚀",
        iconPreview: "Aperçu",
        cancel: "Annuler",
        createBtn: "Créer",
        update: "Mettre à jour",
        validationError: "Le nom et le slug sont requis.",
        createSuccess: "Catégorie créée !",
        updateSuccess: "Catégorie mise à jour !",
        saveError: "Échec de l'enregistrement de la catégorie",
      },
    },

    /** AI conversation monitoring panel */
    conversations: {
      title: "Conversations IA",
      description:
        "Surveillez et gérez les conversations des utilisateurs avec l'assistant IA",
      stats: {
        total: "Total Conversations",
        fromSupport: "Depuis le support",
        active: "Actif",
        live: "En direct",
        resolved: "Résolu",
        done: "Fait",
        escalated: "Escaladé",
        actionReq: "Action Requise",
      },
      panel: {
        selectTitle: "Sélectionner une Conversation",
        selectDesc:
          "Choisissez une conversation dans la liste pour voir les détails",
        unknownUser: "Utilisateur Inconnu",
        aiConversation: "Conversation IA",
        justNow: "À l'instant",
        loadError: "Échec du chargement de la conversation",
        sendError: "Échec de l'envoi du message",
        inputPlaceholder: "Tapez votre message...",
        noSelection: "Sélectionnez une conversation pour voir",
        online: "En ligne",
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
      statusSuccess: "Statut mis à jour",
      statusError: "Échec de la mise à jour du statut",
      editor: {
        titleLabel: "Titre",
        titlePlaceholder: "ex. Comment créer un compte",
        contentLabel: "Contenu",
        categoryLabel: "Catégorie",
        activeLabel: "Actif",
        createSuccess: "Document créé avec succès",
        updateSuccess: "Document mis à jour avec succès",
        saveError: "Échec de l'enregistrement du document",
        cancel: "Annuler",
        create: "Créer",
        update: "Mettre à jour",
        save: "Enregistrer",
        createTitle: "Nouveau Document",
        editTitle: "Modifier le Document",
        createDescription:
          "Créez une nouvelle entrée pour la base de connaissances.",
        editDescription:
          "Mettre à jour le contenu et les paramètres du document.",
        write: "Écrire",
        preview: "Aperçu",
        noContent: "Aucun contenu à prévisualiser",
        aiHint:
          "L'IA utilisera ce contenu pour répondre aux questions des utilisateurs. Soyez détaillé et précis.",
      },
      empty: {
        title: "Aucun document trouvé",
        searchDescription: "Essayez d'ajuster vos termes de recherche",
        createDescription: "Commencez par ajouter un nouveau document",
        action: "Créer votre premier document",
      },
    },

    /** Contact form submissions management */
    contacts: {
      title: "Soumissions de Contact",
      description: "Gérer les demandes entrantes ({count} au total)",
      metaTitle: "Soumissions de Contact | Admin",
      metaDescription: "Gérer les messages du formulaire de contact entrant",
      table: {
        status: "Statut",
        sender: "Expéditeur",
        subject: "Sujet",
        date: "Date",
        actions: "Actions",
        copyAll: "Copier Tous les Emails",
        empty: {
          title: "Pas encore de messages",
          description:
            "Les nouvelles soumissions de formulaire de contact apparaîtront ici. Revenez plus tard !",
        },
        viewDetails: "Voir Détails",
        delete: "Supprimer",
        copySuccess: "Email copié !",
        copyAllSuccess: "{count} emails copiés",
        deleteConfirm: "Êtes-vous sûr de vouloir supprimer cette soumission ?",
        deleteSuccess: "Soumission supprimée",
        deleteError: "Échec de la suppression",
      },
      sheet: {
        replyViaEmail: "Répondre via Email",
        sender: "Expéditeur",
        message: "Message",
        adminControls: "Contrôles Admin",
        status: "Statut",
        internalNotes: "Notes Internes",
        notesPlaceholder: "Ajouter des notes privées ici...",
        cancel: "Annuler",
        save: "Enregistrer les Modifications",
        updateSuccess: "Soumission mise à jour",
        updateError: "Échec de la mise à jour",
        statuses: {
          new: "Nouveau",
          read: "Lu",
          replied: "Répondu",
          archived: "Archivé",
        },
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
          user: "Utilisateur",
          code: "Code",
          note: "Note",
          date: "Date",
          actions: "Actions",
        },
        toast: {
          approved: "Affilié approuvé avec succès",
          rejected: "Affilié rejeté",
          error: "Échec de la mise à jour de la candidature",
        },
      },
      payouts: {
        title: "Demandes de Paiement",
        description: "Traiter les demandes de paiement en attente.",
        empty: "Aucun paiement en attente trouvé.",
        table: {
          affiliate: "Affilié",
          amount: "Montant",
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
          user: "Utilisateur",
          code: "Code",
          status: "Statut",
          created: "Rejoint",
        },
      },
      modals: {
        approve: {
          title: "Approuver l'Affilié",
          description: "Définir le taux de commission pour cet affilié.",
          rateLabel: "Taux de Commission (%)",
          cancel: "Annuler",
          confirm: "Approuver",
        },
        reject: {
          title: "Rejeter la Candidature",
          description: "Êtes-vous sûr de vouloir rejeter cette candidature ?",
          reasonLabel: "Raison (Optionnel)",
          placeholder: "Pourquoi est-ce rejeté ?",
          cancel: "Annuler",
          confirm: "Rejeter",
        },
        payout: {
          title: "Traiter le Paiement",
          description:
            "Entrez les détails de la transaction pour marquer ce paiement comme terminé.",
          txLabel: "ID de Transaction (Optionnel)",
          placeholder: "ex. tx_123456789",
          cancel: "Annuler",
          confirm: "Marquer Payé",
        },
      },
      errors: {
        generic: "Quelque chose s'est mal passé. Veuillez réessayer.",
      },
      status: {
        pending: "En Attente",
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
        title: "Titre",
        slug: "Slug",
        status: "Statut",
        date: "Date",
        actions: "Actions",
        empty: "Aucun article trouvé.",
        published: "Publié",
        draft: "Brouillon",
        deleteConfirm: 'Êtes-vous sûr de vouloir supprimer "{title}" ?',
        deleteSuccess: "Article supprimé",
        deleteError: "Échec de la suppression de l'article",
      },
      editor: {
        createTitle: "Créer un Nouvel Article",
        editTitle: "Modifier l'Article",
        description: "Rédigez et publiez du contenu pour votre blog.",
        back: "Retour aux Articles",
        titleLabel: "Titre de l'Article",
        titlePlaceholder: "Entrez le titre",
        slugLabel: "Slug",
        slugPlaceholder: "slug-url-article",
        excerptLabel: "Extrait",
        excerptPlaceholder: "Bref résumé pour le SEO et les aperçus",
        coverImageLabel: "URL de l'Image de Couverture",
        coverImagePlaceholder: "https://...",
        contentPlaceholder:
          "Commencez à écrire votre contenu incroyable ici (Markdown supporté)...",
        categoryLabel: "Catégorie",
        categoryPlaceholder: "Sélectionner une catégorie",
        noCategory: "Sans Catégorie",
        published: "Publié",
        draft: "Brouillon",
        saveDraft: "Enregistrer le Brouillon",
        updatePublish: "Mettre à jour & Publier",
        publish: "Publier",
        validationError: "Veuillez remplir le titre, le slug et le contenu",
        publishSuccess: "Article publié avec succès !",
        draftSuccess: "Brouillon enregistré avec succès !",
        saveError: "Échec de l'enregistrement de l'article",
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
        cookie: "Politique de Cookies",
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
        published: "Publié",
        draft: "Brouillon",
        generate: "Générer avec Gemini",
        publish: "Publier Maintenant",
        viewApi: "Voir API JSON",
        editorLabel: "Éditeur",
        autoSave: "Les modifications sont enregistrées automatiquement.",
        previewLabel: "Aperçu",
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
      title: "État du Système",
      description: "Surveiller les dépendances critiques du système",
      refresh: "Actualiser",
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
      failedFetch: "Échec de la récupération de la santé du système",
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
        organization: "Organisation",
        owner: "Propriétaire",
        subscription: "Abonnement",
        members: "Membres",
        created: "Créé",
        actions: "Actions",
        empty: "Aucune organisation trouvée.",
        seats: "sièges",
        copyId: "Copier ID",
        viewDetails: "Voir Détails",
        delete: "Supprimer l'Organisation",
        deleteConfirmTitle: "Êtes-vous absolument sûr ?",
        deleteConfirmDesc:
          "Cette action est irréversible. Cela supprimera définitivement l'organisation et toutes les données, membres et invitations associés.",
        cancel: "Annuler",
        deleting: "Suppression...",
        deleteSuccess: "Organisation supprimée avec succès",
        deleteError: "Échec de la suppression de l'organisation",
        idCopied: "ID copié dans le presse-papiers",
        unknown: "Inconnu",
        na: "N/A",
      },
      sheet: {
        title: "Membres de l'Organisation",
        description: "Voir tous les membres appartenant à cette organisation.",
        membersList: "Membres ({count})",
        empty: "Aucun membre trouvé dans cette organisation.",
        fetchError: "Échec de la récupération des membres",
        loadError: "Échec du chargement des détails de l'organisation",
        unknownUser: "Utilisateur Inconnu",
      },
    },

    users: {
      title: "Utilisateurs",
      description: "Gérer les utilisateurs et permissions de la plateforme.",
      searchPlaceholder: "Rechercher des utilisateurs...",
      table: {
        user: "Utilisateur",
        subscription: "Abonnement",
        joined: "Rejoint",
        actions: "Actions",
        empty: "Aucun utilisateur trouvé.",
        copyId: "Copier ID Utilisateur",
        copyIdSuccess: "ID Utilisateur copié dans le presse-papiers",
        impersonate: "Imiter l'Utilisateur",
        impersonateConfirmTitle: "Imiter l'Utilisateur",
        impersonateConfirmDesc:
          "Vous êtes sur le point de vous connecter en tant que {email}. Continuer ?",
        impersonateSuccess: "Imitation commencée",
        impersonateError: "Échec de l'imitation de l'utilisateur",
        cancel: "Annuler",
        confirm: "Confirmer",
        unnamedUser: "Utilisateur sans nom",
        free: "Gratuit",
        na: "N/A",
      },
    },
  },
  Impersonation: {
    banner: "⚠️ Imitation en cours : {email}",
    stop: "Arrêter d'imiter",
    tableAction: "Imiter l'utilisateur",
    dialogTitle: "Commencer l'Imitation ?",
    dialogDesc:
      "Vous verrez le tableau de bord en tant que {email}. Cette session est enregistrée et expire dans 1 heure.",
    confirm: "Imiter",
    cancel: "Annuler",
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
    authRequired: "Authentification requise",
    adminRequired: "Accès administrateur requis",
    fetchUsersError: "Échec de la récupération des utilisateurs",
    fetchOrgsError: "Échec de la récupération des organisations",
    orgNotFound: "Organisation introuvable",
    deleteOrgError: "Échec de la suppression de l'organisation",
    fetchAppsError: "Échec de la récupération des applications",
    affiliateNotFound: "Affilié introuvable",
    approveAffiliateError: "Échec de l'approbation de l'affilié",
    rejectAffiliateError: "Échec du rejet de l'affilié",
    fetchPayoutsError: "Échec de la récupération des paiements",
    processPayoutError: "Échec du traitement du paiement",
    fetchHealthError: "Échec de la récupération de l'état du système",
    qstashNotConfigured: "QStash non configuré",
    qstashError: "Erreur QStash : {status}",
    resetUsageError:
      "Échec du déclenchement de la réinitialisation de l'utilisation",
    fetchApiStatsError:
      "Échec de la récupération des statistiques d'utilisation de l'API",
    fetchConversationsError: "Échec de la récupération des conversations",
    conversationNotFound: "Conversation introuvable",
    fetchConversationError: "Échec de la récupération de la conversation",
    invalidStatus: "Statut invalide. Doit être : active, resolved ou escalated",
    updateConversationError: "Échec de la mise à jour de la conversation",
    messageContentRequired: "Le contenu du message est requis",
    sendReplyError: "Échec de l'envoi de la réponse",
    fetchTicketsError: "Échec de la récupération des tickets de support",
    ticketNotFound: "Ticket introuvable",
    fetchTicketError: "Échec de la récupération du ticket",
    fetchPostsError: "Échec de la récupération des articles",
    invalidRequest: "Requête invalide",
    createPostError: "Échec de la création de l'article",
    postNotFound: "Article introuvable",
    fetchPostError: "Échec de la récupération de l'article",
    updatePostError: "Échec de la mise à jour de l'article",
    deletePostError: "Échec de la suppression de l'article",
    fetchCategoriesError: "Échec de la récupération des catégories",
    createCategoryError: "Échec de la création de la catégorie",
    categoryNotFound: "Catégorie introuvable",
    updateCategoryError: "Échec de la mise à jour de la catégorie",
    deleteCategoryError: "Échec de la suppression de la catégorie",
    unauthorized: "Non autorisé",
    fetchDocumentsError: "Échec de la récupération des documents",
    internalServerError: "Erreur interne du serveur",
    createDocumentError: "Échec de la création du document",
    documentIdRequired: "ID du document requis",
    invalidDocumentId: "ID du document invalide",
    deleteDocumentError: "Échec de la suppression du document",
    updateDocumentError: "Échec de la mise à jour du document",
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
  },
} as const;

export default messages;
