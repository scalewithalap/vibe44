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
      actions: "Actions",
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
      makeAdmin: "Make Admin",
      makeMember: "Make Member",
      removeFromTeam: "Remove from team",
      empty: "No team members yet. Invite someone to get started.",
      description: "Manage your team members and their roles.",
    },
    invite: {
      title: "Invite Member",
      description: "Invite a new member to your organization.",
      emailPlaceholder: "colleague@example.com",
      roleLabel: "Role",
      rolePlaceholder: "Select a role",
      adminDescription: "Admins can manage billing and team members.",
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
      slugLabel: "Organization URL",
      slugPlaceholder: "acme-corp",
      uploadLogo: "Upload Logo",
      logoHelp: "Recommended size 256x256px.",
      submit: "Create Organization",
      submitting: "Creating...",
      created: "Organization created!",
      createFailed: "Failed to create organization",
      genericError: "Something went wrong. Please try again.",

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
      accept: "Accept",
      accepting: "Accepting...",
      accepted: "Invitation accepted",
      acceptFailed: "Failed to accept invitation",
      decline: "Decline",
    },
    emptyState: {
      title: "No Organizations.",
      description: "Create or join an organization to get started.",
      upgrade: "Upgrade to Pro",
      descriptionPro:
        "Organizations are a Pro feature. Upgrade to unlock team collaboration.",
    },
    dashboard: {
      title: "Organization Dashboard",
      description: "Manage your team members and permissions.",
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
    },
    settings: {
      pageTitle: "Organization Settings",
      noOrgSelected: "No Organization Selected",
      noOrgDescription:
        "Please select or create an organization from the sidebar to manage settings.",

      tabs: {
        profile: "Profile",
        developer: "Developer",
        activity: "Activity",
      },
      general: {
        identityTitle: "Organization Identity",
        identityDescription: "Manage your organization's logo and name.",
        nameLabel: "Organization Name",
        slugLabel: "Organization URL",
        slugHelp: "Organization URL cannot be changed after creation.",
        dangerZone: "Danger Zone",
        deleteWarning:
          "This action cannot be undone. This will permanently delete your organization, all members will lose access, and all associated data will be removed from our servers.",
        deleteConfirmTitle: 'Delete "{name}"?',
        deleteConfirmDescription:
          "This action cannot be undone. This will permanently delete your organization, all members will lose access, and all associated data will be removed from our servers.",
        deleteConfirm: "Yes, delete organization",
        deleteConfirmTypeToConfirm:
          'Please type "<bold>{name}</bold>" to confirm.',
        deleting: "Deleting...",
        toasts: {
          updated: "Organization updated successfully",
          updateFailed: "Failed to update organization",
          deleted: "Organization deleted",
          deleteFailed: "Failed to delete organization",
        },
        save: "Save Changes",
        cancel: "Cancel",
      },
      members: {
        title: "Members",
        you: "(you)",
        description:
          "Manage who has access to this organization. ({count} members)",
        empty: "No members found.",
        makeAdmin: "Make Admin",
        makeMember: "Make Member",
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
      ownerOnly: "Only the owner can delete this organization",
      notMember: "Not a member of this organization",
      cannotChangeOwner: "Cannot change owner's role",
      cannotRemoveOwner: "Cannot remove organization owner",
      ownerCannotLeave:
        "Owner cannot leave. Transfer ownership or delete the organization.",
      memberLimitReached:
        "Member limit reached ({limit}). Upgrade to add more.",
      alreadyMember: "User is already a member",
      invitePending: "Invitation already pending for this email",
      inviteExpired: "Invitation has expired",
      inviteEmailMismatch:
        "This invitation was sent to {email}. Please sign in with that email.",
      memberCapacityReached: "Organization is at member capacity",
      signInRequired: "Please sign in or create an account first",
    },
  },
  Dashboard: {
    Analytics: {
      description: "Detailed performance metrics and insights",
    },
    Overview: {
      title: "Overview",
      description:
        "Overview of your business performance metrics and insights.",
    },
    serverActions: {
      metrics: {
        revenue: "Revenue",
        activity: "Activity",
        avgOrder: "Avg. Order",
        transactions: "Transactions",
        subscriptions: "Subscriptions",
        sales: "Sales",
        activeNow: "Active Now",
      },
      sales: {
        revenue: "Revenue",
        sales: "Sales",
        subscriptions: "Subscriptions",
        activeNow: "Active Now",
        activity: "Activity",
        avgOrder: "Avg. Order",
        transactions: "Transactions",
        unknown: "Unknown",
        status: {
          success: "Success",
          failed: "Failed",
          processing: "Processing",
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
      limitReached: "Project Limit Reached",
      createTitle: "Create Project",
      createDesc: "Add a new project to your workspace.",
      editTitle: "Edit Project",
      editDesc: "Update project details.",
      deleteConfirmation: "Are you sure you want to delete this project? This action cannot be undone and all data associated with this project will be permanently removed.",
      placeholders: {
        name: "Project Name",
        desc: "Project Description",
        search: "Search projects...",
        status: "Project Status",
      },
      buttons: {
        create: "Create Project",
        creating: "Creating Project...",
      },
      toasts: {
        created: "Project created successfully",
        deleted: "Project deleted",
        updated: "Project updated",
        titleRequired: "Title is required",
        createFailed: "Failed to create project",
        deleteFailed: "Failed to delete project",
        updateFailed: "Failed to update project",
        projectLimitReached: "You have reached the maximum number of projects for your current plan.",
      },
      empty: "No projects found",
      emptySearch: "No projects match your search",
      created: "Created {date}",
      updated: "Updated {date}",
      time: {
        minutesAgo: "{count}m ago",
        hoursAgo: "{count}h ago",
        daysAgo: "{count}d ago",
        unknown: "Unknown",
      },
      status: {
        active: "Active",
        in_progress: "In Progress",
        completed: "Completed",
        archived: "Archived",
      },
      details: {
        title: "Project Details",
        description: "Manage project details.",
        status: "Project Status",
        back: "Back to Projects",
        meta: "Meta",
        created: "Created",
        lastUpdated: "Last Updated",
      },
    },
    RecentSales: {
      title: "Best Selling Products",
      description: "You made {count} sales this month.",
      noSalesTitle: "No recent sales",
      noSalesDescription:
        "You haven't made any sales yet. Transactions will appear here once they occur.",
      headers: {
        stock: "Stock",
        trend: "Trend",
        price: "Price",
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
      description:
        "Manage your personal details, subscription plan, and security preferences.",
      deleteAccount: {
        title: "Delete Account",
        description:
          "This action cannot be undone. This will permanently delete your account and remove your data from our servers.",
        button: "Delete Account",
        confirmPlaceholder: 'Type "{email}" to confirm',
        dangerZoneTitle: "Danger Zone: Account Deletion",
        dangerZoneDesc: "Irreversible Account Actions",
      },
      profile: {
        title: "Profile",
        desc: "Publically Available Information",
        save: "Save Changes",
        fullName: "Full Name",
        bio: "Bio",
        bioDesc: "Tell us a little about yourself.",
        placeholders: {
          username: "vibecoder",
          bio: "I code things.",
        },
        avatar: {
          uploadNew: "Upload Avatar",
          uploading: "Uploading...",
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
        desc: "Unchangeable Information",
        email: "Email",
        emailProvider: "Email Provider",
        emailDesc: "Email cannot be changed manually.",
        signedInVia: "Signed in via",
        preferences: "Your Preferences",
        experience: "Experience",
        usage: "Usage",
        goals: "Goals",
      },
      toasts: {
        profileUpdated: "Profile updated successfully",
        updateFailed: "Failed to update profile",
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
          description:
            "Stay up to date with the latest features and improvements.",
        },
        digest: {
          title: "Weekly Digest",
          description: "Get a weekly summary of your activity.",
        },
        toasts: {
          updateSuccess: "Preferences updated successfully",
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
        create: "Create Key",
        cancel: "Cancel",
        revoke: "Revoke Key",
        revoking: "Revoking...",
        creating: "Creating...",
        revokeConfirm: "Yes, Revoke Key",
      },
      toasts: {
        copied: "Copied to clipboard",
        revoked: "API key revoked",
        created: "API key created!",
        deleteFailed: "Failed to delete key",
        createFailed: "Failed to create key",
        nameRequired: "Please enter a name for the key",
      },
      keyNameLabel: "Key Name",
      createdOn: "(Created on {date})",
      revokeConfirmTitle: "Revoke API Key",
      revokeConfirmDesc:
        "Are you sure you want to revoke <bold>{name}</bold>? This action cannot be undone and any applications using this key will stop working immediately.",
      usageLimit: "{count} of {max} keys used",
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
      table: {},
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
          payout: {
            methodLabel: "Payout method",
            emailLabel: "Payout email",
            help: "Use the email address connected to your Wise, PayPal, or Payoneer account.",
            methods: {
              wise: "Wise",
              paypal: "PayPal",
              payoneer: "Payoneer",
            },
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
          minPayout: "Minimum payout is {amount}",
          payoutDetailsRequired: "Add a payout method and payout email first",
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
  Security: {
    Mfa: {
      title: "Two-Factor Authentication",
      active: "Active",
      descriptionEnabled:
        "Your account is protected with TOTP-based two-factor authentication.",
      descriptionDisabled:
        "Add an extra layer of security with an authenticator app.",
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
      added: "Added {date}",
      defaultName: "New Passkey",
      thisPasskey: "this passkey",
      unnamed: "Unnamed passkey",
      lastUsed: "Last used {date}",
      neverUsed: "Never used",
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
        deleteTitle: "Delete Passkey",
        renameTitle: "Rename Passkey",
      },
      removeDialog: {
        title: "Remove Passkey?",
        description:
          'Remove "{name}"? You won\'t be able to use it to sign in anymore.',
      },
      toasts: {
        registerOptionsFailed: "Failed to get passkey options",
        verificationFailed: "Passkey verification failed",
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
        success: "Success",
        warning: "Warning",
      },
      time: {
        minutesAgo: "{count} minutes ago",
        hoursAgo: "{count} hours ago",
        daysAgo: "{count} days ago",
      },
    },
    Password: {
      title: "Password Management",
      description: "Update your account password to keep your data secure.",
      button: "Reset Password",
    },
    Verification: {
      title: "Verify your identity",
      description:
        "For security reasons, please enter your current password to continue.",
      passwordLabel: "Current Password",
      passwordPlaceholder: "Enter your current password",
      cancel: "Cancel",
      verify: "Verify",
      verifying: "Verifying...",
      successMessage: "Identity verified successfully!",
      errors: {
        incorrectPassword: "The password you entered is incorrect!",
        tooManyAttempts: "Too many attempts! Please try again later.",
      },
    },
  },
  Affiliate: {
    dashboard: {
      title: "Affiliate Dashboard",
      description: "Manage your affiliate links, referrals, and payouts.",
    },
  },
} as const;

export default messages;
