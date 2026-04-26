/**
 * =============================================================================
 * oRPC — DEVELOPER ROUTER
 * =============================================================================
 *
 * API key CRUD via oRPC procedures.
 * =============================================================================
 */

import { z } from "zod";
import { ORPCError } from "@orpc/server";
import { protectedProcedure } from "../server";
import { db } from "@/lib/db";
import { apiKeys } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { generateApiKey } from "@/lib/api-keys";
import { logActivity } from "@/lib/activity";
import { getTranslations } from "next-intl/server";

// -----------------------------------------------------------------------------
// SCHEMAS
// -----------------------------------------------------------------------------

const CreateKeySchema = z.object({
  name: z.string().min(1).max(100),
  scopes: z.string().optional().default("read"),
  expiresInDays: z.number().int().positive().optional(),
});

const RevokeKeySchema = z.object({
  keyId: z.uuid(),
});

// -----------------------------------------------------------------------------
// PROCEDURES
// -----------------------------------------------------------------------------

/**
 * List Keys.
 */
export const listKeys = protectedProcedure.handler(async ({ context }) => {
  const keys = await db
    .select({
      id: apiKeys.id,
      name: apiKeys.name,
      keyPrefix: apiKeys.keyPrefix,
      scopes: apiKeys.scopes,
      lastUsedAt: apiKeys.lastUsedAt,
      usageCount: apiKeys.usageCount,
      isActive: apiKeys.isActive,
      expiresAt: apiKeys.expiresAt,
      createdAt: apiKeys.createdAt,
    })
    .from(apiKeys)
    .where(eq(apiKeys.userId, context.user.effectiveUserId))
    .orderBy(desc(apiKeys.createdAt));

  return keys.map((k) => ({
    ...k,
    keyHint: `${k.keyPrefix}...`, // prefix stored by generateApiKey()
  }));
});

/**
 * Create Key.
 */
export const createKey = protectedProcedure
  .input(CreateKeySchema)
  .handler(async ({ input, context }) => {
    const t = await getTranslations("Common.serverErrors");
    // Limit: max 10 keys per user
    const existing = await db
      .select({ id: apiKeys.id })
      .from(apiKeys)
      .where(eq(apiKeys.userId, context.user.effectiveUserId));

    if (existing.length >= 10) {
      throw new ORPCError("BAD_REQUEST", {
        message: t("apiKeyLimit"),
      });
    }

    const { key, keyPrefix, keyHash } = generateApiKey();

    let expiresAt: Date | undefined;
    if (input.expiresInDays) {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + input.expiresInDays);
    }

    const [created] = await db
      .insert(apiKeys)
      .values({
        userId: context.user.effectiveUserId,
        name: input.name,
        keyPrefix,
        keyHash,
        scopes: input.scopes || "read",
        expiresAt,
      })
      .returning();

    await logActivity({
      userId: context.user.id,
      action: "api_key_created",
      description: `Created API key: ${input.name}`,
    });

    return {
      id: created.id,
      name: created.name,
      key, // Full key — shown only on creation
      keyPrefix: created.keyPrefix,
      scopes: created.scopes,
      expiresAt: created.expiresAt,
      createdAt: created.createdAt,
    };
  });

/**
 * Revoke Key.
 */
export const revokeKey = protectedProcedure
  .input(RevokeKeySchema)
  .handler(async ({ input, context }) => {
    const t = await getTranslations("Common.serverErrors");
    const [deleted] = await db
      .delete(apiKeys)
      .where(
        and(
          eq(apiKeys.id, input.keyId),
          eq(apiKeys.userId, context.user.effectiveUserId),
        ),
      )
      .returning();

    if (!deleted) {
      throw new ORPCError("NOT_FOUND", {
        message: t("apiKeyNotFound"),
      });
    }

    await logActivity({
      userId: context.user.id,
      action: "api_key_deleted",
      description: `Deleted API key: ${deleted.name}`,
    });

    return { success: true as const };
  });

// -----------------------------------------------------------------------------
// ROUTER
// -----------------------------------------------------------------------------

/**
 * Developer Router.
 */
export const developerRouter = {
  listKeys,
  createKey,
  revokeKey,
};
