---
name: manage-support-tickets
description: Use when changing support tickets, AI chat escalation, ticket admin workflows, ticket status logic, or support UI.
argument-hint: "[ticket-scope]"
---

# Manage Support Tickets

## Repository Baseline

- Current schema baseline: 32 RLS-protected tables.
- Current unit test baseline: 74 files / 825+ tests.
- Current workflow baseline: 18 workflow playbooks.
- Keep touched skills, references, root docs, and relevant `docs/` pages synchronized with code changes.

Use this workflow when modifying or utilizing the Vibe44 Support Ticket System, whether you are building new customer-facing features or administrative modules.

## Architecture Guidelines

1. **Database Schema:** Use the `supportTickets` and `ticketReplies` tables in `lib/db/schema/support.ts`.
2. **Identity Awareness:** Administrative UI modules must resolve incoming emails to registered `profiles` using the identity resolution pattern.
3. **Defensive Deletion:** Tickets can NEVER be permanently deleted unless their `status` is explicitly set to `archived`. UI components must use an `AlertDialog` for permanent deletion.
4. **Security:** Implement strict RLS. Admins (`super-admin`) have global read/write. Users have access scoped to their `userId`.
5. **Conversation Ownership:** Authenticated AI chat must resolve caller-provided `conversationId` values with `getConversationForUser(conversationId, effectiveUserId)` before history reads, message writes, broadcasts, status changes, or ticket escalation.

## Adding a New Ticket Category

When adding a new ticket category (e.g., `refund_request`):

1. Update the Drizzle schema enum in `lib/db/schema/support.ts`.
2. Generate and apply a database migration using the `/database-migration` workflow.
3. Add the corresponding i18n keys to `messages/en/Support.json`, `es/Support.json`, and `fr/Support.json`.
4. Update Zod validation schemas in `lib/validations/support.ts`.

## Admin Impersonation

Support staff can impersonate users directly from the ticket view to see exactly what the user sees.

- Ensure the read path uses `getEffectiveUserId(user.id)`.
- Ensure any action you take as the admin (e.g., adding an internal note) uses your actual `user.id` so it is not incorrectly attributed to the customer.

## API & Actions

Always use server actions for ticket interactions (create, reply, change status) from the dashboard. Follow the standard order: `requireUser()` / `verifyAdmin()` first, Zod validation second, Drizzle mutation third, then `revalidatePath()` and `revalidateTag(CACHE_TAGS.support, "max")`.
