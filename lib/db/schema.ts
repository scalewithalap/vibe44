/**
 * =============================================================================
 * DATABASE SCHEMA — BARREL EXPORT
 * =============================================================================
 *
 * Re-exports all tables, types, and relations from domain-specific files.
 * Central import path — use `from "@/lib/db/schema"` for all schema access.
 *
 * Domain files:
 * - schema/users.ts          — profiles, subscriptions, purchases
 * - schema/blog.ts           — blogCategories, posts
 * - schema/marketing.ts      — waitlistSubscribers, contactSubmissions
 * - schema/projects.ts       — projects
 * - schema/billing.ts        — invoices, tierCredits
 * - schema/notifications.ts  — notificationPreferences
 * - schema/activity.ts       — activityLogs, apiKeys, apiUsageLogs
 * - schema/support.ts        — aiConversations, aiMessages, supportTickets, ticketReplies, knowledgeBase
 * - schema/affiliates.ts     — affiliates, referrals, affiliatePayouts
 * - schema/organizations.ts  — organizations, orgMembers, orgInvitations
 * - schema/webhooks.ts       — webhookLogs
 * - schema/auth.ts           — passkeys, webauthnChallenges
 * - schema/legal.ts          — generatedLegalDocs, userLegalConsents
 * - schema/_relations.ts     — All Drizzle ORM relation definitions
 *
 * =============================================================================
 */

// Users & payments
export { profiles, subscriptions, purchases } from "./schema/users";
export type {
  Profile,
  NewProfile,
  Subscription,
  NewSubscription,
  Purchase,
  NewPurchase,
  PurchaseStatus,
} from "./schema/users";

// Blog
export { blogCategories, posts } from "./schema/blog";
export type {
  BlogCategory,
  NewBlogCategory,
  Post,
  NewPost,
} from "./schema/blog";

// Marketing
export {
  waitlistSubscribers,
  contactSubmissions,
  newsletterSubscribers,
} from "./schema/marketing";
export type {
  WaitlistSubscriber,
  NewWaitlistSubscriber,
  ContactSubmission,
  NewContactSubmission,
  NewsletterSubscriber,
  NewNewsletterSubscriber,
} from "./schema/marketing";

// Projects
export { projects } from "./schema/projects";
export type { Project, NewProject } from "./schema/projects";

// Billing
export { invoices, tierCredits } from "./schema/billing";
export type { Invoice, NewInvoice, TierCredit, NewTierCredit } from "./schema/billing";

// Notifications
export { notificationPreferences } from "./schema/notifications";
export type {
  NotificationPreference,
  NewNotificationPreference,
} from "./schema/notifications";

// Activity & API
export { activityLogs, apiKeys, apiUsageLogs } from "./schema/activity";
export type {
  ActivityLog,
  NewActivityLog,
  ApiKey,
  NewApiKey,
  ApiUsageLog,
  NewApiUsageLog,
} from "./schema/activity";

// Security events
export { authEvents } from "./schema/security";
export type { AuthEvent, NewAuthEvent } from "./schema/security";

// Support & AI
export {
  aiConversations,
  aiMessages,
  supportTickets,
  ticketReplies,
  knowledgeBase,
} from "./schema/support";
export type {
  AiConversation,
  NewAiConversation,
  AiMessage,
  NewAiMessage,
  SupportTicket,
  NewSupportTicket,
  TicketPriority,
  TicketStatus,
  TicketCategory,
  TicketReply,
  NewTicketReply,
  KnowledgeBaseDoc,
  NewKnowledgeBaseDoc,
  KnowledgeCategory,
  SupportAttachment,
} from "./schema/support";

// Affiliates
export { affiliates, referrals, affiliatePayouts } from "./schema/affiliates";
export type {
  Affiliate,
  NewAffiliate,
  AffiliateStatus,
  Referral,
  NewReferral,
  ReferralStatus,
  AffiliatePayout,
  NewAffiliatePayout,
  PayoutStatus,
} from "./schema/affiliates";

// Organizations
export {
  organizations,
  orgMembers,
  orgInvitations,
} from "./schema/organizations";
export type {
  Organization,
  NewOrganization,
  OrgMember,
  NewOrgMember,
  OrgMemberRole,
  OrgInvitation,
  NewOrgInvitation,
  InvitationStatus,
} from "./schema/organizations";

// Webhooks
export { webhookLogs } from "./schema/webhooks";
export type {
  WebhookLog,
  NewWebhookLog,
  WebhookLogStatus,
} from "./schema/webhooks";

// Auth (WebAuthn)
export { passkeys, webauthnChallenges } from "./schema/auth";
export type {
  Passkey,
  NewPasskey,
  WebauthnChallenge,
  NewWebauthnChallenge,
} from "./schema/auth";

// Legal
export { generatedLegalDocs, userLegalConsents } from "./schema/legal";
export type {
  GeneratedLegalDoc,
  NewGeneratedLegalDoc,
  LegalDocType,
  UserLegalConsent,
  NewUserLegalConsent,
} from "./schema/legal";

// Relations (must be imported for Drizzle to register them)
export {
  profilesRelations,
  profilesAiRelations,
  subscriptionsRelations,
  postsRelations,
  projectsRelations,
  invoicesRelations,
  notificationPreferencesRelations,
  activityLogsRelations,
  apiKeysRelations,
  apiUsageLogsRelations,
  aiConversationsRelations,
  aiMessagesRelations,
  supportTicketsRelations,
  ticketRepliesRelations,
  knowledgeBaseRelations,
  affiliatesRelations,
  referralsRelations,
  affiliatePayoutsRelations,
  organizationsRelations,
  orgMembersRelations,
  orgInvitationsRelations,
  passkeysRelations,
  userLegalConsentsRelations,
} from "./schema/_relations";
