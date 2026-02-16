/**
 * =============================================================================
 * SUPPORT CHAT API ROUTE
 * =============================================================================
 *
 * POST /api/support/chat
 * Handles AI chat messages using Google Gemini.
 * Saves conversations to database for admin review.
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServerClient } from "@/lib/supabase/server";
import { chat, chatStream } from "@/lib/ai/gemini";
import { getFormattedUserContext } from "@/lib/ai/context";
import {
  getOrCreateConversation,
  createConversation,
  addMessage,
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
import { profiles, supportTickets, aiConversations } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { searchKnowledgeBase, formatDocsAsContext } from "@/lib/ai/embeddings";
import { broadcastToChannel } from "@/lib/realtime/broadcast";
import { config } from "@/lib/config";

// -----------------------------------------------------------------------------
// CONSTANTS
// -----------------------------------------------------------------------------

/** Keywords that trigger escalation process */
const ESCALATION_KEYWORDS = [
  "human",
  "executive",
  "real person",
  "speak to someone",
  "talk to someone",
  "customer service",
  "support team",
  "representative",
  "manager",
  "escalate",
];

/** Keywords that confirm escalation */
const CONFIRMATION_YES = [
  "yes",
  "yeah",
  "yep",
  "sure",
  "ok",
  "okay",
  "please",
  "definitely",
  "absolutely",
  "y",
];

/** Keywords that confirm user does not need escalation */
const CONFIRMATION_NO = [
  "no",
  "nope",
  "nah",
  "n",
  "nevermind",
  "never mind",
  "cancel",
  "don't",
  "not",
];

// Urgent keywords - critical issues requiring immediate attention
const urgentKeywords = [
  "urgent",
  "emergency",
  "critical",
  "asap",
  "immediately",
  "right now",
  "down",
  "outage",
  "not working at all",
  "completely broken",
  "can't access",
  "payment failed",
  "charged twice",
  "money",
  "security breach",
  "hacked",
  "data loss",
  "lost all",
  "deadline",
];

// High priority keywords - significant issues
const highKeywords = [
  "error",
  "bug",
  "broken",
  "failed",
  "not working",
  "crash",
  "freeze",
  "important",
  "stuck",
  "blocked",
  "can't",
  "cannot",
  "won't",
  "doesn't work",
  "issue",
  "problem",
  "billing",
  "subscription",
  "refund",
  "cancel",
];

// Low priority keywords - general inquiries
const lowKeywords = [
  "question",
  "how to",
  "wondering",
  "curious",
  "feedback",
  "suggestion",
  "feature request",
  "would be nice",
  "future",
  "just asking",
  "general",
];

/** Office hours: 9am - 6pm IST (UTC+5:30) */
function isOfficialHours(): boolean {
  const now = new Date();
  // Convert to IST (UTC+5:30)
  const utcHours = now.getUTCHours();
  const utcMinutes = now.getUTCMinutes();
  const totalMinutesIST = utcHours * 60 + utcMinutes + (5 * 60 + 30);
  const istHours = Math.floor((totalMinutesIST % (24 * 60)) / 60);

  // Check if current time is between 9am and 6pm IST
  return istHours >= 9 && istHours < 18;
}

/** Check if message contains escalation keywords */
function shouldEscalate(message: string): boolean {
  const lowerMessage = message.toLowerCase();
  return ESCALATION_KEYWORDS.some((keyword) => lowerMessage.includes(keyword));
}

/** Check if message confirms escalation */
function isConfirmation(message: string): "yes" | "no" | null {
  const lowerMessage = message.toLowerCase().trim();
  if (
    CONFIRMATION_YES.some(
      (word) => lowerMessage === word || lowerMessage.startsWith(word + " "),
    )
  ) {
    return "yes";
  }
  if (
    CONFIRMATION_NO.some(
      (word) => lowerMessage === word || lowerMessage.startsWith(word + " "),
    )
  ) {
    return "no";
  }
  return null;
}

