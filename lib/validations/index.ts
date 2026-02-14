/**
 * =============================================================================
 * VALIDATION SCHEMAS
 * =============================================================================
 *
 * Centralized Zod validation schemas for all API routes and Server Actions.
 * Import these schemas instead of defining them inline for consistency.
 *
 * USAGE:
 * ```ts
 * import { billingSchemas, projectSchemas } from '@/lib/validations';
 *
 * const parsed = billingSchemas.checkout.safeParse(body);
 * ```
 * =============================================================================
 */

import { z } from "zod";

// =============================================================================
// USER SCHEMAS
// =============================================================================

export const userSchemas = {
  /**
   * Profile update schema
   */
  updateProfile: z.object({
    fullName: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name too long"),
    avatarUrl: z.string().url().optional().nullable(),
  }),

  /**
   * Notification preferences
   */
  notificationPreferences: z.object({
    marketingEmails: z.boolean(),
    securityEmails: z.boolean(),
    productUpdates: z.boolean(),
    weeklyDigest: z.boolean(),
  }),
};

export type UpdateProfileInput = z.infer<typeof userSchemas.updateProfile>;
export type NotificationPreferencesInput = z.infer<
  typeof userSchemas.notificationPreferences
>;

// =============================================================================
// BILLING SCHEMAS
// =============================================================================

export const billingSchemas = {
  /**
   * Checkout session creation
   */
  checkout: z.object({
    tierId: z.enum(["free", "starter", "pro"]),
    interval: z.enum(["month", "year", "one_time"]),
    successUrl: z.string().url().optional(),
    cancelUrl: z.string().url().optional(),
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
    returnUrl: z.string().url().optional(),
  }),

  /**
   * Seat count update for organization billing
   */
  updateSeats: z.object({
    organizationId: z.string().uuid(),
    newSeatCount: z.number().int().min(1).max(500),
  }),
};

export type CheckoutInput = z.infer<typeof billingSchemas.checkout>;
export type CancelSubscriptionInput = z.infer<
  typeof billingSchemas.cancelSubscription
>;
export type PortalSessionInput = z.infer<typeof billingSchemas.portalSession>;
export type UpdateSeatsInput = z.infer<typeof billingSchemas.updateSeats>;

// =============================================================================
// ONBOARDING SCHEMAS
// =============================================================================

