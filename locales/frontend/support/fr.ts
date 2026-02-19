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
    search: {
      placeholder: "Rechercher des articles d'aide...",
      noResults: 'Aucun article trouvé pour "{query}"',
      popularTopics: "Sujets Populaires",
      topics: {
        gettingStarted: "Premiers Pas",
        api: "API",
        billing: "Facturation",
        account: "Compte",
      },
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
      subtitle: "Demandez-moi n'importe quoi sur {app_name}",
      placeholder: "Tapez votre message...",
      thinking: "L'agent réfléchit...",
      poweredBy: "Propulsé par",
      welcomeUser: "Bonjour {name} ! Comment puis-je vous aider aujourd'hui ?",
      welcomeUserGeneric: "Bonjour ! Comment puis-je vous aider aujourd'hui ?",
      welcomeGuest:
        "Bonjour ! Je suis le bot de support {app_name}. Comment puis-je vous assister ?",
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
      statusLabel: {
        active: "Actif",
        resolved: "Résolu",
        pending: "En attente",
        open: "Ouvert",
      },
      defaultTitle: "Conversation IA",
      toggleChat: "Basculer le chat",
      startChat: "Démarrer le Chat",
      startChatDesc: "Démarrez une nouvelle conversation avec l’IA.",
      searchHelp: "Rechercher de l'Aide",
      searchHelpDesc: "Trouvez des réponses dans notre documentation.",
      recentConversations: "Conversations Récentes",
      today: "Aujourd'hui",
      startConversation: "Démarrer une Conversation",
      startConversationDesc:
        "Posez-moi n'importe quelle question ! Je peux aider avec la facturation, les problèmes techniques ou les demandes de fonctionnalités.",
      supportTeam: "Équipe de Support",
      aiAssistant: "Assistant IA",
      read: "Lu",
      stopSpeaking: "Arrêter de parler",
      readAloud: "Lire à haute voix",
      listening: "Écoute...",
      transcribing: "Transcription...",
      inputPlaceholder: "Tapez votre message...",
      stopRecording: "Arrêter l'enregistrement",
      startRecording: "Lancer l'enregistrement",
      sendMessage: "Envoyer le Message",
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
        unassignedInitials: "NA",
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
      processMessageError: "Échec du traitement du message",
      noAudioFile: "Aucun fichier audio fourni",
      invalidAudioFormat:
        "Format audio invalide. Supportés : webm, mp3, wav, ogg, m4a",
      audioTooLarge: "Fichier audio trop volumineux. Maximum 10 Mo.",
      transcriptionError:
        "Impossible de transcrire l'audio. Veuillez réessayer.",
      transcriptionFailed: "Échec de la transcription audio",
      voiceGenerationError: "Échec de la génération vocale",
      voiceStreamError: "Échec de la génération du flux vocal",
      createConversationError: "Échec de la création de la conversation",
      fetchConversationsError: "Échec de la récupération des conversations",
      invalidRequest: "Requête invalide",
      updateConversationError: "Échec de la mise à jour de la conversation",
    },
    chatResponses: {
      escalationSuccess:
        "Je vous ai connecté à notre équipe de support humain. Un agent de support répondra sous peu. Merci de votre patience !",
      escalationOffline:
        "Notre équipe de support est actuellement hors ligne. Nos heures officielles sont de 9h00 à 18h00 IST (lundi au vendredi).\n\nCependant, je peux créer un ticket de support pour vous dès maintenant ! Décrivez votre problème ou question en détail, et notre équipe répondra dès qu'elle sera de retour en ligne. Vous pouvez aussi nous envoyer un email à {email}.",
      escalationDeclined:
        "Pas de problème ! Je suis heureux de continuer à vous aider. En quoi d'autre puis-je vous assister ?",
      confirmationQuestion:
        "Souhaitez-vous que je vous connecte à un agent de support humain ? Ils peuvent aider avec des problèmes plus complexes. Répondez simplement 'oui' ou 'non'.",
      offlineTicketMessage:
        "Notre équipe de support est actuellement hors ligne. Nos heures officielles sont de 9h00 à 18h00 IST (lundi au vendredi). Cependant, je peux créer un ticket de support pour vous dès maintenant ! Décrivez votre problème ou question en détail, et notre équipe répondra dès qu'elle sera en ligne. Vous pouvez aussi nous envoyer un email à {email}",
      ticketConfirmation:
        "Votre ticket de support a été créé avec succès ! 🎫\n\nNotre équipe de support examinera votre demande et vous enverra un email à {email} dès que possible pendant les heures ouvrables (9h00 - 18h00 IST, lundi au vendredi).\n\nY a-t-il autre chose avec laquelle je peux vous aider en attendant ?",
    },
  },
} as const;

export default messages;
