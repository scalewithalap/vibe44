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
    newConversationDefaultTitle: "New conversation",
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
      },
    },
    commonQueries: {
      title: "Common Questions",
      billing: "Billing & Subscriptions",
      account: "Account Settings",
      api: "API Usage",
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
      poweredBy: "Powered by",
      welcomeUser: "Hi {name}! How can I help you?",
      welcomeUserGeneric: "Hi! How can I help you?",
      welcomeGuest:
        "Hi! I'm the {app_name} AI support bot. How can I assist you?",
      suggested: {
        pricing: "How does pricing work?",
        features: "What features are included?",
      },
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
      feedback: {
        title: "Was this helpful?",
      },
      error: {
        loadFailed: "Failed to load conversation",
        limit:
          "You've reached the message limit. Please upgrade for unlimited support.",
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
      input: {},
      status: {},
      date: {
        justNow: "Just now",
        minutesAgo: "{minutes}m ago",
        hoursAgo: "{hours}h ago",
        yesterday: "Yesterday",
        daysAgo: "{days}d ago",
      },
      statusLabel: {
        active: "Active",
        resolved: "Resolved",
        pending: "Pending",
        escalated: "Escalated",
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
      stopSpeaking: "Stop Speaking",
      readAloud: "Read Aloud",
      listening: "Listening...",
      transcribing: "Transcribing...",
      stopRecording: "Stop Recording",
      startRecording: "Start Recording",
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
      priority: "Priority",
      category: "Category",
      lastUpdated: "Last Updated",
      empty: "No support tickets found.",
      createTitle: "Create Support Ticket",
      createDesc: "Describe your issue and we'll get back to you.",
      subjectPlaceholder: "Brief summary of the issue",
      messagePlaceholder: "Please provide details about your issue...",
      submit: "Submit Ticket",
      success: "Ticket created successfully",
      validation: {
        subjectRequired: "Please enter a subject",
        replyRequired: "Please enter a reply",
        replyTooLong: "Reply is too long (max 5000 characters)",
      },
      createError: "Failed to create ticket",
      cancel: "Cancel",
      subject: "Subject",
      genericError: "Something went wrong. Please try again.",
      notAvailable: "Tickets not available",
      detail: {
        title: "Ticket Details",
        opened: "Opened {date}",
        assignee: "Assignee",
        supportAgent: "Support Agent",
        customer: "Customer",
        replyPlaceholder: "Type your reply...",
        sendReply: "Send Reply",
        replyLabel: "Reply",
        replySent: "Reply sent successfully",
        replyError: "Failed to send reply",
        attach: "Attach File",
        uploading: "Uploading...",
        attachments: "Attachments",
        selectFiles: "Select files",
        dragAndDrop: "Drag and drop files here",
        maxFiles: "Max {max} files",
        fileSize: "Max {size}MB per file",
        fileTooLarge: "File is too large (max 10MB)",
        uploadSuccess: "File uploaded successfully",
        uploadError: "Failed to upload file",
        // Actions
        actions: "Actions",
        closeTicket: "Close Ticket",
        archiveTicket: "Archive Ticket",
        unarchiveTicket: "Unarchive Ticket",
        deleteTicket: "Delete Ticket",
        markResolved: "Mark as Resolved",
        updateStatus: "Update Status",
        updatePriority: "Update Priority",
        // Confirmation dialogs
        confirmCloseTitle: "Close Ticket",
        confirmClose:
          "Are you sure you want to close this ticket? The user will no longer be able to reply.",
        confirmArchiveTitle: "Archive Ticket",
        confirmArchive:
          "This ticket will be archived and hidden from the ticket list. This action can be reversed by a database admin.",
        confirmUnarchiveTitle: "Unarchive Ticket",
        confirmUnarchive:
          "This ticket will be moved back to the active ticket list.",
        confirmDeleteTitle: "Delete Ticket",
        confirmDelete:
          "This action is permanent and cannot be undone. All messages and attachments will be deleted.",
        // Success messages
        ticketClosed: "Ticket closed successfully",
        ticketArchived: "Ticket archived successfully",
        ticketUnarchived: "Ticket unarchived successfully",
        ticketDeleted: "Ticket permanently deleted",
        statusUpdated: "Status updated successfully",
        priorityUpdated: "Priority updated successfully",
        // Error messages
        closeError: "Failed to close ticket",
        archiveError: "Failed to archive ticket",
        unarchiveError: "Failed to unarchive ticket",
        deleteError: "Failed to delete ticket",
        updateError: "Failed to update ticket",
        // Closed state
        ticketClosedMessage:
          "This ticket is closed. No further replies can be added.",
      },
      statusLabel: {
        open: "Open",
        in_progress: "In Progress",
        waiting: "Waiting",
        resolved: "Resolved",
        closed: "Closed",
        pending: "Pending",
        unknown: "Unknown",
      },
      priorityLabel: {
        low: "Low",
        normal: "Normal",
        high: "High",
        urgent: "Urgent",
        select: "Select Priority",
      },
      categoryLabels: {
        feature_request: "Feature Request",
        bug: "Bug Report",
        billing: "Billing",
        technical: "Technical",
        general: "General",
      },
      filterStatus: "Status",
      filterPriority: "Priority",
      filterCategory: "Category",
      filterAll: "All",
      filterClear: "Clear",
      showArchived: "Show Archived",
      hideArchived: "Hide Archived",
      searchPlaceholder: "Search by subject, ID, or name...",
      exportCSV: "Export to CSV",
      exportSuccess: "CSV export started",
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
      unauthorized: "Authentication required",
      notFound: "Resource not found",
      createError: "Failed to create ticket",
      fetchError: "Failed to fetch tickets",

      accessDenied: "Access denied",
      conversationNotFound: "Conversation not found",
      fetchSingleError: "Failed to fetch ticket",
      invalidInput: "Invalid input provided",
      loadConversationError: "Failed to load conversation",

      noUpdates: "No updates provided",
      updateError: "Failed to update ticket",
      adminInternalNotes: "Only admins can post internal notes",
      replyError: "Failed to add reply",

      escalateError: "Failed to escalate conversation",
      deleteError: "Failed to archive ticket",
      deleteConversationError: "Failed to delete conversation",

      chatSubject: "Support Chat",
      escalatedFromAi: "Escalated Ticket from AI Conversation",
      chatDescription: "Chat conversation started from widget",

      processMessageError: "Failed to process message",
      noAudioFile: "No audio file provided",
      invalidAudioFormat:
        "Invalid audio format. Supported: webm, mp3, wav, ogg, m4a",
      audioTooLarge: "Audio file too large. Maximum 10MB allowed.",
      transcriptionError: "Could not transcribe audio. Please try again.",
      transcriptionFailed: "Failed to transcribe audio",
      voiceGenerationError: "Failed to generate voice",
      voiceStreamError: "Failed to generate voice stream",
      sttNotAvailable:
        "Speech-to-text is not available with the current voice provider",
      createConversationError: "Failed to create conversation",
    },
  },
} as const;

export default messages;