export const onboardingSchemas = {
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

export type CompleteStepInput = z.infer<typeof onboardingSchemas.completeStep>;
export type OnboardingPreferencesInput = z.infer<
  typeof onboardingSchemas.preferences
>;

// =============================================================================
// PROJECT SCHEMAS
// =============================================================================

export const projectSchemas = {
  /**
   * Create project
   */
  create: z.object({
    title: z.string().min(1, "Title is required").max(100, "Title too long"),
    description: z.string().max(500).optional(),
    status: z
      .enum(["active", "in_progress", "completed", "archived"])
      .default("active"),
  }),

  /**
   * Update project
   */
  update: z.object({
    id: z.string().uuid(),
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
    id: z.string().uuid(),
  }),
};

export type CreateProjectInput = z.infer<typeof projectSchemas.create>;
export type UpdateProjectInput = z.infer<typeof projectSchemas.update>;
export type DeleteProjectInput = z.infer<typeof projectSchemas.delete>;

// =============================================================================
// API KEY SCHEMAS
// =============================================================================

export const apiKeySchemas = {
  /**
   * Create API key
   */
  create: z.object({
    name: z.string().min(1, "Name is required").max(50, "Name too long"),
    scopes: z.enum(["read", "write", "admin"]).default("read"),
    expiresInDays: z.number().min(1).max(365).optional(),
  }),

  /**
   * Revoke API key
   */
  revoke: z.object({
    id: z.string().uuid(),
  }),

  /**
   * Update API key
   */
  update: z.object({
    id: z.string().uuid(),
    name: z.string().min(1).max(50).optional(),
    scopes: z.enum(["read", "write", "admin"]).optional(),
    isActive: z.boolean().optional(),
  }),
};

export type CreateApiKeyInput = z.infer<typeof apiKeySchemas.create>;
export type RevokeApiKeyInput = z.infer<typeof apiKeySchemas.revoke>;
export type UpdateApiKeyInput = z.infer<typeof apiKeySchemas.update>;

// =============================================================================
// SUPPORT SCHEMAS
// =============================================================================

export const supportSchemas = {
  /**
   * Chat message
   */
  chatMessage: z.object({
    message: z.string().min(1).max(5000),
    conversationId: z.string().uuid().optional(),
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

export type ChatMessageInput = z.infer<typeof supportSchemas.chatMessage>;
export type VoiceInput = z.infer<typeof supportSchemas.voice>;
export type ContactInput = z.infer<typeof supportSchemas.contact>;

// =============================================================================
// WAITLIST SCHEMAS
// =============================================================================

export const waitlistSchemas = {
  /**
   * Join waitlist
   */
  join: z.object({
    email: z.email("Invalid email address"),
    source: z.string().max(50).optional().default("landing"),
  }),
};

export type JoinWaitlistInput = z.infer<typeof waitlistSchemas.join>;

// =============================================================================
// TICKET SCHEMAS
// =============================================================================

export const ticketSchemas = {
  /**
   * Create support ticket
   */
  create: z.object({
    subject: z.string().min(5, "Subject too short").max(200),
    description: z.string().min(20, "Please provide more detail").max(5000),
    priority: z
      .enum(["low", "normal", "high", "urgent"])
      .optional()
      .default("normal"),
    category: z
      .enum(["general", "billing", "technical", "feature_request", "bug"])
      .optional()
      .default("general"),
    aiConversationId: z.string().uuid().optional(),
  }),

  /**
   * Update ticket (admin)
   */
  update: z.object({
    id: z.string().uuid(),
    status: z
      .enum(["open", "in_progress", "waiting", "resolved", "closed"])
      .optional(),
    priority: z.enum(["low", "normal", "high", "urgent"]).optional(),
    assignedTo: z.string().uuid().nullable().optional(),
  }),

  /**
   * Reply to ticket
   */
  reply: z.object({
    ticketId: z.string().uuid(),
    content: z.string().min(1).max(5000),
    isInternal: z.boolean().optional().default(false),
  }),

  /**
   * Escalate AI conversation to ticket
   */
  escalate: z.object({
    conversationId: z.string().uuid(),
    subject: z.string().min(5).max(200).optional(),
    additionalContext: z.string().max(2000).optional(),
  }),
};

export type CreateTicketInput = z.infer<typeof ticketSchemas.create>;
export type UpdateTicketInput = z.infer<typeof ticketSchemas.update>;
export type ReplyTicketInput = z.infer<typeof ticketSchemas.reply>;
export type EscalateTicketInput = z.infer<typeof ticketSchemas.escalate>;

// =============================================================================
// ADMIN SCHEMAS
// =============================================================================

export const adminSchemas = {
  /**
   * Update user role
   */
  updateUserRole: z.object({
    userId: z.string().uuid(),
    role: z.enum(["user", "admin"]),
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
    id: z.string().uuid(),
  }),
};

export type UpdateUserRoleInput = z.infer<typeof adminSchemas.updateUserRole>;
export type GenerateLegalDocInput = z.infer<
  typeof adminSchemas.generateLegalDoc
>;
export type PublishLegalDocInput = z.infer<typeof adminSchemas.publishLegalDoc>;

// =============================================================================
// CONTACT FORM SCHEMAS
// =============================================================================

export const contactSchemas = {
  /**
   * Public contact form submission
   */
  submit: z.object({
    name: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name too long"),
    email: z.email("Invalid email address"),
    phone: z
      .string()
      .max(20, "Phone number too long")
      .optional()
      .or(z.literal("")),
    department: z
      .enum(["sales", "support", "billing", "partnerships", "general"])
      .optional()
      .default("general"),
    subject: z
      .string()
      .min(2, "Subject must be at least 2 characters")
      .max(200, "Subject too long"),
    message: z
      .string()
      .min(10, "Message must be at least 10 characters")
      .max(5000, "Message too long"),
  }),

  /**
   * Admin: update contact submission status
   */
  updateStatus: z.object({
    id: z.string().uuid(),
    status: z.enum(["new", "read", "replied", "archived"]),
    adminNotes: z.string().max(2000).optional().nullable(),
  }),
};

export type SubmitContactInput = z.infer<typeof contactSchemas.submit>;
export type UpdateContactStatusInput = z.infer<
  typeof contactSchemas.updateStatus
>;

// =============================================================================
// RE-EXPORT LEGACY SCHEMA FOR BACKWARD COMPATIBILITY
// =============================================================================

export { userProfileSchema, type UserProfileValues } from "./user";
