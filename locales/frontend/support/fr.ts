/**
 * =============================================================================
 * FRONTEND LOCALE — Support Chat (fr)
 * =============================================================================
 *
 * Módulo de traducciones al francés para el widget de soporte.
 *
 * @module locales/frontend/support/fr
 * =============================================================================
 */

const messages = {
  Support: {
    hero: {
      title: "Comment pouvons-nous vous aider ?",
      subtitle:
        "Documentation détaillée, support communautaire et assistance IA/Humaine.",
      searchPlaceholder: "Rechercher de l'aide...",
    },
    commonQueries: {
      title: "Questions Fréquentes",
      billing: "Facturation & Abonnements",
      account: "Paramètres du Compte",
      api: "Utilisation de l'API",
      integrations: "Intégrations",
    },
    contact: {
      title: "Encore besoin d'aide ?",
      subtitle: "Notre équipe de support est juste à un message.",
      email: "Support Email",
      chat: "Démarrer le Chat",
    },
    chat: {
      title: "Agent de Support IA",
      subtitle: "Demandez-moi n'importe quoi sur AgentNative",
      placeholder: "Tapez votre message...",
      thinking: "L'agent réfléchit...",
      poweredBy: "Propulsé par AgentNative AI",
      welcomeUser: "Bonjour {name} ! Comment puis-je vous aider aujourd'hui ?",
      welcomeUserGeneric: "Bonjour ! Comment puis-je vous aider aujourd'hui ?",
      welcomeGuest:
        "Bonjour ! Je suis le bot de support AgentNative. Comment puis-je vous assister ?",
      suggested: {
        pricing: "Comment fonctionne la tarification ?",
        features: "Quelles fonctionnalités sont incluses ?",
        deploy: "Comment déployer mon application ?",
      },
      agentName: "Bot de Support",
      agentRole: "Assistant IA",
      humanRole: "Support Humain",
      statusInfo: {
        escalated: "L'équipe répondra bientôt",
        guest: "Mode invité",
        online: "En ligne maintenant",
      },
      banners: {
        guest: "💬 Connectez-vous pour sauvegarder votre historique",
        escalated: "🎫 Escaladé au support humain",
      },
      connecting: "Connexion à l'IA...",
      tryAgain: "Réessayer",
      newConversation: "Nouvelle Conversation",
      history: "Historique du Chat",
      clearHistory: "Effacer l'Historique",
      feedback: {
        title: "Cela a-t-il été utile ?",
        up: "Oui",
        down: "Non",
        thanks: "Merci pour vos commentaires !",
      },
      error: {
        generic: "Quelque chose s'est mal passé. Veuillez réessayer.",
        limit:
          "Vous avez atteint la limite de messages. Veuillez passer au niveau supérieur pour un support illimité.",
        loadFailed: "Échec du chargement de la conversation",
        connectFailed: "Échec de la connexion au chat",
        recordingNotSupported:
          "L'enregistrement vocal n'est pas pris en charge dans ce navigateur",
        micAccessDenied: "Accès au microphone refusé",
        noMicFound: "Aucun microphone trouvé",
        httpsRequired: "Les fonctionnalités vocales nécessitent HTTPS",
        startRecordingFailed: "Échec du démarrage de l'enregistrement",
        transcriptionFailed: "Échec de la transcription",
        sendFailed: "Échec de l'envoi du message",
        generateVoiceFailed: "Échec de la génération vocale",
      },
      input: {
        send: "Envoyer le Message",
        attach: "Joindre un Fichier",
      },
      status: {
        online: "En ligne",
        typing: "Écrit...",
        offline: "Hors ligne",
      },
      date: {
        justNow: "À l'instant",
        hoursAgo: "Il y a {hours}h",
        yesterday: "Hier",
        daysAgo: "Il y a {days}j",
      },
      guest: {
        preview: "Conversation invité",
      },
    },
    faq: {
      title: "Questions Fréquentes",
      viewAll: "Voir Toutes les FAQ",
    },
    tickets: {
      title: "Vos Tickets",
      description: "Gérez et suivez vos demandes de support.",
      create: "Créer un Ticket",
      id: "ID",
      subject: "Sujet",
      status: "Statut",
      priority: "Priorité",
      lastUpdated: "Dernière Mise à Jour",
      empty: "Aucun ticket de support trouvé.",
      createTitle: "Créer un Ticket de Support",
      createDesc: "Décrivez votre problème et nous vous répondrons.",
      subjectLabel: "Sujet",
      subjectPlaceholder: "Bref résumé du problème",
      messageLabel: "Message",
      messagePlaceholder: "Veuillez fournir des détails sur votre problème...",
      categoryLabel: "Catégorie",
      submit: "Soumettre le Ticket",
      cancel: "Annuler",
      success: "Ticket créé avec succès",
      newTicket: "Nouveau Ticket",
      validation: {
        subjectRequired: "Veuillez entrer un sujet",
        descriptionRequired: "Veuillez décrire votre problème",
      },
      createError: "Échec de la création du ticket",
      genericError: "Quelque chose s'est mal passé",
      detail: {
        title: "Détails du Ticket",
        opened: "Ouvert le {date}",
        assignee: "Assigné à",
        unassigned: "Non assigné",
        unknown: "Inconnu",
        user: "Utilisateur",
        supportAgent: "Agent de Support",
        customer: "Client",
        replyPlaceholder: "Tapez votre réponse...",
        sendReply: "Envoyer la Réponse",
        internalNote: "Note Interne",
        replySuccess: "Réponse ajoutée avec succès",
        replyLabel: "Répondre au ticket",
        attach: "Joindre des fichiers",
      },
      statusLabel: {
        open: "Ouvert",
        closed: "Fermé",
        pending: "En Attente",
        resolved: "Résolu",
        unknown: "Inconnu",
      },
      priorityLabel: {
        low: "Basse",
        normal: "Normale",
        high: "Haute",
        urgent: "Urgente",
      },
      categoryLabels: {
        general: "Général",
        billing: "Facturation",
        technical: "Technique",
        feature_request: "Demande de Fonctionnalité",
        bug: "Signaler un Bug",
        select: "Sélectionner",
      },
    },
    serverActions: {
      invalidInput: "Entrée invalide",
      unauthorized: "Authentification requise",
      createError: "Échec de la création du ticket",
      fetchError: "Échec de la récupération des tickets",
      notFound: "Ticket non trouvé",
      accessDenied: "Accès refusé",
      fetchSingleError: "Échec de la récupération du ticket",
      adminRequired: "Accès administrateur requis",
      noUpdates: "Aucune mise à jour fournie",
      updateError: "Échec de la mise à jour du ticket",
      adminInternalNotes:
        "Seuls les administrateurs peuvent publier des notes internes",
      replyError: "Échec de l'ajout de la réponse",
      conversationNotFound: "Conversation non trouvée",
      escalateError: "Échec de l'escalade de la conversation",
      deleteConversationError: "Échec de la suppression de la conversation",
      chatSubject: "Chat de Support",
      chatDescription: "Conversation de chat démarrée depuis le widget",
      loadConversationError: "Échec du chargement de la conversation",
    },
  },
} as const;

export default messages;
