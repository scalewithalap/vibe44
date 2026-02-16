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
      subtitle: "Ask me anything about AgentNative",
      placeholder: "Type your message...",
      thinking: "Agent is thinking...",
      poweredBy: "Powered by AgentNative AI",
      welcomeUser: "Hi {name}! How can I help you today?",
      welcomeUserGeneric: "Hi! How can I help you today?",
      welcomeGuest:
        "Hi! I'm the AgentNative support bot. How can I assist you?",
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
      guest: {
        preview: "Guest conversation",
      },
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
        unknown: "Unknown",
        user: "User",
        supportAgent: "Support Agent",
        customer: "Customer",
        replyPlaceholder: "Type your reply...",
        sendReply: "Send Reply",
        internalNote: "Internal Note",
        replySuccess: "Reply added successfully",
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
      chatSubject: "Support Chat",
      chatDescription: "Chat conversation started from widget",
      loadConversationError: "Failed to load conversation",
    },
  },
} as const;

export default messages;