/** Detect ticket priority based on issue content */
function detectTicketPriority(
  message: string,
): "low" | "normal" | "high" | "urgent" {
  const lowerMessage = message.toLowerCase();

  // Check for urgent first (highest priority)
  if (urgentKeywords.some((keyword) => lowerMessage.includes(keyword))) {
    return "urgent";
  }

  // Check for high priority
  if (highKeywords.some((keyword) => lowerMessage.includes(keyword))) {
    return "high";
  }

  // Check for low priority
  if (lowKeywords.some((keyword) => lowerMessage.includes(keyword))) {
    return "low";
  }

  // Default to normal
  return "normal";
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

/**
 * Handles POST requests for support chat.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  try {
    // Parse and validate request
    const body = await request.json();
    const parsed = ChatRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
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
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const isGuest = !user;
    const clientIP =
      request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";

    // Rate limiting
    if (isRateLimitingEnabled()) {
      if (user) {
        // User-based limiting with tier quotas
        const [profile] = await db
          .select({ subscriptionTier: profiles.subscriptionTier })
          .from(profiles)
          .where(eq(profiles.id, user.id));
        const tier = (profile?.subscriptionTier as SubscriptionTier) || "free";

        const result = await rateLimit(user.id, tier);
        if (!result.success) {
          return createRateLimitResponse(result);
        }
      } else {
        // IP-based limiting for guests (stricter)
        const result = await rateLimit(clientIP, "free");
        if (!result.success) {
          return createRateLimitResponse(result);
        }
      }
    }

    // Get or create conversation (only for authenticated users)
    let activeConversationId = conversationId;
    let isNewConversation = false;
    if (!isGuest && !activeConversationId) {
      // If forceNew is true, always create a new conversation
      if (forceNew) {
        activeConversationId = await createConversation(user.id);
        isNewConversation = true;
      } else {
        const existingId = await getOrCreateConversation(user.id);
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
    const userContext = !isGuest
      ? await getFormattedUserContext(user.id)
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

    // Check for escalation keywords (only for authenticated users)
    const needsEscalation = !isGuest && shouldEscalate(message);

    // RAG: Search knowledge base for relevant context
    let knowledgeContext = "";
    try {
      const relevantDocs = await searchKnowledgeBase(message, 3, 0.6);
      if (relevantDocs.length > 0) {
        knowledgeContext = formatDocsAsContext(relevantDocs);
      }
    } catch (ragError) {
      console.error("[Chat] RAG search error:", ragError);
      // Continue without RAG context
    }

    // Combine user context with knowledge base context
    const fullContext = [userContext || "", knowledgeContext]
      .filter(Boolean)
      .join("\n");

    // Save user message to database (only for authenticated users)
    if (!isGuest && activeConversationId) {
      await addMessage(activeConversationId, "user", message);

      // Broadcast to admin panel for real-time updates (via REST API)
      await broadcastToChannel(
        "admin-conversations-updates",
        isNewConversation ? "new_conversation" : "new_message",
        {
          conversationId: activeConversationId,
          userId: user.id,
          timestamp: new Date().toISOString(),
        },
      );
    }

    // Handle streaming response
    if (stream) {
      const encoder = new TextEncoder();
      const readableStream = new ReadableStream({
        async start(controller) {
          try {
            const generator = chatStream(
              message,
              chatHistory,
              fullContext || undefined,
            );
            let fullResponse = "";

            for await (const chunk of generator) {
              fullResponse += chunk;
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ chunk })}

`),
              );
            }

            // Save assistant response to database (only for authenticated users)
            if (!isGuest && activeConversationId) {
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
            console.error("[Chat Stream] Error:", error);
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

    // If skipAiResponse is true (escalated to human), save message and notify admins
    if (skipAiResponse) {
      // Broadcast notification to admin panel for follow-up messages
      if (activeConversationId && user) {
        const [userProfile] = await db
          .select({ email: profiles.email, fullName: profiles.fullName })
          .from(profiles)
          .where(eq(profiles.id, user.id))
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
    if (pendingOfflineTicket && activeConversationId && user) {
      try {
        // Get user profile for ticket creation
        const [userProfile] = await db
          .select({ email: profiles.email, fullName: profiles.fullName })
          .from(profiles)
          .where(eq(profiles.id, user.id))
          .limit(1);

        // Detect priority based on issue content
        const detectedPriority = detectTicketPriority(message);

        // Create a support ticket with the user's issue description
        console.log(
          "[Chat] Creating offline support ticket for user:",
          user.id,
        );
        const [createdTicket] = await db
          .insert(supportTickets)
          .values({
            userId: user.id,
            subject: `Offline Support Request: ${message.slice(0, 50)}${message.length > 50 ? "..." : ""}`,
            description: message,
            status: "open",
            priority: detectedPriority,
            aiConversationId: activeConversationId,
          })
          .returning({ id: supportTickets.id });
        console.log("[Chat] Ticket created successfully:", createdTicket?.id);

        // User message is already saved at line 353, no need to save again

        // Send confirmation message with email follow-up info
        const ticketConfirmation = `Your support ticket has been created successfully! 🎫\n\nOur support team will review your request and email you at ${userProfile?.email || "your registered email"} as soon as possible during business hours (9:00 AM - 6:00 PM IST, Monday - Friday).\n\nIs there anything else I can help you with in the meantime?`;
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
        console.error("[Chat] Offline ticket creation error:", err);
        // Fall through to normal AI response on error
      }
    }

    // Handle escalation confirmation BEFORE generating AI response
    if (pendingEscalation && activeConversationId && user) {
      const confirmation = isConfirmation(message);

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
              .where(eq(profiles.id, user.id))
              .limit(1);

            await db.insert(supportTickets).values({
              userId: user.id,
              subject: conv?.title || "Escalated from AI Chat",
              description: `User requested human support. AI conversation ID: ${activeConversationId}`,
              priority: "normal",
              category: "general",
              aiConversationId: activeConversationId,
            });

            const escalationMessage =
              "I've connected you with our human support team. A support agent will respond shortly. Thank you for your patience!";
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
                userId: user.id,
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
            console.error("[Chat] Escalation error:", err);
          }
        } else {
          // Outside official hours - ask user to describe their issue
          const offlineMessage =
            "Our support team is currently offline. Our official hours are 9:00 AM - 6:00 PM IST (Monday - Friday).\n\nHowever, I can create a support ticket for you right now! Please describe your issue or question in detail, and our team will respond as soon as they're back online. Alternatively, you can email us at support@agentnative.com.";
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
        const continueMessage =
          "No problem! I'm happy to continue helping you. What else can I assist you with?";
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
    if (needsEscalation && activeConversationId && user && !pendingEscalation) {
      // Check office hours FIRST - skip confirmation if outside hours
      if (!isOfficialHours()) {
        // Outside office hours - directly show offline ticket message
        const offlineMessage = `Our support team is currently offline. Our official hours are 9:00 AM - 6:00 PM IST (Monday - Friday). However, I can create a support ticket for you right now! Please describe your issue or question in detail, and our team will respond as soon as they'll be online. Alternatively, you can email us at ${config.app.supportEmail}`;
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

      // Within office hours - ask for confirmation
      const confirmationQuestion =
        "Would you like me to connect you with a human support agent? They can help with more complex issues. Just reply 'yes' or 'no'.";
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

    // Handle non-streaming response - only reach here if escalation was NOT detected
    const response = await chat(message, chatHistory, fullContext || undefined);

    // Save assistant response to database (only for authenticated users)
    if (!isGuest && activeConversationId) {
      await addMessage(activeConversationId, "assistant", response.message, {
        tokensUsed: response.tokensUsed,
      });

      // Broadcast to admin panel for real-time updates
      await broadcastToChannel("admin-conversations-updates", "new_message", {
        conversationId: activeConversationId,
        role: "assistant",
        messagePreview: response.message.slice(0, 100),
        timestamp: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      response: response.message,
      conversationId: activeConversationId || null,
      guestSessionId: isGuest ? guestSessionId || crypto.randomUUID() : null,
      isGuest,
      tokensUsed: response.tokensUsed,
      escalated: false,
      pendingEscalation: false,
    });
  } catch (error) {
    console.error("[Chat] Error:", error);
    return NextResponse.json(
      { error: "Failed to process message" },
      { status: 500 },
    );
  }
}
