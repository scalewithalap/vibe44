/**
 * =============================================================================
 * SUPPORT CONVERSATIONS API ROUTE
 * =============================================================================
 *
 * GET /api/support/conversations - List user's conversations
 * POST /api/support/conversations - Create new conversation
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { aiConversations, aiMessages } from "@/lib/db/schema";
import { getEffectiveUserId } from "@/lib/admin/impersonation";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { parsePaginationQuery } from "@/lib/validations/query";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

// -----------------------------------------------------------------------------
// REQUEST VALIDATION
// -----------------------------------------------------------------------------

const CreateConversationSchema = z.object({
  title: z.string().max(255).optional(),
});

// -----------------------------------------------------------------------------
// HANDLERS
// -----------------------------------------------------------------------------

/**
 * GET - List user's support conversations
 */
export async function GET(request: NextRequest) {
  const tSupport = await getTranslations("Support");
  const tServerErrors = await getTranslations("serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: tSupport("serverActions.unauthorized") },
        { status: 401 },
      );
    }
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Get pagination params
    const { searchParams } = new URL(request.url);
    const pagination = parsePaginationQuery(searchParams, {
      defaultLimit: 20,
      maxLimit: 100,
    });
    if (!pagination.success) {
      return NextResponse.json(
        { error: tServerErrors("invalidRequest") },
        { status: 400 },
      );
    }
    const { limit, offset } = pagination.data;

    const conversations = await db
      .select({
        id: aiConversations.id,
        title: aiConversations.title,
        status: aiConversations.status,
        messageCount: aiConversations.messageCount,
        createdAt: aiConversations.createdAt,
        updatedAt: aiConversations.updatedAt,
      })
      .from(aiConversations)
      .where(eq(aiConversations.userId, effectiveUserId))
      .orderBy(desc(aiConversations.updatedAt))
      .limit(limit)
      .offset(offset);

    const conversationIds = conversations.map((conv) => conv.id);
    const messages =
      conversationIds.length > 0
        ? await db
            .select({
              conversationId: aiMessages.conversationId,
              content: aiMessages.content,
              role: aiMessages.role,
              createdAt: aiMessages.createdAt,
            })
            .from(aiMessages)
            .where(inArray(aiMessages.conversationId, conversationIds))
            .orderBy(asc(aiMessages.createdAt))
        : [];

    const messagesByConversation = new Map<string, typeof messages>();
    for (const message of messages) {
      const grouped = messagesByConversation.get(message.conversationId) || [];
      grouped.push(message);
      messagesByConversation.set(message.conversationId, grouped);
    }

    // Format response to include last message
    const formatted = conversations.map((conv) => {
      const groupedMessages = messagesByConversation.get(conv.id) || [];
      const lastMessage = groupedMessages[groupedMessages.length - 1] || null;

      return {
        id: conv.id,
        title: conv.title,
        status: conv.status,
        createdAt: conv.createdAt,
        updatedAt: conv.updatedAt,
        lastMessage: lastMessage
          ? {
              content: lastMessage.content.slice(0, 100),
              role: lastMessage.role,
              createdAt: lastMessage.createdAt,
            }
          : null,
        messageCount: conv.messageCount ?? groupedMessages.length,
      };
    });

    return NextResponse.json({ conversations: formatted });
  } catch (error) {
    log.error("[Conversations] Error:", error);
    captureError(error, "get_conversations_list_fatal");
    return NextResponse.json(
      { error: tServerErrors("fetchConversationsFailed") },
      { status: 500 },
    );
  }
}

/**
 * POST - Create new conversation
 */
export async function POST(request: NextRequest) {
  const tSupport = await getTranslations("Support");
  const tServerErrors = await getTranslations("serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: tSupport("serverActions.unauthorized") },
        { status: 401 },
      );
    }
    const effectiveUserId = await getEffectiveUserId(user.id);

    const body = await request.json();
    const parsed = CreateConversationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: tServerErrors("invalidRequest"),
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const [conversation] = await db
      .insert(aiConversations)
      .values({
        userId: effectiveUserId,
        title: parsed.data.title || tSupport("newConversationDefaultTitle"),
        status: "active",
        messageCount: 0,
      })
      .returning({
        id: aiConversations.id,
        title: aiConversations.title,
        status: aiConversations.status,
        createdAt: aiConversations.createdAt,
      });

    return NextResponse.json({ conversation }, { status: 201 });
  } catch (error) {
    log.error("[Conversations] Error:", error);
    captureError(error, "create_conversation_fatal");
    return NextResponse.json(
      { error: tSupport("serverActions.createConversationError") },
      { status: 500 },
    );
  }
}
