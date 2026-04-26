/**
 * =============================================================================
 * SINGLE CONVERSATION API ROUTE
 * =============================================================================
 *
 * GET /api/support/conversations/[id] - Get conversation with messages
 * PATCH /api/support/conversations/[id] - Update conversation
 * DELETE /api/support/conversations/[id] - Delete conversation
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { aiConversations, aiMessages } from "@/lib/db/schema";
import { getEffectiveUserId } from "@/lib/admin/impersonation";
import { and, asc, eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

// -----------------------------------------------------------------------------
// REQUEST VALIDATION
// -----------------------------------------------------------------------------

const UpdateConversationSchema = z.object({
  title: z.string().max(255).optional(),
  status: z.enum(["active", "resolved", "escalated"]).optional(),
});

const ConversationParamsSchema = z.object({
  id: z.uuid(),
});

// -----------------------------------------------------------------------------
// HANDLERS
// -----------------------------------------------------------------------------

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET - Get conversation with all messages
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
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

    const parsedParams = ConversationParamsSchema.safeParse(await params);
    if (!parsedParams.success) {
      return NextResponse.json(
        { error: tServerErrors("invalidRequest") },
        { status: 400 },
      );
    }

    const [conversation] = await db
      .select({
        id: aiConversations.id,
        title: aiConversations.title,
        status: aiConversations.status,
        summary: aiConversations.summary,
        createdAt: aiConversations.createdAt,
        updatedAt: aiConversations.updatedAt,
      })
      .from(aiConversations)
      .where(
        and(
          eq(aiConversations.id, parsedParams.data.id),
          eq(aiConversations.userId, effectiveUserId),
        ),
      )
      .limit(1);

    if (!conversation) {
      return NextResponse.json(
        { error: tServerErrors("conversationNotFound") },
        { status: 404 },
      );
    }

    const messages = await db
      .select({
        id: aiMessages.id,
        role: aiMessages.role,
        content: aiMessages.content,
        metadata: aiMessages.metadata,
        createdAt: aiMessages.createdAt,
      })
      .from(aiMessages)
      .where(eq(aiMessages.conversationId, conversation.id))
      .orderBy(asc(aiMessages.createdAt));

    return NextResponse.json({
      conversation: {
        id: conversation.id,
        title: conversation.title,
        status: conversation.status,
        metadata: conversation.summary ? { summary: conversation.summary } : null,
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
        messages: messages.map((msg) => ({
          id: msg.id,
          role: msg.role,
          content: msg.content,
          voiceUrl: null,
          tokensUsed: null,
          metadata: msg.metadata,
          createdAt: msg.createdAt,
        })),
      },
    });
  } catch (error) {
    log.error("[Conversation] Error:", error);
    captureError(error, "get_conversation_detail_fatal");
    return NextResponse.json(
      { error: tServerErrors("loadConversationFailed") },
      { status: 500 },
    );
  }
}

/**
 * PATCH - Update conversation
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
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

    const parsedParams = ConversationParamsSchema.safeParse(await params);
    if (!parsedParams.success) {
      return NextResponse.json(
        { error: tServerErrors("invalidRequest") },
        { status: 400 },
      );
    }

    const body = await request.json();
    const parsed = UpdateConversationSchema.safeParse(body);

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
      .update(aiConversations)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(
        and(
          eq(aiConversations.id, parsedParams.data.id),
          eq(aiConversations.userId, effectiveUserId),
        ),
      )
      .returning({
        id: aiConversations.id,
        title: aiConversations.title,
        status: aiConversations.status,
        updatedAt: aiConversations.updatedAt,
      });

    if (!conversation) {
      return NextResponse.json(
        { error: tServerErrors("conversationNotFound") },
        { status: 404 },
      );
    }

    return NextResponse.json({ conversation });
  } catch (error) {
    log.error("[Conversation] Error:", error);
    captureError(error, "update_conversation_fatal");
    return NextResponse.json(
      { error: tServerErrors("updateConversationFailed") },
      { status: 500 },
    );
  }
}

/**
 * DELETE - Delete conversation
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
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

    const parsedParams = ConversationParamsSchema.safeParse(await params);
    if (!parsedParams.success) {
      return NextResponse.json(
        { error: tServerErrors("invalidRequest") },
        { status: 400 },
      );
    }

    const [deleted] = await db
      .delete(aiConversations)
      .where(
        and(
          eq(aiConversations.id, parsedParams.data.id),
          eq(aiConversations.userId, effectiveUserId),
        ),
      )
      .returning({ id: aiConversations.id });

    if (!deleted) {
      return NextResponse.json(
        { error: tServerErrors("conversationNotFound") },
        { status: 404 },
      );
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    log.error("[Conversation] Error:", error);
    captureError(error, "delete_conversation_fatal");
    return NextResponse.json(
      { error: tSupport("serverActions.deleteConversationError") },
      { status: 500 },
    );
  }
}
