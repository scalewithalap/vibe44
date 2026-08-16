/**
 * =============================================================================
 * SUPPORT CHAT API ROUTE
 * =============================================================================
 *
 * POST /api/support/chat
 * Handles AI chat messages via Universal AI Provider Adapter.
 * Saves conversations to database for admin review.
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/auth/server";
import { getAIProvider } from "@/lib/ai";
import type { AIMessage } from "@/lib/ai/types";
import { getFormattedUserContext } from "@/lib/ai/context";
import {
  getOrCreateConversation,
  createConversation,
  addMessage,
  getConversationForUser,
  getConversationHistory,
  updateConversationStatus,
} from "@/lib/ai/conversations";
import {
  rateLimit,
  createRateLimitResponse,
  isRateLimitingEnabled,
  type SubscriptionTier,
} from "@/lib/ratelimit";
import { db } from "@/lib/db";
import { getClientIp } from "@/lib/utils";
import { profiles, supportTickets, aiConversations } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { searchKnowledgeBase, formatDocsAsContext } from "@/lib/ai/embeddings";
import { broadcastToChannel } from "@/lib/realtime/broadcast";
import { config } from "@/lib/config";
import { getDefaultTierId } from "@/lib/config/pricing";
import { isAiChatEnabled } from "@/lib/config/app";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";

export const dynamic = "force-dynamic";

// -----------------------------------------------------------------------------
// SUPPORT SYSTEM PROMPT
// -----------------------------------------------------------------------------

const SUPPORT_SYSTEM_PROMPT = `You are a helpful, friendly, and professional customer support agent for "${config.app.name}" - ${config.app.description}.

CRITICAL LANGUAGE RULE:
- Detect the language of the user's LATEST message.
- ALWAYS respond in the SAME language as the user.
- If the user switches languages mid-conversation, follow their switch immediately.
- Never default to English unless the user is writing in English.
- This rule overrides all other instructions.

Your responsibilities:
1. Answer questions about the product, features, and pricing
2. Help troubleshoot technical issues
3. Assist with account and billing inquiries
4. Provide guidance on using the product effectively

Guidelines:
- Be concise but thorough
- Use a warm and professional tone
- If you don't know something, say so honestly
- Never share sensitive information or make promises you can't keep
- For complex issues, recommend contacting human support

User Context (if available) will be provided to help you give personalized responses.`;

// -----------------------------------------------------------------------------
// SUPPORT INTENT CLASSIFICATION
// -----------------------------------------------------------------------------

const SUPPORT_INTENT_PROMPT = `You are an intent classifier. Analyze the user's message and determine their intent.

Rules:
- "wantsEscalation": true if the user wants to talk to a human, real person, manager, support team, or wants to escalate. false otherwise.
- "confirmation": "yes" if the message is an affirmative reply (yes, sure, ok, please, etc.), "no" if it is a negative reply (no, cancel, nevermind, etc.), "none" if it is neither.
- "priority": "urgent" for emergencies, outages, security breaches, payment failures, data loss. "high" for errors, bugs, broken features, billing/subscription issues. "low" for general questions, feedback, feature requests. "normal" for everything else.

CRITICAL: The user may write in ANY language. You must understand intent regardless of language.

Respond with a JSON object: { "wantsEscalation": boolean, "confirmation": "yes" | "no" | "none", "priority": "low" | "normal" | "high" | "urgent" }`;

interface SupportIntentResult {
  wantsEscalation: boolean;
  confirmation: "yes" | "no" | null;
  priority: "low" | "normal" | "high" | "urgent";
}

/**
 * Classify user intent for support routing using the Universal AI Provider.
 * Detects escalation desire, yes/no confirmation, and urgency level.
 */
