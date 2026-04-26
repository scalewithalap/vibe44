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
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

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

    const parsedParams = ConversationParamsSchema.safeParse(await params);
    if (!parsedParams.success) {
      return NextResponse.json(
        { error: tServerErrors("invalidRequest") },
        { status: 400 },
      );
    }

    const { data: conversation, error } = await supabase
      .from("support_conversations")
      .select(
        `
        id,
        title,
        status,
        metadata,
        created_at,
        updated_at,
        support_messages (
          id,
          role,
          content,
          voice_url,
          tokens_used,
          created_at
        )
      `,
      )
      .eq("id", parsedParams.data.id)
      .eq("user_id", user.id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json(
          { error: tServerErrors("conversationNotFound") },
          { status: 404 },
        );
      }
      log.error("[Conversation] Error:", error);
      captureError(error, "get_conversation_detail");
      return NextResponse.json(
        { error: tServerErrors("loadConversationFailed") },
        { status: 500 },
      );
    }

    // Sort messages by created_at
    const messages = (conversation.support_messages || []).sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );

    return NextResponse.json({
      conversation: {
        id: conversation.id,
        title: conversation.title,
        status: conversation.status,
        metadata: conversation.metadata,
        createdAt: conversation.created_at,
        updatedAt: conversation.updated_at,
        messages: messages.map((msg) => ({
          id: msg.id,
          role: msg.role,
          content: msg.content,
          voiceUrl: msg.voice_url,
          tokensUsed: msg.tokens_used,
          createdAt: msg.created_at,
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

    const { data: conversation, error } = await supabase
      .from("support_conversations")
      .update(parsed.data)
      .eq("id", parsedParams.data.id)
      .eq("user_id", user.id)
      .select("id, title, status, updated_at")
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json(
          { error: tServerErrors("conversationNotFound") },
          { status: 404 },
        );
      }
      log.error("[Conversation] Error:", error);
      captureError(error, "update_conversation");
      return NextResponse.json(
        { error: tServerErrors("updateConversationFailed") },
        { status: 500 },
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

    const parsedParams = ConversationParamsSchema.safeParse(await params);
    if (!parsedParams.success) {
      return NextResponse.json(
        { error: tServerErrors("invalidRequest") },
        { status: 400 },
      );
    }

    const { error } = await supabase
      .from("support_conversations")
      .delete()
      .eq("id", parsedParams.data.id)
      .eq("user_id", user.id);

    if (error) {
      log.error("[Conversation] Error:", error);
      captureError(error, "delete_conversation");
      return NextResponse.json(
        { error: tSupport("serverActions.deleteConversationError") },
        { status: 500 },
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
