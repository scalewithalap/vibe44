/**
 * =============================================================================
 * VALIDATION SCHEMAS
 * =============================================================================
 *
 * Centralized Zod validation schemas for all API routes and Server Actions.
 *
 * All schemas with user-facing error messages are exported as factory functions
 * that accept a translation function `t` for i18n support.
 *
 * USAGE (Server Action):
 * ```ts
 * import { getUserSchemas } from '@/lib/validations';
 * import { getTranslations } from 'next-intl/server';
 *
 * const t = await getTranslations('Validations');
 * const schemas = getUserSchemas(t);
 * const parsed = schemas.updateProfile.safeParse(body);
 * ```
 *
 * USAGE (Client Component):
 * ```ts
 * import { getContactSchemas } from '@/lib/validations';
 * import { useTranslations } from 'next-intl';
 *
 * const t = useTranslations('Validations');
 * const schemas = getContactSchemas(t);
 * ```
 * =============================================================================
 */

import { z } from "zod";
import { getTierZodEnum } from "@/lib/config/pricing";

// =============================================================================
// TRANSLATION FUNCTION TYPE
// =============================================================================

/**
 * Minimal translation function signature compatible with both
 * `useTranslations()` and `getTranslations()` from next-intl.
 */
type TranslationFn = (key: string) => string;

// =============================================================================
// USER SCHEMAS
// =============================================================================

/**
 * User profile schemas.
 */
export function getUserSchemas(t: TranslationFn) {
  return {
    /**
     * Profile update schema
     */
    updateProfile: z.object({
      fullName: z.string().min(2, t("nameMin")).max(100, t("nameTooLong")),
      avatarUrl: z.url().optional().nullable(),
    }),

    /**
     * Notification preferences (no user-facing messages)
     */
    notificationPreferences: z.object({
      marketingEmails: z.boolean(),
      securityEmails: z.boolean(),
      productUpdates: z.boolean(),
      weeklyDigest: z.boolean(),
    }),
  };
}

/**
 * Auth schemas.
 */
export function getAuthSchemas(t: TranslationFn) {
  return {
    resetPassword: z.object({
      password: z.string().min(8, t("passwordMin")),
    }),
  };
}

/**
 * User settings schemas.
 */
export function getSettingsSchemas(t: TranslationFn) {
  return {
    profile: z.object({
      username: z
        .string()
        .min(2, { message: t("usernameMin") })
        .max(30, { message: t("usernameMax") }),
      email: z.email({ message: t("emailInvalid") }),
      bio: z.string().min(4, t("bioMin")).max(160, t("bioMax")),
      urls: z
        .object({
          value: z.url({ message: t("urlInvalid") }),
        })
        .optional(),
    }),
  };
}

/** Type inference via ReturnType (no runtime instantiation) */
type UserSchemasReturn = ReturnType<typeof getUserSchemas>;
/**
 * Update Profile Input type definition.
 */
export type UpdateProfileInput = z.infer<UserSchemasReturn["updateProfile"]>;
/**
 * Notification Preferences Input type definition.
 */
export type NotificationPreferencesInput = z.infer<
  UserSchemasReturn["notificationPreferences"]
>;

type SettingsSchemasReturn = ReturnType<typeof getSettingsSchemas>;
/**
 * Profile Form Values type definition.
 */
export type ProfileFormValues = z.infer<SettingsSchemasReturn["profile"]>;

// =============================================================================
// BILLING SCHEMAS (No user-facing error messages — kept static)
// =============================================================================

/**
 * Billing and subscription schemas.
 * (No user-facing messages, so no translation needed).
 */
export const billingSchemas = {
  /**
   * Checkout session creation
   */
  checkout: z.object({
    tierId: z.enum(getTierZodEnum()),
    interval: z.enum(["month", "year", "one_time"]),
    successUrl: z.url().optional(),
    cancelUrl: z.url().optional(),
    couponCode: z.string().max(50).optional(),
    quantity: z.number().int().min(1).max(500).optional(),
  }),

  /**
   * Subscription cancellation
   */
  cancelSubscription: z.object({
    reason: z
      .enum([
        "too_expensive",
        "missing_features",
        "switched_competitor",
        "no_longer_needed",
        "other",
      ])
      .optional(),
    feedback: z.string().max(1000).optional(),
    immediate: z.boolean().default(false),
  }),

  /**
   * Billing portal session
   */
  portalSession: z.object({
    returnUrl: z.url().optional(),
  }),

  /**
   * Seat count update for organization billing
   */
  updateSeats: z.object({
    organizationId: z.uuid(),
    newSeatCount: z.number().int().min(1).max(500),
  }),
};

