/**
 * =============================================================================
 * FRONTEND LOCALE — Admin (en)
 * =============================================================================
 *
 * This module contains translations for the super-admin dashboard and
 * related administrative features:
 * - Super Admin Dashboard (SuperAdmin)
 * - User Impersonation (Impersonation)
 *
 * @module locales/frontend/admin/en
 * =============================================================================
 */

const messages = {
  SuperAdmin: {
    dashboard: {
      title: "Super Admin Dashboard",
      description:
        "Global system overview and real-time database metrics at a glance.",
      metrics: {
        totalUsers: "Total Users",
        organizations: "Organizations",
        lifetimeRevenue: "Lifetime Revenue",
        openTickets: "Open Support Tickets",
      },
      placeholder: {
        title: "More detailed analytics components can be added here.",
        description:
          "See the `actions/admin` and `components/super-admin` folders for available charts.",
      },
    },
    nav: {
      menu: "Admin Menu",
      dashboard: "Dashboard",
      posts: "Blog Posts",
      blogCategories: "Blog Categories",
      conversations: "AI Conversations",
      tickets: "Support Tickets",
      legal: "Legal Documents",
      knowledgeBase: "Knowledge Base",
      waitlist: "Waitlist",
      contacts: "Contact Submissions",
      users: "Users",
      organizations: "Organizations",
      webhooks: "Webhooks",
      system: "System Health",
    },

    /** Admin Notifications */
    notifications: {
      newSupportRequest: "New Support Request",
      newMessage: 'New message from {name}: "{preview}..."',
      view: "View",
      dismiss: "Dismiss",
    },

    /** Webhook Logs */
    webhooks: {
      title: "Webhook Logs",
      description: "Monitor, debug, and retry system webhook events.",
      loadError: "Failed to load webhook logs",
      retryInitiated: "Retry initiated",
      retryError: "Failed to retry webhook",
      stats: {
        total: "Total Webhooks",
      },
      filters: {
        provider: "Provider",
        allProviders: "All Providers",
        allStatuses: "All Statuses",
        statusOptions: {},
      },
      table: {
        recent: "Recent Logs",
        provider: "Provider",
        eventType: "Event Type",
        attempts: "Attempts",
        duration: "Duration",
        empty: "No webhook logs found",
        errorMessage: "Error Message",
        eventId: "Event ID",
        lastAttempt: "Last Attempt",
        created: "Created",
      },
      providers: {
        stripe: "Stripe",
        polar: "Polar",
        lemonsqueezy: "Lemon Squeezy",
        creem: "Creem",
        dodo: "Dodo",
      },
      status: {
        success: "Success",
        failed: "Failed",
        pending: "Pending",
        processing: "Processing",
      },
      errorMessage: "Error Message",
      eventId: "Event ID",
      lastAttempt: "Last Attempt",
    },

    /** Blog category management */
    blogCategories: {
      title: "Blog Categories",
      description: "Organize your blog posts with categories.",
      create: "New Category",
      table: {
        icon: "Icon",
        empty: "No categories yet. Create your first one.",
        edit: "Edit category",
        delete: "Delete category",
        deleteConfirm: 'Are you sure you want to delete "{name}"?',
        deleteSuccess: "Category deleted",
        deleteError: "Failed to delete category",
        date: "Date created",
      },
      dialog: {
        createTitle: "Create Category",
        editTitle: "Edit Category",
        createDescription: "Add a new category to organize your blog posts.",
        editDescription: "Update the category details.",
        namePlaceholder: "e.g. Technology",
        slugPlaceholder: "e.g. technology",
        iconLabel: "Icon (emoji)",
        iconPlaceholder: "e.g. 🚀",

        validationError: "Name and slug are required.",
        createSuccess: "Category created!",
        updateSuccess: "Category updated!",
        saveError: "Failed to save category",
        createBtn: "Create Category",
      },
    },

    /** AI conversation monitoring panel */
    conversations: {
      title: "AI Conversations",
      description:
        "Monitor and manage user conversations with the AI support assistant",
      emptyInbox: "Your inbox is empty",
      inboxTitle: "Inbox",
      noSelection: "Select a conversation to view.",
      openStatus: "Open",
      stats: {
        total: "Total Conversations",
        fromSupport: "From support tickets",
        live: "Live",
        escalated: "Escalated",
        actionReq: "Action Req",
      },
      panel: {
        selectTitle: "Select a Conversation",
        selectDesc: "Choose a conversation from the list to view details",
        aiConversation: "AI Conversation",
        noSelection: "Select a conversation to view",
        invalidId: "Invalid conversation ID",
        justNow: "Just now",
      },
    },

    /** RAG knowledge base management */
    knowledgeBase: {
      title: "Knowledge Base",
      description:
        "Manage AI knowledge. Documents uploaded here are automatically embedded and used for RAG responses.",
      metaTitle: "Knowledge Base | Admin",
      metaDescription: "Manage RAG documents for the AI support agent.",
      searchPlaceholder: "Search documents...",
      deleteSuccess: "Document deleted",
      deleteError: "Failed to delete document",
      deleteConfirmAlert: "Are you sure you want to delete this document?",
      statusSuccess: "Status updated",
      statusError: "Failed to update status",
      editor: {
        titleLabel: "Title",
        create: "Create",
        saving: "Saving...",
        titlePlaceholder: "e.g. How to create an account",
        contentLabel: "Content",
        createSuccess: "Document created successfully",
        updateSuccess: "Document updated successfully",
        saveError: "Failed to save document",

        createTitle: "New Document",
        editTitle: "Edit Document",
        createDescription: "Create a new entry for the knowledge base.",
        editDescription: "Update document content and settings.",
        write: "Write",
        selectPlaceholder: "Select one",
        contentPlaceholder: "Supports **markdown**, lists, headings, etc.",
        visible: "Visible",
        hidden: "Hidden",
        noContent: "No content to preview",
        aiHint:
          "The AI will use this content to answer user questions. Be detailed and accurate.",
      },
      categories: {
        billing: "Billing & Pricing",
        general: "General Support",
      },
      empty: {
        title: "No documents found",
        searchDescription: "Try adjusting your search terms",
        createDescription: "Get started by adding a new document",
        action: "Create your first document",
      },
      card: {
        activate: "Activate",
        deactivate: "Deactivate",
        inactiveBadge: "INACTIVE",
        chars: "{count} chars",
        updatedPrefix: "Updated {time}",
        justNow: "Just Now",
      },
      filter: {
        title: "Categories",
        allDocuments: "All Documents",
      },
    },

    /** Contact form submissions management */
    contacts: {
      title: "Contact Submissions",
      description: "Manage incoming inquiries ({count} total)",
      metaTitle: "Contact Submissions | Admin",
      metaDescription: "Manage incoming contact form messages",
      table: {
        sender: "Sender",
        copyAll: "Copy All Emails",
        empty: {
          title: "No messages yet",
          description:
            "New contact form submissions will appear here. Check back later!",
        },
        viewDetails: "View Details",
        copySuccess: "Email copied!",
        copyAllSuccess: "Copied {count} emails",
        deleteConfirm: "Are you sure you want to delete this submission?",
        deleteSuccess: "Submission deleted",
        deleteError: "Failed to delete",
        copiedEmails: "Copied recently",
        emailCopied: "Email copied",
      },
      sheet: {
        sender: "Sender",
        adminControls: "Admin Controls",
        updateError: "Failed to update",
        statuses: {
          new: "New",
          read: "Read",
          replied: "Replied",
          archived: "Archived",
        },
      },
    },

    /** Affiliate management (applications, payouts, list) */
    affiliates: {
      title: "Affiliate Management",
      description: "Manage affiliate applications and payouts",
      stats: {
        total: "Total Affiliates",
        pendingApps: "Pending Applications",
        pendingPayouts: "Pending Payouts",
      },
      tabs: {
        applications: "Applications",
        payouts: "Payouts",
        all: "All Affiliates",
      },
      applications: {
        title: "Affiliate Applications",
        description: "Review and approve new affiliate requests.",
        empty: "No pending applications found.",
        table: {
          code: "Code",
          note: "Note",
        },
        toast: {
          approved: "Affiliate approved successfully",
          rejected: "Affiliate rejected",
          error: "Failed to update application",
          invalidRate: "Invalid commission rate",
        },
      },
      payouts: {
        title: "Payout Requests",
        description: "Process pending payout requests.",
        empty: "No pending payouts found.",
        table: {
          affiliate: "Affiliate",
          method: "Method",
          details: "Details",
          date: "Requested",
          action: "Action",
          process: "Process",
        },
        toast: {
          processed: "Payout processed successfully",
          error: "Failed to process payout",
        },
      },
      all: {
        title: "All Affiliates",
        description: "View all registered affiliates and their status.",
        table: {
          code: "Code",
          created: "Joined",
        },
      },
      modals: {
        approve: {
          title: "Approve Affiliate",
          description: "Set the commission rate for this affiliate.",
          rateLabel: "Commission Rate (%)",
          confirm: "Approve",
        },
        reject: {
          title: "Reject Application",
          description: "Are you sure you want to reject this application?",
          reasonLabel: "Reason (Optional)",
          placeholder: "Why is this being rejected?",
          confirm: "Reject",
        },
        payout: {
          title: "Process Payout",
          description:
            "Enter transaction details to mark this payout as complete.",
          txLabel: "Transaction ID (Optional)",
          placeholder: "e.g. tx_123456789",
          confirm: "Mark Paid",
        },
      },
      errors: {},
      status: {
        approved: "Approved",
        rejected: "Rejected",
      },
    },

    /** Blog post management (CRUD, editor) */
    posts: {
      title: "Blog Posts",
      description: "Manage your blog content.",
      create: "Create Post",
      table: {
        empty: "No posts found.",
        deleteConfirm: 'Are you sure you want to delete "{title}"?',
        deleteSuccess: "Post deleted",
        deleteError: "Failed to delete post",
        delete: "Delete",
        edit: "Edit",
        view: "View",
      },
      editor: {
        createTitle: "Create New Post",
        editTitle: "Edit Post",
        description: "Write and publish content for your blog.",
        back: "Back to Posts",
        titleLabel: "Post Title",
        titlePlaceholder: "Enter post title",
        categoryLabel: "Category",
        slugLabel: "Slug",
        draft: "Draft",
        published: "Published",
        slugPlaceholder: "post-url-slug",
        excerptLabel: "Excerpt",
        excerptPlaceholder: "Brief summary for SEO and previews",
        coverImageLabel: "Cover Image URL",
        coverImagePlaceholder: "https://...",
        contentPlaceholder:
          "Start writing your amazing content here (Markdown supported)...",
        categoryPlaceholder: "Select a category",
        noCategory: "No Category",
        saveDraft: "Save Draft",
        updatePublish: "Update & Publish",
        publish: "Publish",
        validationError: "Please fill in title, slug, and content",
        publishSuccess: "Post published successfully!",
        draftSuccess: "Draft saved successfully!",
        saveError: "Failed to save post",
        toolbar: {
          bold: "Bold",
          italic: "Italic",
          unorderedList: "Unordered List",
          orderedList: "Ordered List",
          link: "Link",
          image: "Image",
          codeBlock: "Code Block",
        },
      },
    },

    /** AI-powered legal document generator */
    legal: {
      title: "Legal Generator",
      description: "Generate and manage legal documents using Gemini AI.",
      tabs: {
        refund: "Refund Policy",
        privacy: "Privacy Policy",
        terms: "Terms of Service",
      },
      toasts: {
        saveSuccess: "Document saved successfully",
        saveError: "Failed to save document",
        generateSuccess: "Document Generated",
        generateDesc: "New version of {doc} created with AI.",
        generateError: "Generation Failed",
        generateErrorDesc: "Failed to generate document. Please try again.",
        publishSuccess: "Document Published",
        publishDesc: "{title} is now live.",
        publishError: "Publish Failed",
        publishErrorDesc: "Failed to publish document.",
      },
      editor: {
        lastUpdated: "Version {version} • Last updated {date}",
        noDoc: "No document generated yet",
        generate: "Generate with Gemini",
        publish: "Publish Now",
        viewApi: "View JSON API",
        editorLabel: "Editor",
        autoSave: "Changes are saved automatically on blur.",
        empty:
          "No document generated yet. Click the generate button to create one using AI.",
      },
    },

    /** API analytics dashboard */
    analytics: {
      title: "Analytics Dashboard",
      description: "Real-time API usage and performance metrics.",
      live: "Live",
      charts: {
        requests: "Total Requests",
        count: "Count",
        requestsOverTime: "Requests Over Time",
        topEndpoints: "Top Endpoints",
        noData: "No data available for this period",
      },
      stats: {
        totalRequests: "Total Requests",
        allTime: "All time",
        successRate: "Success Rate",
        healthy: "Healthy",
        needsAttention: "Needs Attention",
        issues: "Issues Detected",
        avgResponseTime: "Avg Response Time",
        fast: "Fast",
        slow: "Slow",
        good: "Good",
        degraded: "Degraded",
        errors: "Error Count",
        failedRequests: "Failed requests",
      },
      table: {
        topUsers: "Top Users",
        rank: "Rank",
        userId: "User ID",
        requests: "Requests",
        noData: "No users found",
        loadError: "Failed to load analytics data",
      },
    },

    /** System health monitoring */
    /** System health monitoring */
    system: {
      title: "System Health",
      description: "Monitor critical system dependencies",
      overallHealth: "Overall Health",
      lastChecked: "Last checked",
      uptime: "Uptime",
      error: "Error:",
      dependencies: {
        database: "Database",
        redis: "Redis Cache",
        paymentProvider: "Payment Provider",
        backgroundJobs: "Background Jobs",
      },
      maintenance: {
        title: "Maintenance Actions",
        resetUsage: "Reset Credit Usage",
        resetUsageDesc: "Manually trigger credit reset for all users.",
        triggerReset: "Trigger Reset",
      },
      systemInfo: {
        title: "System Information",
        version: "Version",
        environment: "Environment",
      },
      failedFetch: "Failed to fetch system health",
      statusMessages: {
        databaseUnreachable: "Database unreachable",
        redisNotConfigured: "Redis not configured (rate limiting disabled)",
        redisStatus: "Redis returned {status}",
        redisUnreachable: "Redis unreachable",
        missingEnvVars: "Missing env vars: {vars}",
        providerActive: "Provider: {provider}",
        qstashNotConfigured: "QStash not configured (cron jobs disabled)",
        qstashKeysMissing: "QStash signing keys not configured",
      },
    },

    /** Support ticket management (admin view) */
    tickets: {
      title: "Support Tickets",
      description: "Manage and respond to user support requests.",
    },

    organizations: {
      title: "Organizations",
      description: "Manage all organizations on the platform.",
      descriptionWithCount:
        "Manage platform organizations and teams ({count} total)",
      searchPlaceholder: "Search organizations...",
      table: {
        empty: "No organizations found.",
        seats: "seats",
        copyId: "Copy ID",
        viewDetails: "View Details",
        deleteConfirmTitle: "Are you absolutely sure?",
        deleteConfirmDesc:
          "This action cannot be undone. This will permanently delete the organization and all associated data, members, and invites.",
        deleteSuccess: "Organization deleted successfully",
        idCopied: "ID copied to clipboard",
        deleteError: "Failed to delete organization",
        created: "Created",
        members: "Members",
        organization: "Organization",
        subscription: "Subscription",
        unknown: "Unknown",
      },
      sheet: {
        title: "Organization Members",
        description: "View all members belonging to this organization.",
        membersList: "Members ({count})",
        empty: "No members found in this organization.",
        fetchError: "Failed to fetch members",
      },
    },

    users: {
      title: "Users",
      description: "Manage platform users and permissions.",
      searchPlaceholder: "Search users...",
      table: {
        joined: "Joined",
        role: "Role",
        subscription: "Subscription",
        empty: "No users found.",
        copyId: "Copy User ID",
        copyIdSuccess: "User ID copied to clipboard",
        impersonate: "Impersonate User",
        impersonateConfirmTitle: "Impersonate User",
        impersonateConfirmDesc: "You are about to sign in as {email}. Proceed?",
        impersonateSuccess: "Impersonation started",
        impersonateError: "Failed to impersonate user",
        unnamedUser: "Unnamed User",
        thisUser: "this user",
        roleMember: "Organization Member",
        roleAdmin: "Organization Admin",
        roleOwner: "Organization Owner",
        roleSuperAdmin: "Super Admin",
        roleSolo: "Solo User",
        deleteUser: "Delete User",
        deleteSuccess: "User deleted successfully",
        deleteError: "Failed to delete user",
        deleteConfirmTitle: "Delete User",
        deleteConfirmDesc:
          "Are you sure you want to permanently delete {email}? This action cannot be undone.",
      },
    },
    waitlist: {
      title: "Waitlist",
      description: "Manage waitlist signups.",
      descriptionWithCount: "Manage waitlist signups ({count} total).",
      table: {
        copy: "Copy",
        copyAll: "Copy All",
        copyAllSuccess: "Copied all emails",
        copySuccess: "Copied email",
        email: "Email",
        empty: "Waitlist is empty",
        remove: "Remove",
        removedSuccess: "Successfully removed",
        removeError: "Failed to remove",
        signedUp: "Signed Up",
        source: "Source",
      },
    },
    Impersonation: {
      banner: "Impersonating: {email}",
      stop: "Stop Impersonating",
      errorSelf: "You cannot impersonate yourself.",
      errorAdmin: "You cannot impersonate another super-admin.",
      stopSuccess: "Impersonation stopped",
      stopError: "Failed to stop impersonation",
      alreadyImpersonating:
        "Already impersonating a user. Stop the current session first.",
      targetUserNotFound: "Target user not found",
      startError: "Failed to start impersonation",
      noActiveSession: "No active impersonation session",
      userNoLongerExists: "Impersonated user no longer exists",
      fetchProfileError: "Failed to fetch impersonated user profile",
      fetchAuthUserError: "Failed to fetch impersonated auth user",
      superAdminRequired: "Super-admin access required",
    },
    serverActions: {
      adminRequired: "Super-admin access required",
      deleteOrgError: "Failed to delete organization",
      invalidRequest: "Invalid request",
      fetchConversationsError: "Failed to fetch conversations",
      conversationNotFound: "Conversation not found",
      fetchUsersError: "Failed to fetch users",
      cannotDeleteSelf: "You cannot delete your own account",
      deleteUserError: "Failed to delete user",
      fetchOrgsError: "Failed to fetch organizations",
      orgNotFound: "Organization not found",
      fetchAppsError: "Failed to fetch applications",
      affiliateNotFound: "Affiliate not found",
      approveAffiliateError: "Failed to approve affiliate",
      rejectAffiliateError: "Failed to reject affiliate",
      fetchPayoutsError: "Failed to fetch payouts",
      processPayoutError: "Failed to process payout",
      fetchHealthError: "Failed to fetch system health",
      qstashNotConfigured: "QStash not configured",
      qstashError: "QStash error: {status}",
      resetUsageError: "Failed to trigger usage reset",
      fetchApiStatsError: "Failed to fetch API usage stats",
      fetchConversationError: "Failed to fetch conversation",
      updateConversationError: "Failed to update conversation",
      invalidStatus: "Invalid status. Must be: active, resolved, or escalated",
      messageContentRequired: "Message content is required",
      sendReplyError: "Failed to send reply",
      fetchTicketsError: "Failed to fetch support tickets",
      fetchPostsError: "Failed to fetch posts",
      createPostError: "Failed to create post",
      fetchPostError: "Failed to fetch post",
      updatePostError: "Failed to update post",
      deletePostError: "Failed to delete post",
      fetchCategoriesError: "Failed to fetch categories",
      createCategoryError: "Failed to create category",
      categoryNotFound: "Category not found",
      internalServerError: "Internal server error",
      documentIdRequired: "Document ID required",
      invalidDocumentId: "Invalid document ID",
      fetchLegalDocsError: "Failed to fetch legal documents",
      invalidDocType: "Invalid document type",
      generateDocError: "Failed to generate document",
      fetchWebhookLogsError: "Failed to fetch webhook logs",
      fetchWebhookStatsError: "Failed to fetch webhook stats",
      webhookNotFound: "Webhook log not found",
      retryFailedOnly: "Only failed webhooks can be retried",
      unknownProvider: "Unknown provider: {provider}",
      retryError: "Retry failed",
      retryWebhookError: "Failed to retry webhook",
    },
  },
} as const;

export default messages;