async function classifySupportIntent(
  message: string,
): Promise<SupportIntentResult> {
  const defaultResult: SupportIntentResult = {
    wantsEscalation: false,
    confirmation: null,
    priority: "normal",
  };

  try {
    const ai = getAIProvider();
    const response = await ai.chat([{ role: "user", content: message }], {
      systemInstruction: SUPPORT_INTENT_PROMPT,
      temperature: 0,
    });

    const raw = response.text?.trim();
    if (!raw) return defaultResult;

    // Strip markdown code fences if provider wraps in ```json ... ```
    const cleaned = raw.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;

    return {
      wantsEscalation: parsed.wantsEscalation === true,
      confirmation:
        parsed.confirmation === "yes"
          ? "yes"
          : parsed.confirmation === "no"
            ? "no"
            : null,
      priority: ["low", "normal", "high", "urgent"].includes(
        parsed.priority as string,
      )
        ? (parsed.priority as SupportIntentResult["priority"])
        : "normal",
    };
  } catch (error) {
    log.error("[Chat] Support intent classification error:", error);
    return defaultResult;
  }
}

// -----------------------------------------------------------------------------
// HELPERS
// -----------------------------------------------------------------------------

/**
 * Build AIMessage[] from a user message and chat history.
 */
function buildMessages(
  message: string,
  history: Array<{ role: "user" | "assistant" | "system"; content: string }>,
): AIMessage[] {
  const messages: AIMessage[] = [];

  // Add previous history (filter out system messages, they go via systemInstruction)
  for (const msg of history) {
    if (msg.role !== "system") {
      messages.push({ role: msg.role, content: msg.content });
    }
  }

  // Add the current user message
  messages.push({ role: "user", content: message });

  return messages;
}

/** Office hours: 9am - 6pm IST (UTC+5:30) */
function isOfficialHours(): boolean {
  const now = new Date();
  const utcHours = now.getUTCHours();
  const utcMinutes = now.getUTCMinutes();
  const totalMinutesIST = utcHours * 60 + utcMinutes + (5 * 60 + 30);
  const istHours = Math.floor((totalMinutesIST % (24 * 60)) / 60);
  return istHours >= 9 && istHours < 18;
}

// -----------------------------------------------------------------------------
// REQUEST VALIDATION
// -----------------------------------------------------------------------------

const ChatRequestSchema = z.object({
  message: z.string().min(1).max(5000),
  conversationId: z.uuid().optional().nullable(),
  guestSessionId: z.string().optional().nullable(),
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
  forceNew: z.boolean().optional().default(false),
  skipAiResponse: z.boolean().optional().default(false),
  pendingEscalation: z.boolean().optional().default(false), // Flag when waiting for confirmation
  pendingOfflineTicket: z.boolean().optional().default(false), // Flag when waiting for issue details outside office hours
});

// -----------------------------------------------------------------------------
// HANDLERS
// -----------------------------------------------------------------------------

