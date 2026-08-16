/**
 * =============================================================================
 * API KEYS
 * =============================================================================
 *
 * Server Action.
 *
 * =============================================================================
 */

"use server";

import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import {
  generateApiKey,
  validateApiKey as validateApiKeyService,
} from "@/lib/api-keys";

/**
 * =============================================================================
 * API KEY SERVER ACTIONS
 * =============================================================================
 *
 * Server actions for API key management.
 * Keys are hashed for security but prefix is stored for display.
 * =============================================================================
 */

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { apiKeys } from "@/lib/db/schema";
import { logActivity } from "@/lib/activity";
import { eq, and, desc } from "drizzle-orm";
import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
import {
  getApiKeySchemas,
  type CreateApiKeyInput,
  type RevokeApiKeyInput,
  type UpdateApiKeyInput,
} from "@/lib/validations";
import { getTranslations } from "next-intl/server";

// NOTE: generateApiKey, hashApiKey, and validateApiKeyService
// are imported from @/lib/api-keys (single source of truth).

// -----------------------------------------------------------------------------
// CREATE API KEY
// -----------------------------------------------------------------------------

/**
 * Creates a new API key for the authenticated user.
 * Returns the full key ONLY on creation (cannot be retrieved later).
 */
export async function createApiKey(input: CreateApiKeyInput) {
  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("unauthorized") };
  }

  // Validate input
  const t = await getTranslations("Validations");
  const apiKeySchemas = getApiKeySchemas(t);
  const parsed = apiKeySchemas.create.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: t("invalidInput"),
    };
  }

  const { name, scopes, expiresInDays } = parsed.data;

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Generate key via canonical service
    const { key, keyPrefix, keyHash } = generateApiKey();

    // Calculate expiration
    let expiresAt: Date | null = null;
    if (expiresInDays) {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + expiresInDays);
    }

    // Create API key record
    const [apiKey] = await db
      .insert(apiKeys)
      .values({
        userId: effectiveUserId,
        name,
        keyHash,
        keyPrefix,
        scopes,
        expiresAt,
      })
      .returning({
        id: apiKeys.id,
        name: apiKeys.name,
        keyPrefix: apiKeys.keyPrefix,
        scopes: apiKeys.scopes,
        expiresAt: apiKeys.expiresAt,
        createdAt: apiKeys.createdAt,
      });

    // Log activity
    await logActivity({
      userId: user.id,
      action: "api_key_created",
      description: `Created API key "${name}"${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "api_key_created",
        description: `API key "${name}" created by administrator`,
      });
    }

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard/settings/api-keys");

    // Return the full key (only time it's visible)
    return {
      success: true,
      apiKey: {
        id: apiKey.id,
        name: apiKey.name,
        key, // Full key - display to user immediately
        prefix: apiKey.keyPrefix,
        scopes: apiKey.scopes,
        expiresAt: apiKey.expiresAt,
        createdAt: apiKey.createdAt,
      },
    };
  } catch (error) {
    captureError(error, "createApiKey");
    log.error("[createApiKey] Error:", error);
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("generic") };
  }
}

// -----------------------------------------------------------------------------
// REVOKE API KEY
// -----------------------------------------------------------------------------

/**
 * Revokes (deletes) an API key.
 */
export async function revokeApiKey(input: RevokeApiKeyInput) {
  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("unauthorized") };
  }

  // Validate input
  const t = await getTranslations("Validations");
  const apiKeySchemas = getApiKeySchemas(t);
  const parsed = apiKeySchemas.revoke.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: t("invalidInput") };
  }

  const { id } = parsed.data;

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Verify ownership
    const [existing] = await db
      .select({ id: apiKeys.id, name: apiKeys.name })
      .from(apiKeys)
      .where(and(eq(apiKeys.id, id), eq(apiKeys.userId, effectiveUserId)));

    if (!existing) {
      const tCommon = await getTranslations("Common.serverErrors");
      return { success: false, error: tCommon("notFound") };
    }

    // Delete the key
    await db.delete(apiKeys).where(eq(apiKeys.id, id));

    // Log activity
    await logActivity({
      userId: user.id,
      action: "api_key_revoked",
      description: `Revoked API key "${existing.name}"${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "api_key_revoked",
        description: `API key "${existing.name}" revoked by administrator`,
      });
    }

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard/settings/api-keys");

    return { success: true };
  } catch (error) {
    captureError(error, "revokeApiKey");
    log.error("[revokeApiKey] Error:", error);
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("generic") };
  }
}

