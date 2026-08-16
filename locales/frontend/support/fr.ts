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
    newConversationDefaultTitle: "Nouvelle conversation",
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
      },
    },
    commonQueries: {
      title: "Questions Fréquentes",
      billing: "Facturation & Abonnements",
      account: "Paramètres du Compte",
      api: "Utilisation de l'API",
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
      poweredBy: "Propulsé par",
      welcomeUser: "Bonjour {name} ! Comment puis-je vous aider ?",
      welcomeUserGeneric: "Bonjour ! Comment puis-je vous aider ?",
      welcomeGuest:
        "Bonjour ! Je suis le bot de support {app_name}. Comment puis-je vous assister ?",
      suggested: {
        pricing: "Comment fonctionne la tarification ?",
        features: "Quelles fonctionnalités sont incluses ?",
      },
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
      feedback: {
        title: "Cela a-t-il été utile ?",
      },
      error: {
        loadFailed: "Échec du chargement de la conversation",
        limit:
          "Vous avez atteint la limite de messages. Veuillez passer au niveau supérieur pour un support illimité.",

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
      input: {},
      status: {},
      date: {
        justNow: "à l'instant",
        minutesAgo: "Il y a {minutes}m",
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
        escalated: "Escaladé",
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
      stopSpeaking: "Arrêter de parler",
      readAloud: "Lire à haute voix",
      listening: "Écoute...",
      transcribing: "Transcription...",
      stopRecording: "Arrêter l'enregistrement",
      startRecording: "Lancer l'enregistrement",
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
      priority: "Priorité",
      category: "Catégorie",
      lastUpdated: "Dernière Mise à Jour",
      empty: "Aucun ticket de support trouvé.",
      createTitle: "Créer un Ticket de Support",
      createDesc: "Décrivez votre problème et nous vous répondrons.",
      subjectPlaceholder: "Bref résumé du problème",
      messagePlaceholder: "Veuillez fournir des détails sur votre problème...",
      submit: "Soumettre le Ticket",
      success: "Ticket créé avec succès",
      validation: {
        subjectRequired: "Veuillez entrer un sujet",
        replyRequired: "Veuillez entrer une réponse",
        replyTooLong: "La réponse est trop longue (max 5000 caractères)",
      },
      createError: "Échec de la création du ticket",
      cancel: "Annuler",
      subject: "Sujet",
      genericError: "Un problème est survenu. Veuillez réessayer.",
      notAvailable: "Tickets non disponibles",
      detail: {
        title: "Détails du Ticket",
        opened: "Ouvert le {date}",
        assignee: "Assigné à",
        supportAgent: "Agent de Support",
        customer: "Client",
        replyPlaceholder: "Tapez votre réponse...",
        sendReply: "Envoyer la Réponse",
        replySent: "Réponse envoyée avec succès",
        replyError: "Échec de l'envoi de la réponse",
        replyLabel: "Répondre au ticket",
        attach: "Joindre des fichiers",
        uploading: "Téléchargement...",
        attachments: "Pièces jointes",
        selectFiles: "Sélectionner des fichiers",
        dragAndDrop: "Glissez et déposez des fichiers ici",
        maxFiles: "Max {max} fichiers",
        fileSize: "Max {size}Mo par fichier",
        fileTooLarge: "Le fichier est trop volumineux (max 10Mo)",
        uploadSuccess: "Fichier téléchargé avec succès",
        uploadError: "Échec du téléchargement du fichier",
        // Actions
        actions: "Actions",
        closeTicket: "Fermer le Ticket",
        archiveTicket: "Archiver le Ticket",
        unarchiveTicket: "Désarchiver le Ticket",
        deleteTicket: "Supprimer le Ticket",
        markResolved: "Marquer comme Résolu",
        updateStatus: "Mettre à jour le Statut",
        updatePriority: "Mettre à jour la Priorité",
        // Confirmation dialogs
        confirmCloseTitle: "Fermer le Ticket",
        confirmClose:
          "Êtes-vous sûr de vouloir fermer ce ticket ? L'utilisateur ne pourra plus répondre.",
        confirmArchiveTitle: "Archiver le Ticket",
        confirmArchive:
          "Ce ticket sera archivé et masqué de la liste des tickets. Cette action peut être annulée par un administrateur de base de données.",
        confirmUnarchiveTitle: "Désarchiver le Ticket",
        confirmUnarchive:
          "Ce ticket sera replacé dans la liste des tickets actifs.",
        confirmDeleteTitle: "Supprimer le Ticket",
        confirmDelete:
          "Cette action est permanente et ne peut pas être annulée. Tous les messages et pièces jointes seront supprimés.",
        // Success messages
        ticketClosed: "Ticket fermé avec succès",
        ticketArchived: "Ticket archivé avec succès",
        ticketUnarchived: "Ticket désarchivé avec succès",
        ticketDeleted: "Ticket supprimé définitivement",
        statusUpdated: "Statut mis à jour avec succès",
        priorityUpdated: "Priorité mise à jour avec succès",
        // Error messages
        closeError: "Échec de la fermeture du ticket",
        archiveError: "Échec de l'archivage du ticket",
        unarchiveError: "Échec du désarchivage du ticket",
        deleteError: "Échec de la suppression du ticket",
        updateError: "Échec de la mise à jour du ticket",
        // Closed state
        ticketClosedMessage:
          "Ce ticket est fermé. Aucune réponse supplémentaire ne peut être ajoutée.",
      },
      statusLabel: {
        open: "Ouvert",
        in_progress: "En Cours",
        waiting: "En Attente",
        resolved: "Résolu",
        closed: "Fermé",
        pending: "En attente",
        unknown: "Inconnu",
      },
      priorityLabel: {
        low: "Basse",
        normal: "Normale",
        high: "Haute",
        urgent: "Urgente",
        select: "Sélectionner la priorité",
      },
      categoryLabels: {
        feature_request: "Demande de Fonctionnalité",
        bug: "Signaler un Bug",
        billing: "Facturation",
        technical: "Technique",
        general: "Général",
      },
      filterStatus: "Statut",
      filterPriority: "Priorité",
      filterCategory: "Catégorie",
      filterAll: "Tous",
      filterClear: "Effacer",
      showArchived: "Voir Archivés",
      hideArchived: "Masquer Archivés",
      searchPlaceholder: "Rechercher par sujet, ID ou nom...",
      exportCSV: "Exporter en CSV",
      exportSuccess: "Exportation CSV démarrée",
    },
    serverActions: {
      unauthorized: "Authentification requise",
      notFound: "Ressource introuvable",
      createError: "Échec de la création du ticket",
      fetchError: "Échec de la récupération des tickets",
      accessDenied: "Accès refusé",
      conversationNotFound: "Conversation introuvable",
      fetchSingleError: "Échec de la récupération du ticket",
      invalidInput: "Entrée fournie invalide",
      loadConversationError: "Échec du chargement de la conversation",
      noUpdates: "Aucune mise à jour fournie",
      updateError: "Échec de la mise à jour du ticket",
      adminInternalNotes:
        "Seuls les administrateurs peuvent publier des notes internes",
      replyError: "Échec de l'ajout de la réponse",

      escalateError: "Échec de l'escalade de la conversation",
      deleteError: "Échec de l'archivage du ticket",
      deleteConversationError: "Échec de la suppression de la conversation",
      chatSubject: "Chat de Support",
      escalatedFromAi: "Ticket escalé depuis une conversation IA",
      chatDescription: "Conversation de chat démarrée depuis le widget",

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
      sttNotAvailable:
        "La transcription vocale n'est pas disponible avec le fournisseur vocal actuel",
      createConversationError: "Échec de la création de la conversation",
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