/**
 * Checkout Input type definition.
 */
export type CheckoutInput = z.infer<typeof billingSchemas.checkout>;
/**
 * Cancel Subscription Input type definition.
 */
export type CancelSubscriptionInput = z.infer<
  typeof billingSchemas.cancelSubscription
>;
/**
 * Portal Session Input type definition.
 */
export type PortalSessionInput = z.infer<typeof billingSchemas.portalSession>;
/**
 * Update Seats Input type definition.
 */
export type UpdateSeatsInput = z.infer<typeof billingSchemas.updateSeats>;

// =============================================================================
// ONBOARDING SCHEMAS (No user-facing error messages — kept static)
// =============================================================================

/**
 * Onboarding flow schemas.
 */
export function getOnboardingSchemas() {
  return {
    /**
     * Complete onboarding step
     */
    completeStep: z.object({
      step: z.number().min(0).max(10),
      data: z.record(z.string(), z.unknown()).optional(),
    }),

    /**
     * User preferences during onboarding
     */
    preferences: z.object({
      useCase: z.enum(["saas", "agency", "personal", "enterprise"]).optional(),
      teamSize: z.enum(["solo", "small", "medium", "large"]).optional(),
      primaryGoal: z
        .enum(["launch_fast", "learn", "prototype", "production"])
        .optional(),
    }),

    /**
     * Skip onboarding
     */
    skip: z.object({
      reason: z.string().max(500).optional(),
    }),
  };
}

/** Type inference via ReturnType (no runtime instantiation) */
type OnboardingSchemasReturn = ReturnType<typeof getOnboardingSchemas>;

/**
 * Complete Step Input type definition.
 */
export type CompleteStepInput = z.infer<
  OnboardingSchemasReturn["completeStep"]
>;
/**
 * Onboarding Preferences Input type definition.
 */
export type OnboardingPreferencesInput = z.infer<
  OnboardingSchemasReturn["preferences"]
>;

// =============================================================================
// PROJECT SCHEMAS
// =============================================================================

/**
 * Project management schemas.
 */
export function getProjectSchemas(t: TranslationFn) {
  return {
    /**
     * Create project
     */
    create: z.object({
      title: z.string().min(1, t("titleRequired")).max(100, t("titleTooLong")),
      description: z.string().max(500).optional(),
      status: z
        .enum(["active", "in_progress", "completed", "archived"])
        .default("active"),
    }),

    /**
     * Update project
     */
    update: z.object({
      id: z.uuid(),
      title: z.string().min(1).max(100).optional(),
      description: z.string().max(500).optional().nullable(),
      status: z
        .enum(["active", "in_progress", "completed", "archived"])
        .optional(),
    }),

    /**
     * Delete project
     */
    delete: z.object({
      id: z.uuid(),
    }),
  };
}

/** Type inference via ReturnType (no runtime instantiation) */
type ProjectSchemasReturn = ReturnType<typeof getProjectSchemas>;
/**
 * Create Project Input type definition.
 */
export type CreateProjectInput = z.infer<ProjectSchemasReturn["create"]>;
/**
 * Update Project Input type definition.
 */
export type UpdateProjectInput = z.infer<ProjectSchemasReturn["update"]>;
/**
 * Delete Project Input type definition.
 */
export type DeleteProjectInput = z.infer<ProjectSchemasReturn["delete"]>;

// =============================================================================
// API KEY SCHEMAS
// =============================================================================

/**
 * API key management schemas.
 */
export function getApiKeySchemas(t: TranslationFn) {
  return {
    /**
     * Create API key
     */
    create: z.object({
      name: z.string().min(1, t("nameRequired")).max(50, t("nameTooLong")),
      scopes: z.enum(["read", "write", "admin"]).default("read"),
      expiresInDays: z.number().min(1).max(365).optional(),
    }),

    /**
     * Revoke API key
     */
    revoke: z.object({
      id: z.uuid(),
    }),

    /**
     * Update API key
     */
    update: z.object({
      id: z.uuid(),
      name: z.string().min(1).max(50).optional(),
      scopes: z.enum(["read", "write", "admin"]).optional(),
      isActive: z.boolean().optional(),
    }),
  };
}

