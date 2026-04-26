/**
 * =============================================================================
 * AI CONVERSATION SERVICE
 * =============================================================================
 *
 * Handles storage and retrieval of AI support chat conversations.
 * Persists conversations to the database for admin review.
 *
 * USAGE:
 * ```ts
 * import { createConversation, addMessage, getConversation } from '@/lib/ai/conversations';
 *
 * // Start or continue a conversation
 * const conversation = await getOrCreateConversation(userId);
 *
 * // Add messages
 * await addMessage(conversationId, 'user', 'Hello!');
 * await addMessage(conversationId, 'assistant', 'Hi! How can I help?');
 * ```
 * =============================================================================
 */

import { db } from "@/lib/db";
import { aiConversations, aiMessages, profiles } from "@/lib/db/schema";
import { eq, desc, and, sql } from "drizzle-orm";

/**
 * Default title for new AI conversations.
 * Extracted as a constant for easier i18n and configuration.
 */
const DEFAULT_CONVERSATION_TITLE = "New Conversation";

// =============================================================================
// TYPES
// =============================================================================

/**
 * Conversation With Messages interface definition.
 */
export interface ConversationWithMessages {
  id: string;
  userId: string;
  title: string | null;
  status: string | null;
  summary: string | null;
  messageCount: number | null;
  lastMessageAt: Date | null;
  createdAt: Date | null;
  messages: {
    id: string;
    role: string;
    content: string;
    createdAt: Date | null;
  }[];
  user?: {
    email: string;
    fullName: string | null;
    avatarUrl: string | null;
  };
}

// =============================================================================
// CONVERSATION MANAGEMENT
// =============================================================================

/**
 * Create a new conversation for a user.
 */
export async function createConversation(
  userId: string,
  title?: string,
): Promise<string> {
  const [conversation] = await db
    .insert(aiConversations)
    .values({
      userId,
      title: title || DEFAULT_CONVERSATION_TITLE,
      status: "active",
      messageCount: 0,
    })
    .returning({ id: aiConversations.id });

  return conversation.id;
}

/**
 * Get or create a conversation for a user.
 * Returns the most recent active conversation, or creates a new one.
 */
export async function getOrCreateConversation(userId: string): Promise<string> {
  // Check for existing active conversation
  const [existing] = await db
    .select({ id: aiConversations.id })
    .from(aiConversations)
    .where(
      and(
        eq(aiConversations.userId, userId),
        eq(aiConversations.status, "active"),
      ),
    )
    .orderBy(desc(aiConversations.updatedAt))
    .limit(1);

  if (existing) {
    return existing.id;
  }

  // Create new conversation
  return createConversation(userId);
}

/**
 * Get a conversation id only when it belongs to the given user.
 */
export async function getConversationForUser(
  conversationId: string,
  userId: string,
): Promise<{ id: string } | null> {
  const [conversation] = await db
    .select({ id: aiConversations.id })
    .from(aiConversations)
    .where(
      and(
        eq(aiConversations.id, conversationId),
        eq(aiConversations.userId, userId),
      ),
    )
    .limit(1);

  return conversation ?? null;
}

/**
 * Add a message to a conversation.
 */
export async function addMessage(
  conversationId: string,
  role: "user" | "assistant",
  content: string,
  metadata?: Record<string, unknown>,
): Promise<string> {
  // Insert message
  const [message] = await db
    .insert(aiMessages)
    .values({
      conversationId,
      role,
      content,
      metadata: metadata ? JSON.stringify(metadata) : null,
    })
    .returning({ id: aiMessages.id });

  // Update conversation stats
  await db
    .update(aiConversations)
    .set({
      messageCount: sql`COALESCE(${aiConversations.messageCount}, 0) + 1`,
      lastMessageAt: new Date(),
      updatedAt: new Date(),
      // Auto-generate title from first user message
      title: sql`CASE WHEN ${aiConversations.title} = 'New Conversation' AND ${role} = 'user' 
        THEN LEFT(${content}, 50) 
        ELSE ${aiConversations.title} END`,
    })
    .where(eq(aiConversations.id, conversationId));

  return message.id;
}

/**
 * Get a conversation with all its messages.
 */
export async function getConversation(
  conversationId: string,
): Promise<ConversationWithMessages | null> {
  const [conversation] = await db
    .select({
      id: aiConversations.id,
      userId: aiConversations.userId,
      title: aiConversations.title,
      status: aiConversations.status,
      summary: aiConversations.summary,
      messageCount: aiConversations.messageCount,
      lastMessageAt: aiConversations.lastMessageAt,
      createdAt: aiConversations.createdAt,
    })
    .from(aiConversations)
    .where(eq(aiConversations.id, conversationId));

  if (!conversation) return null;

  const messages = await db
    .select({
      id: aiMessages.id,
      role: aiMessages.role,
      content: aiMessages.content,
      createdAt: aiMessages.createdAt,
    })
    .from(aiMessages)
    .where(eq(aiMessages.conversationId, conversationId))
    .orderBy(aiMessages.createdAt);

  return {
    ...conversation,
    messages: messages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      createdAt: m.createdAt,
    })),
  };
}

