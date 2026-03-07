/**
 * =============================================================================
 * RELATIONS
 * =============================================================================
 *
 * All Drizzle ORM relation definitions in a single file.
 * Relations require cross-domain table visibility, so they're centralized here.
 *
 * =============================================================================
 */

import { relations } from "./_drizzle";

// Tables
import { profiles } from "./users";
import { subscriptions } from "./users";
import { posts } from "./blog";
import { projects } from "./projects";
import { invoices } from "./billing";
import { notificationPreferences } from "./notifications";
import { activityLogs, apiKeys, apiUsageLogs } from "./activity";
import {
  aiConversations,
  aiMessages,
  supportTickets,
  ticketReplies,
  knowledgeBase,
} from "./support";
import { affiliates, referrals, affiliatePayouts } from "./affiliates";
import { organizations, orgMembers, orgInvitations } from "./organizations";
import { passkeys } from "./auth";
import { userLegalConsents } from "./legal";

// =============================================================================
// PROFILES RELATIONS
// =============================================================================

export const profilesRelations = relations(profiles, ({ many }) => ({
  subscriptions: many(subscriptions),
  posts: many(posts),
}));

// Add AI conversations to profiles relations
export const profilesAiRelations = relations(profiles, ({ many }) => ({
  aiConversations: many(aiConversations),
}));

// =============================================================================
// SUBSCRIPTIONS RELATIONS
// =============================================================================

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(profiles, {
    fields: [subscriptions.userId],
    references: [profiles.id],
  }),
}));

// =============================================================================
// POSTS RELATIONS
// =============================================================================

export const postsRelations = relations(posts, ({ one }) => ({
  author: one(profiles, {
    fields: [posts.authorId],
    references: [profiles.id],
  }),
}));

// =============================================================================
// PROJECTS RELATIONS
// =============================================================================

export const projectsRelations = relations(projects, ({ one }) => ({
  user: one(profiles, {
    fields: [projects.userId],
    references: [profiles.id],
  }),
}));

// =============================================================================
// INVOICES RELATIONS
// =============================================================================

export const invoicesRelations = relations(invoices, ({ one }) => ({
  user: one(profiles, {
    fields: [invoices.userId],
    references: [profiles.id],
  }),
}));

// =============================================================================
// NOTIFICATION PREFERENCES RELATIONS
// =============================================================================

export const notificationPreferencesRelations = relations(
  notificationPreferences,
  ({ one }) => ({
    user: one(profiles, {
      fields: [notificationPreferences.userId],
      references: [profiles.id],
    }),
  }),
);

// =============================================================================
// ACTIVITY & API RELATIONS
// =============================================================================

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(profiles, {
    fields: [activityLogs.userId],
    references: [profiles.id],
  }),
}));

export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  user: one(profiles, {
    fields: [apiKeys.userId],
    references: [profiles.id],
  }),
}));

export const apiUsageLogsRelations = relations(apiUsageLogs, ({ one }) => ({
  user: one(profiles, {
    fields: [apiUsageLogs.userId],
    references: [profiles.id],
  }),
  apiKey: one(apiKeys, {
    fields: [apiUsageLogs.apiKeyId],
    references: [apiKeys.id],
  }),
}));

// =============================================================================
// AI / SUPPORT RELATIONS
// =============================================================================

export const aiConversationsRelations = relations(
  aiConversations,
  ({ one, many }) => ({
    user: one(profiles, {
      fields: [aiConversations.userId],
      references: [profiles.id],
    }),
    messages: many(aiMessages),
  }),
);

export const aiMessagesRelations = relations(aiMessages, ({ one }) => ({
  conversation: one(aiConversations, {
    fields: [aiMessages.conversationId],
    references: [aiConversations.id],
  }),
}));

export const supportTicketsRelations = relations(
  supportTickets,
  ({ one, many }) => ({
    user: one(profiles, {
      fields: [supportTickets.userId],
      references: [profiles.id],
    }),
    assignee: one(profiles, {
      fields: [supportTickets.assignedTo],
      references: [profiles.id],
    }),
    aiConversation: one(aiConversations, {
      fields: [supportTickets.aiConversationId],
      references: [aiConversations.id],
    }),
    replies: many(ticketReplies),
  }),
);

export const ticketRepliesRelations = relations(ticketReplies, ({ one }) => ({
  ticket: one(supportTickets, {
    fields: [ticketReplies.ticketId],
    references: [supportTickets.id],
  }),
  user: one(profiles, {
    fields: [ticketReplies.userId],
    references: [profiles.id],
  }),
}));

export const knowledgeBaseRelations = relations(knowledgeBase, ({ one }) => ({
  author: one(profiles, {
    fields: [knowledgeBase.createdBy],
    references: [profiles.id],
  }),
}));

// =============================================================================
// AFFILIATE RELATIONS
// =============================================================================

export const affiliatesRelations = relations(affiliates, ({ one, many }) => ({
  user: one(profiles, {
    fields: [affiliates.userId],
    references: [profiles.id],
  }),
  referrals: many(referrals),
  payouts: many(affiliatePayouts),
}));

export const referralsRelations = relations(referrals, ({ one }) => ({
  affiliate: one(affiliates, {
    fields: [referrals.affiliateId],
    references: [affiliates.id],
  }),
  referredUser: one(profiles, {
    fields: [referrals.referredUserId],
    references: [profiles.id],
  }),
}));

export const affiliatePayoutsRelations = relations(
  affiliatePayouts,
  ({ one }) => ({
    affiliate: one(affiliates, {
      fields: [affiliatePayouts.affiliateId],
      references: [affiliates.id],
    }),
    processor: one(profiles, {
      fields: [affiliatePayouts.processedBy],
      references: [profiles.id],
    }),
  }),
);

// =============================================================================
// ORGANIZATION RELATIONS
// =============================================================================

export const organizationsRelations = relations(
  organizations,
  ({ one, many }) => ({
    owner: one(profiles, {
      fields: [organizations.ownerId],
      references: [profiles.id],
    }),
    members: many(orgMembers),
    invitations: many(orgInvitations),
  }),
);

export const orgMembersRelations = relations(orgMembers, ({ one }) => ({
  organization: one(organizations, {
    fields: [orgMembers.orgId],
    references: [organizations.id],
  }),
  user: one(profiles, {
    fields: [orgMembers.userId],
    references: [profiles.id],
  }),
  inviter: one(profiles, {
    fields: [orgMembers.invitedBy],
    references: [profiles.id],
  }),
}));

export const orgInvitationsRelations = relations(orgInvitations, ({ one }) => ({
  organization: one(organizations, {
    fields: [orgInvitations.orgId],
    references: [organizations.id],
  }),
  inviter: one(profiles, {
    fields: [orgInvitations.invitedBy],
    references: [profiles.id],
  }),
}));

// =============================================================================
// PASSKEY RELATIONS
// =============================================================================

export const passkeysRelations = relations(passkeys, ({ one }) => ({
  user: one(profiles, {
    fields: [passkeys.userId],
    references: [profiles.id],
  }),
}));

// =============================================================================
// LEGAL CONSENT RELATIONS
// =============================================================================

export const userLegalConsentsRelations = relations(
  userLegalConsents,
  ({ one }) => ({
    user: one(profiles, {
      fields: [userLegalConsents.userId],
      references: [profiles.id],
    }),
  }),
);
