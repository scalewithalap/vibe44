/**
 * =============================================================================
 * FRONTEND LOCALE — Dashboard (en)
 * =============================================================================
 *
 * This module contains translations for the authenticated user dashboard:
 * - Organization Settings (Organization)
 * - Project Management (Dashboard.Projects)
 * - Sales & Analytics (Dashboard.RecentSales)
 * - User Settings (Dashboard.Settings)
 * - API Keys (Dashboard.ApiKeys)
 * - Affiliate Program (Dashboard.Affiliate)
 * - Billing & Checkout (Billing, Checkout)
 * - UI Components (Dashboard.Components)
 *
 * @module locales/frontend/dashboard/en
 * =============================================================================
 */

const messages = {
  Organization: {
    switcher: {
      label: "Switch Organization",
      placeholder: "Search team...",
      empty: "No organization found.",
      personal: "Personal Account",
      teams: "Teams",
      switched: "Switched organization",
      switchedPersonal: "Switched to personal account",
      switchFailed: "Failed to switch organization",
      create: "Create Organization",
    },
    members: {
      roles: {
        owner: "Owner",
        admin: "Admin",
        member: "Member",
      },
      toasts: {
        roleUpdated: "Role updated to {role}",
        roleUpdateFailed: "Failed to update role",
        memberRemoved: "{name} has been removed",
        removeFailed: "Failed to remove member",
      },
      you: "(you)",
      actions: "Actions",
      makeAdmin: "Make Admin",
      makeMember: "Make Member",
      removeFromTeam: "Remove from team",
      empty: "No team members yet. Invite someone to get started.",
      title: "Team Members",
      description: "Manage your team members and their roles.",
      invite: "Invite Member",
    },
    invite: {
      title: "Invite Member",
      description: "Invite a new member to your organization.",
      emailLabel: "Email",
      emailPlaceholder: "colleague@example.com",
      roleLabel: "Role",
      rolePlaceholder: "Select a role",
      roleMember: "Member",
      roleAdmin: "Admin",
      adminDescription: "Admins can manage billing and team members.",
      cancel: "Cancel",
      submit: "Send Invitation",
      validEmail: "Please enter a valid email address",
      configError: "Invite handler not configured",
      inviteFailed: "Failed to send invitation",
      invited: "Invitation sent successfully",
    },
    create: {
      title: "Create Organization",
      description:
        "Add a new organization to manage projects and team members.",
      nameLabel: "Organization Name",
      namePlaceholder: "Acme Corp.",
      slugLabel: "URL Slug",
      slugPlaceholder: "acme-corp",
      uploadLogo: "Upload Logo",
      logoHelp: "Recommended size 256x256px.",
      submit: "Create Organization",
      submitting: "Creating...",
      created: "Organization created!",
      createFailed: "Failed to create organization",
      genericError: "An unexpected error occurred. Please try again.",
      validation: {
        nameMin: "Organization name must be at least 2 characters.",
        slugMin: "Slug must be at least 2 characters.",
        slugRegex:
          "Slug can only contain lowercase letters, numbers, and hyphens.",
      },
    },
    inviteCard: {
      title: "Team Invitation",
      description: "You have been invited to join <bold>{orgName}</bold>",
      joiningAs: "Joining as",
      loginPrompt: "Please log in or sign up to accept this invitation.",
      login: "Log In",
      signup: "Sign Up",
      accept: "Accept",
      decline: "Decline",
      alert: "Accept logic to be implemented",
    },
    emptyState: {
      title: "No Organizations.",
      description: "Create or join an organization to get started.",
      descriptionPro:
        "Organizations are a Pro feature. Upgrade to unlock team collaboration.",
      upgrade: "Upgrade to Pro",
    },
    dashboard: {
      title: "Organization",
      description: "Manage your team members and permissions.",
      invite: "Invite Member",
      membersTitle: "Team Members",
      membersDescription:
        "{count, plural, =0 {No members} one {1 member} other {# members}} in your organization",
      membersEmpty: "No members yet",
      membersEmptyDesc: "Invite team members to get started",
      searchPlaceholder: "Search members...",
      invitesTitle: "Pending Invites",
      invitesDescription:
        "Invitations sent to users that haven't been accepted yet.",
      revoke: "Revoke",
      invitesEmpty: "No pending invitations.",
      invitedTime: "Invited {time}",
      toasts: {
        impersonateConfirmDesc: "You are about to sign in as {email}. Proceed?",
        ownerRoleError: "Cannot assign owner role. Transfer ownership instead.",
        roleUpdateFailed: "Failed to update role",
        roleUpdated: "Role updated successfully",
        removeFailed: "Failed to remove member",
        memberRemoved: "Member removed",
        revokeFailed: "Failed to revoke invitation",
        revoked: "Invitation revoked",
        inviteFailed: "Failed to send invitation",
        invited: "Invitation sent to {email}",
      },
      relativeTime: {
        today: "today",
        yesterday: "yesterday",
        daysAgo: "{days} days ago",
      },
    },
    settings: {
      pageTitle: "Organization Settings",
      noOrgSelected: "No Organization Selected",
      noOrgDescription:
        "Please select or create an organization from the sidebar to manage settings.",
      loadError: "Failed to load organization details",
      tabs: {
        general: "General",
        members: "Members",
        billing: "Billing",
        profile: "Profile",
        security: "Security",
        notifications: "Notifications",
        developer: "Developer",
        activity: "Activity",
      },
      general: {
        identityTitle: "Organization Identity",
        identityDescription: "Manage your organization's logo and name.",
        nameLabel: "Organization Name",
        slugLabel: "URL Slug",
        slugHelp: "Slug cannot be changed after creation.",
        save: "Save Changes",
        saving: "Saving...",
        dangerZone: "Danger Zone",
        deleteWarning:
          "Deleting this organization is irreversible. All projects and data will be lost.",
        delete: "Delete Organization",
        deleteConfirmTitle: 'Delete "{name}"?',
        deleteConfirmDescription:
          "This action cannot be undone. This will permanently delete your organization, all members will lose access, and all associated data will be removed from our servers.",
        deleteConfirm: "Yes, delete organization",
        deleting: "Deleting...",
        cancel: "Cancel",
        toasts: {
          updated: "Organization updated successfully",
          updateFailed: "Failed to update organization",
          deleted: "Organization deleted",
          deleteFailed: "Failed to delete organization",
          genericError: "An unexpected error occurred",
        },
      },
      members: {
        title: "Team Members",
        description:
          "Manage who has access to this organization. ({count} members)",
        empty: "No members found.",
        makeAdmin: "Make Admin",
        makeMember: "Make Member",
        remove: "Remove",
        you: "You",
        roles: {
          owner: "Owner",
          admin: "Admin",
          member: "Member",
        },
        toasts: {
          removed: "Member removed",
          removeFailed: "Failed to remove member",
          roleUpdated: "Role updated",
          roleFailed: "Failed to update role",
          genericError: "An unexpected error occurred",
        },
      },
      billing: {
        title: "Subscription & Billing",
        description: "Manage your plan, payment methods, and view invoices.",
        portalTitle: "Billing Portal",
        portalDescription:
          "Update payment method, view invoices, and manage your subscription.",
        openPortal: "Open Billing Portal",
        opening: "Opening...",
        footer:
          "The billing portal is powered by Stripe. You can securely update your payment method, download invoices, and cancel your subscription at any time.",
        toasts: {
          openFailed: "Failed to open billing portal",
        },
      },
    },
    inviteSubject: "You've been invited to join {orgName}",
    inviteTitle: "You've Been Invited!",
    inviteBody:
      "<strong>{inviterName}</strong> has invited you to join <strong>{orgName}</strong>.",
    defaultInviter: "A team member",
    inviteClick: "Click the button below to accept the invitation:",
    acceptInvite: "Accept Invitation",
    inviteExpiry: "This invitation expires in 7 days.",
    createAccountHint:
      "If you don't have an account, you'll be able to create one.",
    errors: {
      disabled: "Organizations are disabled",
      upgradeRequired:
        "Upgrade to Pro plan to create organizations with team members",
      adminRequired: "Admin access required",
      ownerOnly: "Only the owner can delete this organization",
      notMember: "Not a member of this organization",
      memberNotFound: "Member not found",
      cannotChangeOwner: "Cannot change owner's role",
      cannotRemoveOwner: "Cannot remove organization owner",
      ownerCannotLeave:
        "Owner cannot leave. Transfer ownership or delete the organization.",
      memberLimitReached:
        "Member limit reached ({limit}). Upgrade to add more.",
      alreadyMember: "User is already a member",
      invitePending: "Invitation already pending for this email",
      inviteNotFound: "Invitation not found",
      inviteStatus: "Invitation has been {status}",
      inviteExpired: "Invitation has expired",
      inviteEmailMismatch:
        "This invitation was sent to {email}. Please sign in with that email.",
      memberCapacityReached: "Organization is at member capacity",
      signInRequired: "Please sign in or create an account first",
    },
  },
  Dashboard: {
    Analytics: {
      title: "Analytics",
      description: "Detailed performance metrics and insights",
    },
    Overview: {
      title: "Dashboard",
      description:
        "Overview of your business performance metrics and insights.",
    },
    serverActions: {
      metrics: {
        revenue: "Revenue",
        activity: "Activity",
        transactions: "Transactions",
        avgOrder: "Avg. Order",
      },
      sales: {
        subscription: "Subscription",
        unknown: "Unknown",
        status: {
          success: "Success",
          processing: "Processing",
          failed: "Failed",
        },
      },
      days: {
        sun: "Sun",
        mon: "Mon",
        tue: "Tue",
        wed: "Wed",
        thu: "Thu",
        fri: "Fri",
        sat: "Sat",
      },
    },
    Projects: {
      title: "Projects",
      description: "Manage and organize your projects.",
      newProject: "New Project",
      createTitle: "Create Project",
      createDesc: "Add a new project to your workspace.",
      editTitle: "Edit Project",
      editDesc: "Update project details.",
      placeholders: {
        name: "Project Name",
        desc: "Project Description",
        search: "Search projects...",
      },
      buttons: {
        create: "Create Project",
        save: "Save Changes",
        edit: "Edit",
        delete: "Delete",
        cancel: "Cancel",
      },
      toasts: {
        created: "Project created successfully",
        deleted: "Project deleted",
        updated: "Project updated",
        titleRequired: "Title is required",
        createFailed: "Failed to create project",
        deleteFailed: "Failed to delete project",
        updateFailed: "Failed to update project",
        genericError: "Something went wrong",
      },
      empty: "No projects found",
      emptySearch: "No projects match your search",
      openMenu: "Open menu",
      created: "Created {date}",
      updated: "Updated {date}",
      time: {
        justNow: "Just now",
        minutesAgo: "{count}m ago",
        hoursAgo: "{count}h ago",
        daysAgo: "{count}d ago",
        unknown: "Unknown",
      },
    },
    RecentSales: {
      title: "Best Selling Products",
      description: "You made {count} sales this month.",
      viewAll: "View All",
      noSalesTitle: "No recent sales",
      noSalesDescription:
        "You haven't made any sales yet. Transactions will appear here once they occur.",
      headers: {
        product: "Product",
        category: "Category",
        stock: "Stock",
        trend: "Trend",
        price: "Price",
        date: "Date",
      },
      stockStatus: {
        inStock: "In Stock",
        lowStock: "Low Stock",
        outOfStock: "Out of Stock",
        unknown: "Unknown",
      },
      categoryFallback: "General",
      altAvatar: "Avatar",
    },
    Settings: {
      title: "Settings",
      description:
        "Manage your personal details, subscription plan, and security preferences.",
      deleteAccount: {
        title: "Delete Account",
        description:
          "This action cannot be undone. This will permanently delete your account and remove your data from our servers.",
        button: "Delete Account",
        confirmPlaceholder: 'Type "{email}" to confirm',
        dangerZoneTitle: "Danger Zone",
        dangerZoneDesc: "Permanent Actions",
      },
      profile: {
        title: "Profile",
        desc: "Publically Available Information",
        fullName: "Full Name",
        bio: "Bio",
        bioDesc: "Tell us a little about yourself.",
        save: "Save Changes",
        saving: "Saving...",
        placeholders: {
          username: "vibecoder",
          bio: "I code things.",
        },
        avatar: {
          uploadNew: "Upload new",
          uploading: "Uploading...",
          remove: "Remove",
          helper: "JPG, PNG, WebP, or GIF. 5MB max.",
          toasts: {
            invalidType: "Invalid file type. Use JPEG, PNG, WebP, or GIF.",
            tooLarge: "File too large. Maximum 5MB for avatars.",
            updated: "Avatar updated successfully",
            uploadFailed: "Failed to upload avatar",
            removed: "Avatar removed",
            removeFailed: "Failed to remove avatar",
          },
        },
      },
      otherInfo: {
        title: "Other Info",
        desc: "Unchangeable Information",
        email: "Email",
        emailDesc: "Email cannot be changed manually.",
        emailProvider: "Email",
        signedInVia: "Signed in via",
        preferences: "Your Preferences",
        experience: "Experience",
        usage: "Usage",
        goals: "Goals",
      },
      toasts: {
        profileUpdated: "Profile updated successfully",
        updateFailed: "Failed to update profile",
        genericError: "Something went wrong",
        emailMismatch: "Email confirmation does not match",
        accountDeleted: "Account deleted. Redirecting...",
        deleteFailed: "Failed to delete account",
      },
      Notifications: {
        title: "Email Preferences",
        subtitle: "Notifications & Alerts",
        security: {
          title: "Security Emails",
          description: "Important alerts about your account security.",
        },
        marketing: {
          title: "Marketing Emails",
          description:
            "Receive emails about new products, features, and offers.",
        },
        updates: {
          title: "Product Updates",
          description:
            "Stay up to date with the latest features and improvements.",
        },
        digest: {
          title: "Weekly Digest",
          description: "Get a weekly summary of your activity.",
        },
        toasts: {
          updateFailed: "Failed to update preferences",
        },
      },
    },
    ApiKeys: {
      cardTitle: "API Keys",
      cardDesc: "Developer Access",
      title: "API Key Created",
      yourKey: "Your API Key",
      createTitle: "Create API Key",
      createDesc: "Give your key a descriptive name.",
      placeholder: "e.g., Production Backend",
      copyKeyDesc: "Copy your key now. You won't see it again!",
      empty: {
        title: "No API keys yet",
        desc: "Create one to get started",
      },
      buttons: {
        createNew: "Create New Key",
        done: "Done",
        cancel: "Cancel",
        create: "Create Key",
      },
      toasts: {
        copied: "Copied to clipboard",
        revoked: "API key revoked",
        created: "API key created!",
        deleteFailed: "Failed to delete key",
        createFailed: "Failed to create key",
        nameRequired: "Please enter a name for the key",
        genericError: "Something went wrong",
      },
      keyNameLabel: "Key Name",
    },
    Affiliate: {
      dashboard: {
        title: "Affiliate Dashboard",
        description: "Track your referrals and earnings",
      },
      referralLink: "Your Referral Link",
      referralDesc: "Share this link to earn commissions on referrals",
      copyToast: "Link copied to clipboard!",
      payoutHistory: "Payout History",
      stats: {
        totalClicks: "Total Clicks",
        conversions: "Conversions",
        conversionRate: "{rate}% conversion rate",
        totalEarnings: "Total Earnings",
        pendingEarnings: "Pending Earnings",
        readyForPayout: "Ready for payout",
        minPayout: "Min ${amount} for payout",
      },
      payoutDesc: "Your commission payment history",
      payoutEmpty: "No payouts yet. Start referring to earn commissions!",
      table: {
        date: "Date",
        amount: "Amount",
        status: "Status",
      },
      application: {
        underReview: "Application Under Review",
        programTitle: "Affiliate Program",
        reviewDesc:
          "We're reviewing your application. We'll get back to you shortly.",
        rejectedDesc: "Your application was not approved.",
        programDesc:
          "Organizations are better with friends. Refer details and earn 20% commission.",
        benefits: {
          commission: "20% Recurring Commission",
          payouts: "Reliable Monthly Payouts",
          analytics: "Real-time Analytics",
        },
        buttons: {
          reapply: "Re-apply",
          join: "Join Affiliate Program",
        },
        toasts: {
          submitted: "Application submitted successfully!",
        },
      },
      errors: {
        pending: "Application already pending",
        alreadyApproved: "Already an approved affiliate",
        notApproved: "Not an approved affiliate",
        minPayout: "Minimum payout is $50",
      },
    },
    Components: {
      datePicker: {
        pickDate: "Pick a date",
      },
      chart: {
        loading: "Loading chart...",
      },
    },
  },
  Checkout: {
    guest: {
      title: "Complete your purchase",
      description:
        "Enter your details to create an account and proceed to checkout.",
      labels: {
        name: "Full Name",
        email: "Email",
      },
      placeholders: {
        name: "John Doe",
        email: "john@example.com",
      },
      disclaimer:
        "We'll create a secure account for you. You'll receive an email to set your password after checkout.",
      submit: "Proceed to Payment",
      processing: "Processing...",
      loginLink: "Already have an account? Log in",
      errors: {
        exists: "Account already exists. Please log in.",
      },
    },
    success: {
      title: "Welcome to {planName}!",
      description:
        "Your payment was successful and your account has been upgraded. You now have full access to all {planName} features.",
      guest: {
        title: "Check your email",
        description:
          "We've sent a password reset link to your email. Please set your password to access your account dashboard securely.",
      },
      actions: {
        dashboard: "Go to Dashboard",
        receipt: "View Receipt",
      },
    },
  },
  Billing: {
    title: "Billing",
    description: "Manage your subscription, payment methods, and invoices.",
    actions: {
      cancel: "Cancel Subscription",
      upgrade: "Upgrade Plan",
      managePayment: "Manage Payment Methods",
      openingPortal: "Opening Portal...",
      download: "Download",
      filter: "Filter",
    },
    cancelModal: {
      title: "Are you sure?",
      description:
        "Your subscription will remain active until the end of your current billing period. After that, you'll be downgraded to the Free plan.",
      confirm: "Yes, Cancel",
      cancel: "Keep Subscription",
    },
    status: {
      canceling: "Canceling",
      active: "Active",
      pastDue: "Past Due",
      unpaid: "Unpaid",
      expiringBanner:
        "Your subscription ends on {date}. You'll be downgraded to the Free plan after this date.",
    },
    overview: {
      title: "Subscription Overview",
      currentPlan: "Current Plan",
      planDesc: "You are on the <bold>{plan}</bold> Plan.",
      nextBilling: "Next billing date: <mono>{date}</mono>.",
    },
    usage: {
      title: "Usage Limits",
      apiCalls: "API Calls/day",
      storage: "Storage",
    },
    history: {
      title: "Billing History",
      table: {
        date: "Date",
        desc: "Description",
        amount: "Amount",
        status: "Status",
        invoice: "Invoice",
      },
      empty: "No invoices yet",
    },
    paymentMethod: {
      title: "Payment Method",
      debit: "DEBIT",
    },
    empty: {
      title: "No billing data",
      description: "Please contact support if you believe this is an error.",
    },
    toasts: {
      cancelSuccess: "Subscription cancelled successfully",
      cancelFailed: "Failed to cancel subscription",
      openPortalFailed: "Failed to open billing portal",
      loadFailed: "Failed to load billing data",
      downloading: "Downloading invoice {id}...",
      filterComingSoon: "Filter coming soon",
      genericError: "Something went wrong",
    },
  },
  Security: {
    Mfa: {
      title: "Two-Factor Authentication",
      descriptionEnabled:
        "Your account is protected with TOTP-based two-factor authentication.",
      descriptionDisabled:
        "Add an extra layer of security with an authenticator app.",
      active: "Active",
      buttons: {
        enable: "Enable MFA",
        disable: "Disable",
        disabling: "Disabling...",
        verify: "Verify & Enable",
        verifying: "Verifying...",
        cancel: "Cancel",
      },
      enrollment: {
        title: "Enable Two-Factor Authentication",
        description:
          "Scan the QR code below with your authenticator app, then enter the 6-digit code to verify.",
        manualEntry: "Can't scan? Enter this secret manually:",
        enterCode: "Enter the 6-digit code from your app:",
      },
      disableDialog: {
        title: "Disable Two-Factor Authentication?",
        description:
          "This will remove the extra security layer from your account. You can re-enable it at any time.",
      },
      toasts: {
        enrollStartFailed: "Failed to start MFA enrollment",
        enabled: "MFA enabled successfully!",
        invalidCode: "Invalid verification code",
        disableFailed: "Failed to disable MFA",
        disabled: "MFA has been disabled",
      },
    },
    Passkeys: {
      title: "Passkeys",
      description:
        "Sign in with biometrics, security keys, or your device's built-in authenticator.",
      buttons: {
        add: "Add Passkey",
        registering: "Registering...",
        remove: "Remove Passkey",
        removing: "Removing...",
        cancel: "Cancel",
      },
      empty: {
        title: "No passkeys registered yet.",
        description: "Add a passkey to enable passwordless sign-in.",
      },
      list: {
        unnamed: "Unnamed passkey",
        added: "Added {date}",
        lastUsed: "Last used {date}",
        neverUsed: "Never used",
        renameTitle: "Rename",
        deleteTitle: "Delete",
      },
      deleteDialog: {
        title: "Remove Passkey?",
        description:
          'Remove "{name}"? You won\'t be able to use it to sign in anymore.',
      },
      toasts: {
        registered: "Passkey registered successfully!",
        registerFailed: "Failed to register passkey",
        removed: "Passkey removed",
        removeFailed: "Failed to delete passkey",
        renamed: "Passkey renamed",
        renameFailed: "Failed to rename",
      },
    },
    ActivityLogs: {
      title: "Activity Logs",
      subtitle: "Security & Events",
      empty: {
        title: "No activity yet",
        description: "Your recent actions will appear here",
      },
      status: {
        warning: "Warning",
        success: "Success",
      },
      time: {
        justNow: "Just now",
        minsAgo: "{count} mins ago",
        hoursAgo: "{count} hours ago",
        daysAgo: "{count} days ago",
      },
    },
  },
} as const;

export default messages;