/** Type inference via ReturnType (no runtime instantiation) */
type ApiKeySchemasReturn = ReturnType<typeof getApiKeySchemas>;
/**
 * Create Api Key Input type definition.
 */
export type CreateApiKeyInput = z.infer<ApiKeySchemasReturn["create"]>;
/**
 * Revoke Api Key Input type definition.
 */
export type RevokeApiKeyInput = z.infer<ApiKeySchemasReturn["revoke"]>;
/**
 * Update Api Key Input type definition.
 */
export type UpdateApiKeyInput = z.infer<ApiKeySchemasReturn["update"]>;

// =============================================================================
// SUPPORT SCHEMAS (No user-facing error messages — kept static)
// =============================================================================

/**
 * Support chat and ticket schemas.
 */
export function getSupportSchemas() {
  return {
    /**
     * Chat message
     */
    chatMessage: z.object({
      message: z.string().min(1).max(5000),
      conversationId: z.uuid().optional(),
      history: z
        .array(
          z.object({
            role: z.enum(["user", "assistant", "system"]),
            content: z.string(),
          }),
        )
        .optional()
        .default([]),
      stream: z.boolean().optional().default(false),
    }),

    /**
     * Voice generation
     */
    voice: z.object({
      text: z.string().min(1).max(5000),
      voiceId: z.string().optional(),
      format: z.enum(["mp3", "wav", "ogg"]).optional().default("mp3"),
      stream: z.boolean().optional().default(false),
      base64: z.boolean().optional().default(false),
    }),

    /**
     * Contact form
     */
    contact: z.object({
      name: z.string().min(1).max(100),
      email: z.email(),
      subject: z.string().min(1).max(200),
      message: z.string().min(10).max(5000),
      type: z
        .enum(["general", "sales", "support", "partnership"])
        .default("general"),
    }),
  };
}

/** Type inference via ReturnType (no runtime instantiation) */
type SupportSchemasReturn = ReturnType<typeof getSupportSchemas>;

/**
 * Chat Message Input type definition.
 */
export type ChatMessageInput = z.infer<SupportSchemasReturn["chatMessage"]>;
/**
 * Voice Input type definition.
 */
export type VoiceInput = z.infer<SupportSchemasReturn["voice"]>;
/**
 * Contact Input type definition.
 */
export type ContactInput = z.infer<SupportSchemasReturn["contact"]>;

// =============================================================================
// WAITLIST SCHEMAS
// =============================================================================

/**
 * Waitlist signup schemas.
 */
export function getWaitlistSchemas(t: TranslationFn) {
  return {
    /**
     * Join waitlist
     */
    join: z.object({
      email: z.email(t("emailInvalid")),
      source: z.string().max(50).optional().default("landing"),
    }),
  };
}

/** Type inference via ReturnType (no runtime instantiation) */
type WaitlistSchemasReturn = ReturnType<typeof getWaitlistSchemas>;
/**
 * Join Waitlist Input type definition.
 */
export type JoinWaitlistInput = z.infer<WaitlistSchemasReturn["join"]>;

// =============================================================================
// TICKET SCHEMAS
// =============================================================================

/**
 * Support ticket management schemas.
 */
export function getTicketSchemas(t: TranslationFn) {
  return {
    /**
     * Create support ticket
     */
    create: z.object({
      subject: z.string().min(5, t("subjectTooShort")).max(200),
      description: z.string().min(20, t("provideMoreDetail")).max(5000),
      priority: z
        .enum(["low", "normal", "high", "urgent"])
        .optional()
        .default("normal"),
      category: z
        .enum(["general", "billing", "technical", "feature_request", "bug"])
        .optional()
        .default("general"),
      aiConversationId: z.uuid().optional(),
      attachments: z
        .array(
          z.object({
            name: z.string(),
            url: z.url(),
            path: z.string().optional(),
            size: z.number(),
            type: z.string(),
          }),
        )
        .optional()
        .default([]),
    }),

    /**
     * Update ticket (admin) — no user-facing messages
     */
    update: z.object({
      id: z.string(),
      status: z
        .enum(["open", "in_progress", "waiting", "resolved", "closed"])
        .optional(),
      priority: z.enum(["low", "normal", "high", "urgent"]).optional(),
      assignedTo: z.uuid().nullable().optional(),
    }),

    /**
     * Reply to ticket
     */
    reply: z.object({
      ticketId: z.string(),
      content: z.string().min(1).max(5000),
      isInternal: z.boolean().optional().default(false),
      attachments: z
        .array(
          z.object({
            name: z.string(),
            url: z.url(),
            path: z.string().optional(),
            size: z.number(),
            type: z.string(),
          }),
        )
        .optional()
        .default([]),
    }),

    /**
     * Escalate AI conversation to ticket
     */
    escalate: z.object({
      conversationId: z.uuid(),
      subject: z.string().min(5).max(200).optional(),
      additionalContext: z.string().max(2000).optional(),
    }),
  };
}

