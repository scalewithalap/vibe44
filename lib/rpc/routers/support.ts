/**
 * =============================================================================
 * oRPC — SUPPORT ROUTER
 * =============================================================================
 *
 * Support ticket CRUD via oRPC procedures.
 * =============================================================================
 */

import { z } from "zod";
import { protectedProcedure } from "../server";
import { db } from "@/lib/db";
import { supportTickets, ticketReplies } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

// -----------------------------------------------------------------------------
// SCHEMAS
// -----------------------------------------------------------------------------

const CreateTicketSchema = z.object({
  subject: z.string().min(1).max(200),
  description: z.string().min(1).max(5000),
  priority: z
    .enum(["low", "normal", "high", "urgent"])
    .optional()
    .default("normal"),
  category: z
    .enum(["general", "billing", "technical", "feature_request", "bug"])
    .optional()
    .default("general"),
});

// -----------------------------------------------------------------------------
// PROCEDURES
// -----------------------------------------------------------------------------

/**
 * List Tickets.
 */
export const listTickets = protectedProcedure.handler(async ({ context }) => {
  const tickets = await db
    .select({
      id: supportTickets.id,
      userId: supportTickets.userId,
      aiConversationId: supportTickets.aiConversationId,
      subject: supportTickets.subject,
      description: supportTickets.description,
      priority: supportTickets.priority,
      status: supportTickets.status,
      category: supportTickets.category,
      assignedTo: supportTickets.assignedTo,
      attachments: supportTickets.attachments,
      resolvedAt: supportTickets.resolvedAt,
      createdAt: supportTickets.createdAt,
      updatedAt: supportTickets.updatedAt,
    })
    .from(supportTickets)
    .where(eq(supportTickets.userId, context.user.effectiveUserId))
    .orderBy(desc(supportTickets.createdAt));

  return tickets;
});

/**
 * Create Ticket.
 */
export const createTicket = protectedProcedure
  .input(CreateTicketSchema)
  .handler(async ({ input, context }) => {
    const [ticket] = await db
      .insert(supportTickets)
      .values({
        userId: context.user.effectiveUserId,
        subject: input.subject,
        description: input.description,
        priority: input.priority,
        category: input.category,
        status: "open",
      })
      .returning();

    // Create initial reply from the ticket description
    await db.insert(ticketReplies).values({
      ticketId: ticket.id,
      userId: context.user.effectiveUserId,
      content: input.description,
    });

    return ticket;
  });

// -----------------------------------------------------------------------------
// ROUTER
// -----------------------------------------------------------------------------

/**
 * Support Router.
 */
export const supportRouter = {
  listTickets,
  createTicket,
};
