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
      welcome:
        "Hi! I'm the AgentNative support bot. I can help you with documentation, pricing, or technical questions. How can I assist you today?",
      suggested: {
        pricing: "How does pricing work?",
        features: "What features are included?",
        deploy: "How do I deploy my app?",
      },
      agentName: "Support Bot",
      agentRole: "AI Assistant",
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
    },
    faq: {
      title: "Frequently Asked Questions",
      viewAll: "View All FAQs",
    },
    tickets: {
      title: "Your Tickets",
      create: "Create Ticket",
      status: {
        open: "Open",
        closed: "Closed",
        pending: "Pending",
      },
      empty: "No support tickets found.",
      createTitle: "Create Support Ticket",
      createDesc: "Describe your issue and we'll get back to you.",
      subjectLabel: "Subject",
      messageLabel: "Message",
      priorityLabel: "Priority",
      submit: "Submit Ticket",
      success: "Ticket created successfully!",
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