/**
 * Get conversation history for a user (for chat context).
 */
export async function getConversationHistory(
  conversationId: string,
): Promise<{ role: "user" | "assistant"; content: string }[]> {
  const messages = await db
    .select({ role: aiMessages.role, content: aiMessages.content })
    .from(aiMessages)
    .where(eq(aiMessages.conversationId, conversationId))
    .orderBy(aiMessages.createdAt);

  return messages.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));
}

/**
 * Update conversation status.
 */
export async function updateConversationStatus(
  conversationId: string,
  status: "active" | "resolved" | "escalated",
): Promise<void> {
  await db
    .update(aiConversations)
    .set({ status, updatedAt: new Date() })
    .where(eq(aiConversations.id, conversationId));
}

/**
 * Close a conversation (mark as resolved).
 */
export async function closeConversation(conversationId: string): Promise<void> {
  await updateConversationStatus(conversationId, "resolved");
}

// =============================================================================
// ADMIN FUNCTIONS
// =============================================================================

/**
 * Get all conversations (for admin panel).
 */
export async function getAllConversations(options?: {
  status?: string;
  limit?: number;
  offset?: number;
}): Promise<{
  conversations: (typeof aiConversations.$inferSelect & {
    user: {
      email: string;
      fullName: string | null;
      avatarUrl: string | null;
    } | null;
    lastUserMessage: string | null;
  })[];
  total: number;
}> {
  const { status, limit = 50, offset = 0 } = options || {};

  // Build where clause
  const whereClause = status ? eq(aiConversations.status, status) : undefined;

  // Get conversations with user info and last message
  const conversations = await db
    .select({
      id: aiConversations.id,
      userId: aiConversations.userId,
      title: aiConversations.title,
      status: aiConversations.status,
      summary: aiConversations.summary,
      messageCount: aiConversations.messageCount,
      lastMessageAt: aiConversations.lastMessageAt,
      createdAt: aiConversations.createdAt,
      updatedAt: aiConversations.updatedAt,
      userEmail: profiles.email,
      userFullName: profiles.fullName,
      userAvatarUrl: profiles.avatarUrl,
      lastUserMessage: sql<string>`(
        SELECT content 
        FROM ${aiMessages} 
        WHERE ${aiMessages.conversationId} = ${aiConversations.id} 
          AND ${aiMessages.role} = 'user' 
        ORDER BY ${aiMessages.createdAt} DESC 
        LIMIT 1
      )`,
    })
    .from(aiConversations)
    .leftJoin(profiles, eq(aiConversations.userId, profiles.id))
    .where(whereClause)
    .orderBy(desc(aiConversations.lastMessageAt))
    .limit(limit)
    .offset(offset);

  // Get total count
  const [countResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(aiConversations)
    .where(whereClause);

  return {
    conversations: conversations.map((c) => ({
      id: c.id,
      userId: c.userId,
      title: c.title,
      status: c.status,
      summary: c.summary,
      messageCount: c.messageCount,
      lastMessageAt: c.lastMessageAt,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
      user: c.userEmail
        ? {
            email: c.userEmail,
            fullName: c.userFullName,
            avatarUrl: c.userAvatarUrl,
          }
        : null,
      lastUserMessage: c.lastUserMessage || null,
    })),
    total: countResult?.count || 0,
  };
}

/**
 * Get a single conversation with messages (for admin view).
 */
export async function getConversationForAdmin(
  conversationId: string,
): Promise<ConversationWithMessages | null> {
  const [conversation] = await db
    .select({
      id: aiConversations.id,
      userId: aiConversations.userId,
      title: aiConversations.title,
      status: aiConversations.status,
      summary: aiConversations.summary,
      messageCount: aiConversations.messageCount,
      lastMessageAt: aiConversations.lastMessageAt,
      createdAt: aiConversations.createdAt,
      updatedAt: aiConversations.updatedAt,
      userEmail: profiles.email,
      userFullName: profiles.fullName,
      userAvatarUrl: profiles.avatarUrl,
    })
    .from(aiConversations)
    .leftJoin(profiles, eq(aiConversations.userId, profiles.id))
    .where(eq(aiConversations.id, conversationId));

  if (!conversation) return null;

  const messages = await db
    .select({
      id: aiMessages.id,
      role: aiMessages.role,
      content: aiMessages.content,
      createdAt: aiMessages.createdAt,
    })
    .from(aiMessages)
    .where(eq(aiMessages.conversationId, conversationId))
    .orderBy(aiMessages.createdAt);

  return {
    id: conversation.id,
    userId: conversation.userId,
    title: conversation.title,
    status: conversation.status,
    summary: conversation.summary,
    messageCount: conversation.messageCount,
    lastMessageAt: conversation.lastMessageAt,
    createdAt: conversation.createdAt,
    messages: messages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      createdAt: m.createdAt,
    })),
    user: conversation.userEmail
      ? {
          email: conversation.userEmail,
          fullName: conversation.userFullName,
          avatarUrl: conversation.userAvatarUrl,
        }
      : undefined,
  };
}
