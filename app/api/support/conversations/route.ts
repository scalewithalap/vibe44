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
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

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

    // Get pagination params
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = parseInt(searchParams.get("offset") || "0");

    const { data: conversations, error } = await supabase
      .from("support_conversations")
      .select(
        `
        id,
        title,
        status,
        created_at,
        updated_at,
        support_messages (
          id,
          content,
          role,
          created_at
        )
      `,
      )
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      log.error("[Conversations] Error:", error);
      captureError(error, "get_conversations_list");
      return NextResponse.json(
        { error: tServerErrors("fetchConversationsFailed") },
        { status: 500 },
      );
    }

    // Format response to include last message
    const formatted = conversations.map((conv) => {
      const messages = conv.support_messages || [];
      const lastMessage =
        messages.length > 0 ? messages[messages.length - 1] : null;

      return {
        id: conv.id,
        title: conv.title,
        status: conv.status,
        createdAt: conv.created_at,
        updatedAt: conv.updated_at,
        lastMessage: lastMessage
          ? {
              content: lastMessage.content.slice(0, 100),
              role: lastMessage.role,
              createdAt: lastMessage.created_at,
            }
          : null,
        messageCount: messages.length,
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

    const { data: conversation, error } = await supabase
      .from("support_conversations")
      .insert({
        user_id: user.id,
        title: parsed.data.title || tSupport("newConversationDefaultTitle"),
      })
      .select("id, title, status, created_at")
      .single();

    if (error) {
      log.error("[Conversations] Error:", error);
      captureError(error, "create_conversation");
      return NextResponse.json(
        { error: tSupport("serverActions.createConversationError") },
        { status: 500 },
      );
    }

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