export async function POST(request: NextRequest) {
  if (!isAiChatEnabled()) {
    return NextResponse.json({ error: "Feature disabled" }, { status: 404 });
  }
  const tSupport = await getTranslations("Support");
  const tServerErrors = await getTranslations("serverErrors");

  // Within office hours - ask for confirmation
  const confirmationQuestion = tSupport("chatResponses.confirmationQuestion");

  try {
    // Parse and validate request
    const body = await request.json();
    const parsed = ChatRequestSchema.safeParse(body);

    if (!parsed.success) {
      log.error("[Chat] Validation error:", parsed.error.flatten());
      return NextResponse.json(
        { error: tServerErrors("invalidRequest") },
        { status: 400 },
      );
    }

    const {
      message,
      conversationId,
      guestSessionId,
      history,
      stream,
      forceNew,
      skipAiResponse,
      pendingEscalation,
      pendingOfflineTicket,
    } = parsed.data;

    // Get authenticated user (optional - guests allowed)
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const isGuest = !user;
    const effectiveUserId = user ? await getEffectiveUserId(user.id) : null;
    const clientIP = getClientIp(request, "unknown");

    // Rate limiting
    if (isRateLimitingEnabled()) {
      if (user) {
        // User-based limiting with tier quotas
        const [profile] = await db
          .select({ subscriptionTier: profiles.subscriptionTier })
          .from(profiles)
          .where(eq(profiles.id, user.id));
        const tier = (profile?.subscriptionTier as SubscriptionTier) || getDefaultTierId();

        const result = await rateLimit(user.id, tier);
        if (!result.success) {
          return createRateLimitResponse(result);
        }
      } else {
        // IP-based limiting for guests (stricter)
        const result = await rateLimit(clientIP, getDefaultTierId());
        if (!result.success) {
          return createRateLimitResponse(result);
        }
      }
    }

    // Get or create conversation (only for authenticated users)
    let activeConversationId: string | null | undefined = null;
    let isNewConversation = false;
    if (!isGuest && effectiveUserId) {
      // If forceNew is true, always create a new conversation
      if (forceNew) {
        activeConversationId = await createConversation(effectiveUserId);
        isNewConversation = true;
      } else if (conversationId) {
        const ownedConversation = await getConversationForUser(
          conversationId,
          effectiveUserId,
        );
        if (!ownedConversation) {
          return NextResponse.json(
            { error: tServerErrors("invalidRequest") },
            { status: 404 },
          );
        }
        activeConversationId = ownedConversation.id;
      } else {
        const existingId = await getOrCreateConversation(effectiveUserId);
        isNewConversation = existingId !== conversationId;
        activeConversationId = existingId;
      }
    }

    // Get previous messages if no history provided (only for authenticated users)
    let chatHistory = history;
    if (!isGuest && chatHistory.length === 0 && activeConversationId) {
      chatHistory = await getConversationHistory(activeConversationId);
    }

    // Get user context for personalized responses (only for authenticated users)
    const userContext = effectiveUserId
      ? await getFormattedUserContext(effectiveUserId)
      : null;

    // Handle INIT message (just returns conversation ID or guest session)
    if (message === "__INIT__") {
      return NextResponse.json({
        response: null,
        conversationId: activeConversationId || null,
        guestSessionId: isGuest ? guestSessionId || crypto.randomUUID() : null,
        isGuest,
        initialized: true,
      });
    }

    // AI-powered intent classification (works in any language)
    const intent = !isGuest
      ? await classifySupportIntent(message)
      : {
          wantsEscalation: false,
          confirmation: null,
          priority: "normal" as const,
        };
    const needsEscalation = intent.wantsEscalation;

    // RAG: Search knowledge base for relevant context
    let knowledgeContext = "";
    try {
      const relevantDocs = await searchKnowledgeBase(message, 3, 0.6);
      if (relevantDocs.length > 0) {
        knowledgeContext = formatDocsAsContext(relevantDocs);
      }
    } catch (ragError) {
      log.error("[Chat] RAG search error:", ragError);
      // Continue without RAG context
    }

    // Combine user context with knowledge base context
    const fullContext = [userContext || "", knowledgeContext]
      .filter(Boolean)
      .join("\n");

    // Save user message to database (only for authenticated users)
    if (!isGuest && activeConversationId && effectiveUserId) {
      await addMessage(activeConversationId, "user", message);

      // Broadcast to admin panel for real-time updates (via REST API)
      await broadcastToChannel(
        "admin-conversations-updates",
        isNewConversation ? "new_conversation" : "new_message",
        {
          conversationId: activeConversationId,
          userId: effectiveUserId,
          timestamp: new Date().toISOString(),
        },
      );
    }

    // Build system instruction with optional user context
    let systemInstruction = SUPPORT_SYSTEM_PROMPT;
    if (fullContext) {
      systemInstruction += `\n\n--- USER CONTEXT ---\n${fullContext}`;
    }
    // If skipAiResponse is true (escalated to human), save message and notify admins
    if (skipAiResponse) {
      // Broadcast notification to admin panel for follow-up messages
      if (activeConversationId && user && effectiveUserId) {
        const [userProfile] = await db
          .select({ email: profiles.email, fullName: profiles.fullName })
          .from(profiles)
          .where(eq(profiles.id, effectiveUserId))
          .limit(1);

        await broadcastToChannel(
          "admin-support-notifications",
          "new_support_message",
          {
            conversationId: activeConversationId,
            userEmail: userProfile?.email || "Unknown",
            userName: userProfile?.fullName || "Unknown User",
            messagePreview: message.slice(0, 100),
            timestamp: new Date().toISOString(),
          },
        );
      }

      return NextResponse.json({
        response: null,
        conversationId: activeConversationId || null,
        guestSessionId: isGuest ? guestSessionId || crypto.randomUUID() : null,
        isGuest,
        tokensUsed: 0,
        escalated: true,
        skippedAi: true,
      });
    }

    // Handle offline ticket creation - user has described their issue outside office hours
    if (pendingOfflineTicket && activeConversationId && user && effectiveUserId) {
      try {
        // Get user profile for ticket creation
        const [userProfile] = await db
          .select({ email: profiles.email, fullName: profiles.fullName })
          .from(profiles)
          .where(eq(profiles.id, effectiveUserId))
          .limit(1);

        // Detect priority based on issue content (via AI classification)
        const detectedPriority = intent.priority;

        // Create a support ticket with the user's issue description
        log.debug(
          "[Chat] Creating offline support ticket for user:",
          effectiveUserId,
        );
        const [createdTicket] = await db
          .insert(supportTickets)
          .values({
            userId: effectiveUserId,
            subject: `Offline Support Request: ${message.slice(0, 50)}${message.length > 50 ? "..." : ""}`,
            description: message,
            status: "open",
            priority: detectedPriority,
            aiConversationId: activeConversationId,
          })
          .returning({ id: supportTickets.id });
        log.debug("[Chat] Ticket created successfully:", createdTicket?.id);

        // User message is already saved at line 353, no need to save again

        // Send confirmation message with email follow-up info
        const ticketConfirmation = tSupport(
          "chatResponses.ticketConfirmation",
          { email: userProfile?.email || "your registered email" },
        );
        await addMessage(activeConversationId, "assistant", ticketConfirmation);

        // Broadcast notification to admin panel
        await broadcastToChannel(
          "admin-support-notifications",
          "new_offline_ticket",
          {
            conversationId: activeConversationId,
            userEmail: userProfile?.email || "Unknown",
            userName: userProfile?.fullName || "Unknown User",
            messagePreview: message.slice(0, 100),
            priority: detectedPriority,
            timestamp: new Date().toISOString(),
          },
        );

        // Also broadcast to conversations update channel for real-time list updates
        await broadcastToChannel("admin-conversations-updates", "new_message", {
          conversationId: activeConversationId,
          role: "assistant",
          messagePreview: ticketConfirmation.slice(0, 100),
          timestamp: new Date().toISOString(),
        });

        return NextResponse.json({
          response: ticketConfirmation,
          conversationId: activeConversationId,
          guestSessionId: null,
          isGuest: false,
          tokensUsed: 0,
          escalated: false,
          pendingEscalation: false,
          pendingOfflineTicket: false,
          ticketCreated: true,
        });
      } catch (err) {
        log.error("[Chat] Offline ticket creation error:", err);
        // Fall through to normal AI response on error
      }
    }

    // Handle escalation confirmation BEFORE generating AI response
    if (pendingEscalation && activeConversationId && user && effectiveUserId) {
      const confirmation = intent.confirmation;

      if (confirmation === "yes") {
        // User confirmed - check if within official hours
        const withinOfficeHours = isOfficialHours();

        if (withinOfficeHours) {
          // Official hours - perform escalation and notify admin
          try {
            await updateConversationStatus(activeConversationId, "escalated");

            const [conv] = await db
              .select({ title: aiConversations.title })
              .from(aiConversations)
              .where(eq(aiConversations.id, activeConversationId))
              .limit(1);

            // Get user info for notification
            const [userProfile] = await db
              .select({ email: profiles.email, fullName: profiles.fullName })
              .from(profiles)
              .where(eq(profiles.id, effectiveUserId))
              .limit(1);

            await db.insert(supportTickets).values({
              userId: effectiveUserId,
              subject: conv?.title || "Escalated from AI Chat",
              description: `User requested human support. AI conversation ID: ${activeConversationId}`,
              priority: "normal",
              category: "general",
              aiConversationId: activeConversationId,
            });

            const escalationMessage = tSupport(
              "chatResponses.escalationSuccess",
            );
            await addMessage(
              activeConversationId,
              "assistant",
              escalationMessage,
            );

            // Broadcast notification to admin panel with sound alert
            await broadcastToChannel(
              "admin-support-notifications",
              "new_escalation",
              {
                conversationId: activeConversationId,
                userEmail: userProfile?.email || "Unknown",
                userName: userProfile?.fullName || "Unknown User",
                messagePreview: `Escalation request from ${userProfile?.fullName || "user"}`,
                timestamp: new Date().toISOString(),
                playSound: true,
              },
            );

            // Also broadcast to conversation updates channel
            await broadcastToChannel(
              "admin-conversations-updates",
              "conversation_escalated",
              {
                conversationId: activeConversationId,
                userId: effectiveUserId,
                timestamp: new Date().toISOString(),
              },
            );

            return NextResponse.json({
              response: escalationMessage,
              conversationId: activeConversationId,
              guestSessionId: null,
              isGuest: false,
              tokensUsed: 0,
              escalated: true,
              pendingEscalation: false,
            });
          } catch (err) {
            log.error("[Chat] Escalation error:", err);
          }
        } else {
          // Outside official hours - ask user to describe their issue
          const offlineMessage = tSupport("chatResponses.escalationOffline", {
            email: config.app.supportEmail,
          });
          await addMessage(activeConversationId, "assistant", offlineMessage);

          // Broadcast for real-time admin updates
          await broadcastToChannel(
            "admin-conversations-updates",
            "new_message",
            {
              conversationId: activeConversationId,
              role: "assistant",
              messagePreview: offlineMessage.slice(0, 100),
              timestamp: new Date().toISOString(),
            },
          );

          return NextResponse.json({
            response: offlineMessage,
            conversationId: activeConversationId,
            guestSessionId: null,
            isGuest: false,
            tokensUsed: 0,
            escalated: false,
            pendingEscalation: false,
            pendingOfflineTicket: true, // Signal to frontend to wait for issue description
          });
        }
      } else if (confirmation === "no") {
        // User declined - continue with AI
        const continueMessage = tSupport("chatResponses.escalationDeclined");
        await addMessage(activeConversationId, "assistant", continueMessage);

        // Broadcast for real-time admin updates
        await broadcastToChannel("admin-conversations-updates", "new_message", {
          conversationId: activeConversationId,
          role: "assistant",
          messagePreview: continueMessage.slice(0, 100),
          timestamp: new Date().toISOString(),
        });

        return NextResponse.json({
          response: continueMessage,
          conversationId: activeConversationId,
          guestSessionId: null,
          isGuest: false,
          tokensUsed: 0,
          escalated: false,
          pendingEscalation: false,
        });
      }
      // If neither yes nor no, treat as normal message and continue with AI response
    }

    // Check if escalation keywords detected BEFORE generating AI response
    // This prevents AI from generating a conflicting response about human support
    if (
      needsEscalation &&
      activeConversationId &&
      user &&
      effectiveUserId &&
      !pendingEscalation
    ) {
      // Check office hours FIRST - skip confirmation if outside hours
      if (!isOfficialHours()) {
        // Outside office hours - directly show offline ticket message
        const offlineMessage = tSupport("chatResponses.offlineTicketMessage", {
          email: config.app.supportEmail,
        });
        await addMessage(activeConversationId, "assistant", offlineMessage);

        return NextResponse.json({
          response: offlineMessage,
          conversationId: activeConversationId,
          guestSessionId: null,
          isGuest: false,
          tokensUsed: 0,
          escalated: false,
          pendingEscalation: false,
          pendingOfflineTicket: true, // Signal to frontend to wait for issue description
        });
      }

      await addMessage(activeConversationId, "assistant", confirmationQuestion);

      // Broadcast for real-time admin updates
      await broadcastToChannel("admin-conversations-updates", "new_message", {
        conversationId: activeConversationId,
        role: "assistant",
        messagePreview: confirmationQuestion.slice(0, 100),
        timestamp: new Date().toISOString(),
      });

      return NextResponse.json({
        response: confirmationQuestion,
        conversationId: activeConversationId,
        guestSessionId: null,
        isGuest: false,
        tokensUsed: 0,
        escalated: false,
        pendingEscalation: true,
      });
    }
    // Handle streaming response
    if (stream) {
      const encoder = new TextEncoder();
      const readableStream = new ReadableStream({
        async start(controller) {
          try {
            const ai = getAIProvider();
            const messages = buildMessages(message, chatHistory);
            const generator = ai.streamChat(messages, { systemInstruction });
            let fullResponse = "";

            for await (const chunk of generator) {
              fullResponse += chunk;
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ chunk })}\n\n`),
              );
            }

            // Save assistant response to database (only for authenticated users)
            if (!isGuest && activeConversationId && effectiveUserId) {
              await addMessage(
                activeConversationId,
                "assistant",
                fullResponse,
                {
                  stream: true,
                },
              );

              // Broadcast to admin panel for real-time updates
              await broadcastToChannel(
                "admin-conversations-updates",
                "new_message",
                {
                  conversationId: activeConversationId,
                  role: "assistant",
                  messagePreview: fullResponse.slice(0, 100),
                  timestamp: new Date().toISOString(),
                },
              );
            }

            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
            controller.close();
          } catch (error) {
            log.error("[Chat Stream] Error:", error);
            controller.error(error);
          }
        },
      });

      return new Response(readableStream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
          "X-Conversation-Id": activeConversationId || "",
          "X-Guest-Session": isGuest ? guestSessionId || "" : "",
        },
      });
    }

    // Handle non-streaming response - only reach here if escalation was NOT detected
    const ai = getAIProvider();
    const messages = buildMessages(message, chatHistory);
    const response = await ai.chat(messages, { systemInstruction });

    // Save assistant response to database (only for authenticated users)
    if (!isGuest && activeConversationId && effectiveUserId) {
      await addMessage(activeConversationId, "assistant", response.text, {});

      // Broadcast to admin panel for real-time updates
      await broadcastToChannel("admin-conversations-updates", "new_message", {
        conversationId: activeConversationId,
        role: "assistant",
        messagePreview: response.text.slice(0, 100),
        timestamp: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      response: response.text,
      conversationId: activeConversationId || null,
      guestSessionId: isGuest ? guestSessionId || crypto.randomUUID() : null,
      isGuest,
      tokensUsed: 0,
      escalated: false,
      pendingEscalation: false,
    });
  } catch (error) {
    log.error("[Chat] Error:", error);

    // Extract actionable error details for the client
    let statusCode = 500;
    const errorDetail = tSupport("serverActions.processMessageError");

    if (error instanceof Error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("api key") || msg.includes("authentication") || msg.includes("unauthorized")) {
        statusCode = 503;
      } else if (msg.includes("rate limit") || msg.includes("quota") || msg.includes("429")) {
        statusCode = 429;
      } else if (msg.includes("timeout") || msg.includes("timed out")) {
        statusCode = 504;
      } else if (msg.includes("unavailable") || msg.includes("high demand") || msg.includes("503") || msg.includes("overloaded")) {
        statusCode = 503;
      } else if (msg.includes("model") && (msg.includes("not found") || msg.includes("does not exist"))) {
        statusCode = 503;
      }
    }

    return NextResponse.json(
      { error: errorDetail },
      { status: statusCode },
    );
  }
}