// -----------------------------------------------------------------------------
// UPDATE API KEY
// -----------------------------------------------------------------------------

/**
 * Updates an API key's name or active status.
 */
export async function updateApiKey(input: UpdateApiKeyInput) {
  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("unauthorized") };
  }

  // Validate input
  const t = await getTranslations("Validations");
  const apiKeySchemas = getApiKeySchemas(t);
  const parsed = apiKeySchemas.update.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: t("invalidInput"),
    };
  }

  const { id, ...updates } = parsed.data;

  try {
    const effectiveUserId = await getEffectiveUserId(user.id);

    // Verify ownership
    const [existing] = await db
      .select({ id: apiKeys.id, name: apiKeys.name })
      .from(apiKeys)
      .where(and(eq(apiKeys.id, id), eq(apiKeys.userId, effectiveUserId)));

    if (!existing) {
      const tCommon = await getTranslations("Common.serverErrors");
      return { success: false, error: tCommon("notFound") };
    }

    // Update the key
    const [apiKey] = await db
      .update(apiKeys)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(apiKeys.id, id))
      .returning({
        id: apiKeys.id,
        name: apiKeys.name,
        keyPrefix: apiKeys.keyPrefix,
        scopes: apiKeys.scopes,
        isActive: apiKeys.isActive,
        expiresAt: apiKeys.expiresAt,
        createdAt: apiKeys.createdAt,
      });

    // Log activity
    await logActivity({
      userId: user.id,
      action: "api_key_updated",
      description: `Updated API key "${apiKey.name}"${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
      metadata: {
        targetUserId: effectiveUserId,
        isImpersonating: user.id !== effectiveUserId,
      },
    });

    if (user.id !== effectiveUserId) {
      await logActivity({
        userId: effectiveUserId,
        action: "api_key_updated",
        description: `API key "${apiKey.name}" updated by administrator`,
      });
    }

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard/settings/api-keys");

    return { success: true, apiKey };
  } catch (error) {
    captureError(error, "updateApiKey");
    log.error("[updateApiKey] Error:", error);
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("generic") };
  }
}

// -----------------------------------------------------------------------------
// GET API KEYS
// -----------------------------------------------------------------------------

/**
 * Gets all API keys for the authenticated user.
 * Note: Full key is never returned, only prefix.
 */
export async function getApiKeys() {
  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("unauthorized"), apiKeys: [] };
  }

  try {
    // Use effective user ID (impersonated user if active, otherwise real user)
    const effectiveUserId = await getEffectiveUserId(user.id);

    const userApiKeys = await db
      .select({
        id: apiKeys.id,
        name: apiKeys.name,
        prefix: apiKeys.keyPrefix,
        scopes: apiKeys.scopes,
        isActive: apiKeys.isActive,
        lastUsedAt: apiKeys.lastUsedAt,
        expiresAt: apiKeys.expiresAt,
        createdAt: apiKeys.createdAt,
      })
      .from(apiKeys)
      .where(eq(apiKeys.userId, effectiveUserId))
      .orderBy(desc(apiKeys.createdAt));

    return { success: true, apiKeys: userApiKeys };
  } catch (error) {
    captureError(error, "getApiKeys");
    log.error("[getApiKeys] Error:", error);
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("generic"), apiKeys: [] };
  }
}

// -----------------------------------------------------------------------------
// VALIDATE API KEY
// -----------------------------------------------------------------------------

/**
 * Validates an API key and returns the associated user ID.
 * Delegates to the canonical service in @/lib/api-keys.
 * For use in API route authentication.
 */
export async function validateApiKey(
  key: string,
): Promise<{ valid: boolean; userId?: string; scopes?: string }> {
  if (!key) {
    return { valid: false };
  }

  try {
    const result = await validateApiKeyService(key);

    if (!result) {
      return { valid: false };
    }

    return {
      valid: true,
      userId: result.userId,
      scopes: result.scopes,
    };
  } catch (error) {
    captureError(error, "validateApiKey");
    log.error("[validateApiKey] Error:", error);
    return { valid: false };
  }
}