/** Type inference via ReturnType (no runtime instantiation) */
type TicketSchemasReturn = ReturnType<typeof getTicketSchemas>;
/**
 * Create Ticket Input type definition.
 */
export type CreateTicketInput = z.input<TicketSchemasReturn["create"]>;
/**
 * Update Ticket Input type definition.
 */
export type UpdateTicketInput = z.infer<TicketSchemasReturn["update"]>;
/**
 * Reply Ticket Input type definition.
 */
export type ReplyTicketInput = z.input<TicketSchemasReturn["reply"]>;
/**
 * Escalate Ticket Input type definition.
 */
export type EscalateTicketInput = z.infer<TicketSchemasReturn["escalate"]>;

// =============================================================================
// ADMIN SCHEMAS (No user-facing error messages — kept static)
// =============================================================================

/**
 * Admin operation schemas.
 */
export function getAdminSchemas() {
  return {
    /**
     * Update user role
     */
    updateUserRole: z.object({
      userId: z.uuid(),
      role: z.enum(["user", "admin", "super-admin"]),
    }),

    /**
     * Legal document generation
     */
    generateLegalDoc: z.object({
      type: z.enum([
        "privacy_policy",
        "terms_of_service",
        "cookie_policy",
        "refund_policy",
      ]),
    }),

    /**
     * Publish legal document
     */
    publishLegalDoc: z.object({
      id: z.uuid(),
    }),
  };
}

/** Type inference via ReturnType (no runtime instantiation) */
type AdminSchemasReturn = ReturnType<typeof getAdminSchemas>;

/**
 * Update User Role Input type definition.
 */
export type UpdateUserRoleInput = z.infer<AdminSchemasReturn["updateUserRole"]>;
/**
 * Generate Legal Doc Input type definition.
 */
export type GenerateLegalDocInput = z.infer<
  AdminSchemasReturn["generateLegalDoc"]
>;
/**
 * Publish Legal Doc Input type definition.
 */
export type PublishLegalDocInput = z.infer<
  AdminSchemasReturn["publishLegalDoc"]
>;

// =============================================================================
// CONTACT FORM SCHEMAS
// =============================================================================

/**
 * Contact form schemas.
 */
export function getContactSchemas(t: TranslationFn) {
  return {
    /**
     * Public contact form submission
     */
    submit: z.object({
      name: z.string().min(2, t("nameMin")).max(100, t("nameTooLong")),
      email: z.email(t("emailInvalid")),
      phone: z.string().max(20, t("phoneTooLong")).optional().or(z.literal("")),
      subject: z.string().min(2, t("subjectMin")).max(200, t("subjectTooLong")),
      message: z
        .string()
        .min(10, t("messageMin"))
        .max(5000, t("messageTooLong")),
    }),

    /**
     * Admin: update contact submission status (no user-facing messages)
     */
    updateStatus: z.object({
      id: z.uuid(),
      status: z.enum(["new", "read", "replied", "archived"]),
      adminNotes: z.string().max(2000).optional().nullable(),
    }),
  };
}

/** Type inference via ReturnType (no runtime instantiation) */
type ContactSchemasReturn = ReturnType<typeof getContactSchemas>;
/**
 * Submit Contact Input type definition.
 */
export type SubmitContactInput = z.infer<ContactSchemasReturn["submit"]>;
/**
 * Update Contact Status Input type definition.
 */
export type UpdateContactStatusInput = z.infer<
  ContactSchemasReturn["updateStatus"]
>;

/**
 * Static updateStatus schema for client components (zodResolver).
 * This schema has no user-facing error messages, so it doesn't need i18n.
 */
export const contactUpdateStatusSchema = z.object({
  id: z.uuid(),
  status: z.enum(["new", "read", "replied", "archived"]),
  adminNotes: z.string().max(2000).optional().nullable(),
});
