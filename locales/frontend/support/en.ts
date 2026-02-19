/**
 * =============================================================================
 * FRONTEND LOCALE — Support Chat (en)
 * =============================================================================
 *
 * This module contains translations for the AI customer support widget:
 * - Chat interface strings
 * - Welcome messages
 * - AI persona details
 * - Status messages
 *
 * @module locales/frontend/support/en
 * =============================================================================
 */

const messages = {
  Support: {
    hero: {
      title: "How can we help?",
      subtitle:
        "Detailed documentation, community support, and AI/Human assistance.",
      searchPlaceholder: "Search for help...",
    },
    search: {
      placeholder: "Search help articles...",
      noResults: 'No articles found for "{query}"',
      popularTopics: "Popular Topics",
      topics: {
        gettingStarted: "Getting Started",
        api: "API",
        billing: "Billing",
        account: "Account",
      },
    },
    commonQueries: {
      title: "Common Questions",
      billing: "Billing & Subscriptions",
      account: "Account Settings",
      api: "API Usage",
      integrations: "Integrations",
    },
    contact: {
      title: "Still need help?",
      subtitle: "Our support team is just a message away.",
      email: "Email Support",
      chat: "Start Chat",
    },
    chat: {
      title: "AI Support Agent",
      subtitle: "Ask me anything about {app_name}",
      placeholder: "Type your message...",
      thinking: "Agent is thinking...",
      poweredBy: "Powered by",
      welcomeUser: "Hi {name}! How can I help you today?",
      welcomeUserGeneric: "Hi! How can I help you today?",
      welcomeGuest:
        "Hi! I'm the {app_name} AI support bot. How can I assist you?",
      suggested: {
        pricing: "How does pricing work?",
        features: "What features are included?",
        deploy: "How do I deploy my app?",
      },
      agentName: "Support Bot",
      agentRole: "AI Assistant",
      humanRole: "Human Support",
      statusInfo: {
        escalated: "Team will reply soon",
        guest: "Guest mode",
        online: "Online now",
      },
      banners: {
        guest: "💬 Sign in to save your conversation history",
        escalated: "🎫 Escalated to human support",
      },
      connecting: "Connecting to AI...",
      tryAgain: "Try Again",
      newConversation: "New Conversation",
      history: "Chat History",
      clearHistory: "Clear History",
      feedback: {
        title: "Was this helpful?",
        up: "Yes",
        down: "No",
        thanks: "Thanks for your feedback!",
      },
      error: {
        generic: "Something went wrong. Please try again.",
        limit:
          "You've reached the message limit. Please upgrade for unlimited support.",
        loadFailed: "Failed to load conversation",
        connectFailed: "Failed to connect to chat",
        recordingNotSupported: "Voice recording not supported in this browser",
        micAccessDenied: "Microphone access denied",
        noMicFound: "No microphone found",
        httpsRequired: "Voice features require HTTPS",
        startRecordingFailed: "Failed to start recording",
        transcriptionFailed: "Transcription failed",
        sendFailed: "Failed to send message",
        generateVoiceFailed: "Failed to generate voice",
      },
      input: {
        send: "Send Message",
        attach: "Attach File",
      },
      status: {
        online: "Online",
        typing: "Typing...",
        offline: "Offline",
      },
      date: {
        justNow: "Just now",
        hoursAgo: "{hours}h ago",
        yesterday: "Yesterday",
        daysAgo: "{days}d ago",
      },
      statusLabel: {
        active: "Active",
        resolved: "Resolved",
        pending: "Pending",
        open: "Open",
      },
      guest: {
        preview: "Guest conversation",
      },
      defaultTitle: "AI conversation",
      toggleChat: "Toggle chat",
      startChat: "Start Chat",
      startChatDesc: "Start a new conversation with AI.",
      searchHelp: "Search Help",
      searchHelpDesc: "Find answers in our documentation.",
      recentConversations: "Recent Conversations",
      today: "Today",
      startConversation: "Start a Conversation",
      startConversationDesc:
        "Ask me anything! I can help with billing, technical issues, or feature requests.",
      supportTeam: "Support Team",
      aiAssistant: "AI Assistant",
      read: "Read",
      stopSpeaking: "Stop Speaking",
      readAloud: "Read Aloud",
      listening: "Listening...",
      transcribing: "Transcribing...",
      inputPlaceholder: "Type your message...",
      stopRecording: "Stop Recording",
      startRecording: "Start Recording",
      sendMessage: "Send Message",
    },
    faq: {
      title: "Frequently Asked Questions",
      viewAll: "View All FAQs",
    },
    tickets: {
      title: "Your Tickets",
      description: "Manage and track your support requests.",
      create: "Create Ticket",
      id: "ID",
      subject: "Subject",
      status: "Status",
      priority: "Priority",
      lastUpdated: "Last Updated",
      empty: "No support tickets found.",
      createTitle: "Create Support Ticket",
      createDesc: "Describe your issue and we'll get back to you.",
      subjectLabel: "Subject",
      subjectPlaceholder: "Brief summary of the issue",
      messageLabel: "Message",
      messagePlaceholder: "Please provide details about your issue...",
      categoryLabel: "Category",
      submit: "Submit Ticket",
      cancel: "Cancel",
      success: "Ticket created successfully",
      newTicket: "New Ticket",
      validation: {
        subjectRequired: "Please enter a subject",
        descriptionRequired: "Please describe your issue",
      },
      createError: "Failed to create ticket",
      genericError: "Something went wrong",
      detail: {
        title: "Ticket Details",
        opened: "Opened {date}",
        assignee: "Assignee",
        unassigned: "Unassigned",
        unassignedInitials: "UN",
        unknown: "Unknown",
        user: "User",
        supportAgent: "Support Agent",
        customer: "Customer",
        replyPlaceholder: "Type your reply...",
        sendReply: "Send Reply",
        internalNote: "Internal Note",
      },
      statusLabel: {
        open: "Open",
        closed: "Closed",
        pending: "Pending",
        resolved: "Resolved",
        unknown: "Unknown",
      },
      priorityLabel: {
        low: "Low",
        normal: "Normal",
        high: "High",
        urgent: "Urgent",
      },
      categoryLabels: {
        general: "General",
        billing: "Billing",
        technical: "Technical",
        feature_request: "Feature Request",
        bug: "Bug Report",
        select: "Select",
      },
    },
    chatResponses: {
      escalationSuccess:
        "I've connected you with our human support team. A support agent will respond shortly. Thank you for your patience!",
      escalationOffline:
        "Our support team is currently offline. Our official hours are 9:00 AM - 6:00 PM IST (Monday - Friday).\n\nHowever, I can create a support ticket for you right now! Please describe your issue or question in detail, and our team will respond as soon as they're back online. Alternatively, you can email us at {email}.",
      escalationDeclined:
        "No problem! I'm happy to continue helping you. What else can I assist you with?",
      confirmationQuestion:
        "Would you like me to connect you with a human support agent? They can help with more complex issues. Just reply 'yes' or 'no'.",
      offlineTicketMessage:
        "Our support team is currently offline. Our official hours are 9:00 AM - 6:00 PM IST (Monday - Friday). However, I can create a support ticket for you right now! Please describe your issue or question in detail, and our team will respond as soon as they'll be online. Alternatively, you can email us at {email}",
      ticketConfirmation:
        "Your support ticket has been created successfully! 🎫\n\nOur support team will review your request and email you at {email} as soon as possible during business hours (9:00 AM - 6:00 PM IST, Monday - Friday).\n\nIs there anything else I can help you with in the meantime?",
    },
    serverActions: {
      invalidInput: "Invalid input",
      unauthorized: "Authentication required",
      createError: "Failed to create ticket",
      fetchError: "Failed to fetch tickets",
      notFound: "Ticket not found",
      accessDenied: "Access denied",
      fetchSingleError: "Failed to fetch ticket",
      adminRequired: "Admin access required",
      noUpdates: "No updates provided",
      updateError: "Failed to update ticket",
      adminInternalNotes: "Only admins can post internal notes",
      replyError: "Failed to add reply",
      conversationNotFound: "Conversation not found",
      escalateError: "Failed to escalate conversation",
      deleteConversationError: "Failed to delete conversation",
      updateConversationError: "Failed to update conversation",
      chatSubject: "Support Chat",
      chatDescription: "Chat conversation started from widget",
      loadConversationError: "Failed to load conversation",
      processMessageError: "Failed to process message",
      noAudioFile: "No audio file provided",
      invalidAudioFormat:
        "Invalid audio format. Supported: webm, mp3, wav, ogg, m4a",
      audioTooLarge: "Audio file too large. Maximum 10MB allowed.",
      transcriptionError: "Could not transcribe audio. Please try again.",
      transcriptionFailed: "Failed to transcribe audio",
      voiceGenerationError: "Failed to generate voice",
      voiceStreamError: "Failed to generate voice stream",
      createConversationError: "Failed to create conversation",
      fetchConversationsError: "Failed to fetch conversations",
      invalidRequest: "Invalid request",
    },
  },
} as const;

export default messages;
