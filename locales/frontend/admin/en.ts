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
      title: "Admin Dashboard",
      description: "Welcome to the admin area.",
    },
    nav: {
      menu: "Admin Menu",
      posts: "Blog Posts",
      blogCategories: "Blog Categories",
      affiliates: "Affiliates",
      conversations: "AI Conversations",
      tickets: "Support Tickets",
      analytics: "Analytics",
      system: "System Status",
      legal: "Legal Documents",
      knowledgeBase: "Knowledge Base",
      waitlist: "Waitlist",
      contacts: "Contact Submissions",
      users: "Users",
      organizations: "Organizations",
      webhooks: "Webhooks",
    },

    /** Blog category management */
    blogCategories: {
      title: "Blog Categories",
      description: "Organize your blog posts with categories.",
      create: "New Category",
      table: {
        icon: "Icon",
        name: "Name",
        slug: "Slug",
        date: "Created",
        actions: "Actions",
        empty: "No categories yet. Create your first one.",
        edit: "Edit category",
        delete: "Delete category",
        deleteConfirm: 'Are you sure you want to delete "{name}"?',
        deleteSuccess: "Category deleted",
        deleteError: "Failed to delete category",
      },
      dialog: {
        createTitle: "Create Category",
        editTitle: "Edit Category",
        createDescription: "Add a new category to organize your blog posts.",
        editDescription: "Update the category details.",
        nameLabel: "Name",
        namePlaceholder: "e.g. Technology",
        slugLabel: "Slug",
        slugPlaceholder: "e.g. technology",
        iconLabel: "Icon (emoji)",
        iconPlaceholder: "e.g. 🚀",
        iconPreview: "Preview",
        cancel: "Cancel",
        createBtn: "Create",
        update: "Update",
        validationError: "Name and slug are required.",
        createSuccess: "Category created!",
        updateSuccess: "Category updated!",
        saveError: "Failed to save category",
      },
    },

    /** AI conversation monitoring panel */
    conversations: {
      title: "AI Conversations",
      description:
        "Monitor and manage user conversations with the AI support assistant",
      stats: {
        total: "Total Conversations",
        fromSupport: "From support tickets",
        active: "Active",
        live: "Live",
        resolved: "Resolved",
        done: "Done",
        escalated: "Escalated",
        actionReq: "Action Req",
      },
      panel: {
        selectTitle: "Select a Conversation",
        selectDesc: "Choose a conversation from the list to view details",
        unknownUser: "Unknown User",
        aiConversation: "AI Conversation",
        justNow: "Just now",
        loadError: "Failed to load conversation",
        sendError: "Failed to send message",
        inputPlaceholder: "Type your message...",
        noSelection: "Select a conversation to view",
        online: "Online",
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
      statusSuccess: "Status updated",
      statusError: "Failed to update status",
      editor: {
        titleLabel: "Title",
        titlePlaceholder: "e.g. How to create an account",
        contentLabel: "Content",
        categoryLabel: "Category",
        activeLabel: "Active",
        createSuccess: "Document created successfully",
        updateSuccess: "Document updated successfully",
        saveError: "Failed to save document",
        cancel: "Cancel",
        create: "Create",
        update: "Update",
        save: "Save",
        createTitle: "New Document",
        editTitle: "Edit Document",
        createDescription: "Create a new entry for the knowledge base.",
        editDescription: "Update document content and settings.",
        write: "Write",
        preview: "Preview",
        noContent: "No content to preview",
        aiHint:
          "The AI will use this content to answer user questions. Be detailed and accurate.",
      },
      empty: {
        title: "No documents found",
        searchDescription: "Try adjusting your search terms",
        createDescription: "Get started by adding a new document",
        action: "Create your first document",
      },
    },

    /** Contact form submissions management */
    contacts: {
      title: "Contact Submissions",
      description: "Manage incoming inquiries ({count} total)",
      metaTitle: "Contact Submissions | Admin",
      metaDescription: "Manage incoming contact form messages",
      table: {
        status: "Status",
        sender: "Sender",
        subject: "Subject",
        date: "Date",
        actions: "Actions",
        copyAll: "Copy All Emails",
        empty: {
          title: "No messages yet",
          description:
            "New contact form submissions will appear here. Check back later!",
        },
        viewDetails: "View Details",
        delete: "Delete",
        copySuccess: "Email copied!",
        copyAllSuccess: "Copied {count} emails",
        deleteConfirm: "Are you sure you want to delete this submission?",
        deleteSuccess: "Submission deleted",
        deleteError: "Failed to delete",
      },
      sheet: {
        replyViaEmail: "Reply via Email",
        sender: "Sender",
        message: "Message",
        adminControls: "Admin Controls",
        status: "Status",
        internalNotes: "Internal Notes",
        notesPlaceholder: "Add private notes here...",
        cancel: "Cancel",
        save: "Save Changes",
        updateSuccess: "Submission updated",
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
          user: "User",
          code: "Code",
          note: "Note",
          date: "Date",
          actions: "Actions",
        },
        toast: {
          approved: "Affiliate approved successfully",
          rejected: "Affiliate rejected",
          error: "Failed to update application",
        },
      },
      payouts: {
        title: "Payout Requests",
        description: "Process pending payout requests.",
        empty: "No pending payouts found.",
        table: {
          affiliate: "Affiliate",
          amount: "Amount",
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
          user: "User",
          code: "Code",
          status: "Status",
          created: "Joined",
        },
      },
      modals: {
        approve: {
          title: "Approve Affiliate",
          description: "Set the commission rate for this affiliate.",
          rateLabel: "Commission Rate (%)",
          cancel: "Cancel",
          confirm: "Approve",
        },
        reject: {
          title: "Reject Application",
          description: "Are you sure you want to reject this application?",
          reasonLabel: "Reason (Optional)",
          placeholder: "Why is this being rejected?",
          cancel: "Cancel",
          confirm: "Reject",
        },
        payout: {
          title: "Process Payout",
          description:
            "Enter transaction details to mark this payout as complete.",
          txLabel: "Transaction ID (Optional)",
          placeholder: "e.g. tx_123456789",
          cancel: "Cancel",
          confirm: "Mark Paid",
        },
      },
      errors: {
        generic: "Something went wrong. Please try again.",
      },
    },

    /** Blog post management (CRUD, editor) */
    posts: {
      title: "Blog Posts",
      description: "Manage your blog content.",
      create: "Create Post",
      table: {
        title: "Title",
        slug: "Slug",
        status: "Status",
        date: "Date",
        actions: "Actions",
        empty: "No posts found.",
        published: "Published",
        draft: "Draft",
        deleteConfirm: 'Are you sure you want to delete "{title}"?',
        deleteSuccess: "Post deleted",
        deleteError: "Failed to delete post",
      },
      editor: {
        createTitle: "Create New Post",
        editTitle: "Edit Post",
        description: "Write and publish content for your blog.",
        back: "Back to Posts",
        titleLabel: "Post Title",
        titlePlaceholder: "Enter post title",
        slugLabel: "Slug",
        excerptLabel: "Excerpt",
        excerptPlaceholder: "Brief summary for SEO and previews",
        coverImageLabel: "Cover Image URL",
        contentPlaceholder:
          "Start writing your amazing content here (Markdown supported)...",
        published: "Published",
        draft: "Draft",
        saveDraft: "Save Draft",
        updatePublish: "Update & Publish",
        publish: "Publish",
        validationError: "Please fill in title, slug, and content",
        publishSuccess: "Post published successfully!",
        draftSuccess: "Draft saved successfully!",
        saveError: "Failed to save post",
      },
    },

    /** AI-powered legal document generator */
    legal: {
      title: "Legal Generator",
      description: "Generate and manage legal documents using Gemini AI.",
      tabs: {
        privacy: "Privacy Policy",
        terms: "Terms of Service",
        cookie: "Cookie Policy",
        refund: "Refund Policy",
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
        published: "Published",
        draft: "Draft",
        generate: "Generate with Gemini",
        publish: "Publish Now",
        viewApi: "View JSON API",
        editorLabel: "Editor",
        autoSave: "Changes are saved automatically on blur.",
        previewLabel: "Preview",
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
    system: {
      title: "System Status",
      description: "Monitor critical system dependencies",
      refresh: "Refresh",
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
        organization: "Organization",
        owner: "Owner",
        subscription: "Subscription",
        members: "Members",
        created: "Created",
        actions: "Actions",
        empty: "No organizations found.",
        seats: "seats",
        copyId: "Copy ID",
        viewDetails: "View Details",
        delete: "Delete Organization",
        deleteConfirmTitle: "Are you absolutely sure?",
        deleteConfirmDesc:
          "This action cannot be undone. This will permanently delete the organization and all associated data, members, and invites.",
        cancel: "Cancel",
        deleting: "Deleting...",
        deleteSuccess: "Organization deleted successfully",
        deleteError: "Failed to delete organization",
        idCopied: "ID copied to clipboard",
        unknown: "Unknown",
        na: "N/A",
      },
      sheet: {
        title: "Organization Members",
        description: "View all members belonging to this organization.",
        membersList: "Members ({count})",
        empty: "No members found in this organization.",
        fetchError: "Failed to fetch members",
        loadError: "Failed to load organization details",
        unknownUser: "Unknown User",
      },
    },

    users: {
      title: "Users",
      description: "Manage platform users and permissions.",
      searchPlaceholder: "Search users...",
      table: {
        user: "User",
        subscription: "Subscription",
        joined: "Joined",
        actions: "Actions",
        empty: "No users found.",
        copyId: "Copy User ID",
        copyIdSuccess: "User ID copied to clipboard",
        impersonate: "Impersonate User",
        impersonateConfirmTitle: "Impersonate User",
        impersonateConfirmDesc: "You are about to sign in as {email}. Proceed?",
        impersonateSuccess: "Impersonation started",
        impersonateError: "Failed to impersonate user",
        cancel: "Cancel",
        confirm: "Confirm",
      },
    },
  },
  Impersonation: {
    banner: "⚠️ Impersonating: {email}",
    stop: "Stop Impersonating",
    tableAction: "Impersonate user",
    dialogTitle: "Start Impersonation?",
    dialogDesc:
      "You will see the dashboard as {email}. This session is logged and expires in 1 hour.",
    confirm: "Impersonate",
    cancel: "Cancel",
    errorSelf: "You cannot impersonate yourself.",
    errorAdmin: "You cannot impersonate another super-admin.",
    stopSuccess: "Impersonation stopped",
    stopError: "Failed to stop impersonation",
  },
} as const;

export default messages;
