/**
 * =============================================================================
 * FRONTEND LOCALE — Support (fr)
 * =============================================================================
 *
 * This module contains translations for the support center:
 * - Support Home (Hero)
 * - Ticket Management (Ticket)
 * - Chat Widget (Chat)
 *
 * @module locales/frontend/support/fr
 * =============================================================================
 */

const messages = {
  Support: {
    hero: {
      badge: "Centre de Support",
      title: "Comment pouvons-nous vous aider ?",
      description:
        "Recherchez dans notre base de connaissances ou créez un ticket.",
      placeholder: "Rechercher des articles...",
      popular: "Populaire :",
      search: "Rechercher",
    },
    ticket: {
      create: {
        title: "Créer un Ticket de Support",
        subjectLabel: "Sujet",
        subjectPlaceholder: "Bref résumé du problème",
        categoryLabel: "Catégorie",
        categoryPlaceholder: "Sélectionner une catégorie",
        priorityLabel: "Priorité",
        priorityPlaceholder: "Sélectionner la priorité",
        messageLabel: "Message",
        messagePlaceholder: "Décrivez votre problème en détail...",
        submit: "Soumettre le Ticket",
        submitting: "Soumission...",
        success: "Ticket créé avec succès",
        error: "Échec de la création du ticket",
        attachFiles: "Joindre des fichiers",
        maxSize: "Max 5Mo par fichier",
      },
      list: {
        title: "Mes Tickets",
        id: "ID",
        subject: "Sujet",
        status: "Statut",
        priority: "Priorité",
        lastUpdated: "Dernière mise à jour",
        noTickets: "Aucun ticket trouvé",
        createOne: "Créer un ticket",
        refresh: "Actualiser",
      },
      status: {
        open: "Ouvert",
        in_progress: "En Cours",
        resolved: "Résolu",
        closed: "Fermé",
      },
      priority: {
        low: "Basse",
        medium: "Moyenne",
        high: "Haute",
        urgent: "Urgente",
      },
      categories: {
        general: "Général",
        technical: "Technique",
        billing: "Facturation",
        feature_request: "Demande de Fonctionnalité",
        bug: "Rapport de Bug",
      },
      detail: {
        back: "Retour aux tickets",
        reply: "Répondre",
        close: "Fermer le Ticket",
        reopen: "Rouvrir le Ticket",
        history: "Historique du Ticket",
        typeMessage: "Tapez votre réponse...",
        send: "Envoyer la Réponse",
        sending: "Envoi...",
        closedMessage: "Ce ticket est fermé. Rouvrez-le pour répondre.",
        staff: "Support",
        you: "Vous",
      },
    },
    chat: {
      title: "Chat de Support",
      placeholder: "Écrivez un message...",
      welcome: "Comment pouvons-nous vous aider aujourd'hui ?",
      welcomeUser:
        "Salut, {name}. Je suis votre assistant IA. Comment puis-je vous aider aujourd'hui ? 👋",
      welcomeUserGeneric:
        "Salut, utilisateur. Je suis votre assistant IA. Comment puis-je vous aider aujourd'hui ? 👋",
      inputPlaceholder: "Écrivez un message...",
      listening: "Écoute...",
      transcribing: "Transcription...",
      startChat: "Discuter avec l'Agent IA",
      startChatDesc: "Démarrer une nouvelle conversation",
      searchHelp: "Rechercher dans le Centre d'Aide",
      searchHelpDesc: "Trouvez des réponses par vous-même",
      recentConversations: "Conversations Récentes",
      poweredBy: "Propulsé par",
      startConversation: "Démarrer une Conversation",
      startConversationDesc:
        "Envoyez-nous un message et nous vous répondrons dès que possible.",
      aiAssistant: "Assistant IA",
      supportTeam: "Équipe Support",
      read: "Lu",
      today: "Aujourd'hui",
      active: "Actif",
      resolved: "Résolu",
      pending: "En attente",
      justNow: "À l'instant",
      yesterday: "Hier",
      startRecording: "Démarrer l'enregistrement",
      stopRecording: "Arrêter l'enregistrement",
      sendMessage: "Envoyer le message",
      stopSpeaking: "Arrêter la lecture",
      readAloud: "Lire à voix haute",
    },
    Errors: {
      recordingNotSupported:
        "L'enregistrement vocal n'est pas pris en charge par ce navigateur ou nécessite HTTPS.",
      micAccessDenied:
        "Accès au micro refusé. Veuillez autoriser l'accès au micro dans les paramètres de votre navigateur.",
      noMicFound:
        "Aucun micro trouvé. Veuillez connecter un micro et réessayer.",
      httpsRequired:
        "L'enregistrement vocal nécessite HTTPS. Veuillez accéder au site via HTTPS.",
      transcriptionFailed: "Échec de la transcription",
      sendFailed: "Échec de l'envoi du message",
      loadFailed: "Échec du chargement de la conversation. Veuillez réessayer.",
      connectFailed: "Échec de la connexion. Veuillez réessayer.",
      startRecordingFailed: "Échec du démarrage de l'enregistrement",
    },
    serverActions: {
      invalidInput: "Entrée invalide",
      unauthorized: "Authentification requise",
      createError: "Échec de la création du ticket",
      fetchError: "Échec de la récupération des tickets",
      notFound: "Ticket introuvable",
      accessDenied: "Accès refusé",
      fetchSingleError: "Échec de la récupération du ticket",
      adminRequired: "Accès administrateur requis",
      noUpdates: "Aucune mise à jour fournie",
      updateError: "Échec de la mise à jour du ticket",
      adminInternalNotes:
        "Seuls les administrateurs peuvent publier des notes internes",
      replyError: "Échec de l'ajout de la réponse",
      conversationNotFound: "Conversation introuvable",
      escalateError: "Échec de l'escalade de la conversation",
      deleteConversationError: "Échec de la suppression de la conversation",
      chatSubject: "Chat de support",
      chatDescription: "Conversation de chat démarrée depuis le widget",
      loadConversationError: "Échec du chargement de la conversation",
    },
  },
} as const;

export default messages;
