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

import { captureError } from "@/lib/system/sentry";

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
import { getEffectiveUserId } from "@/lib/admin/impersonation";
import { createHash, randomBytes } from "crypto";
import {
  getApiKeySchemas,
  type CreateApiKeyInput,
  type RevokeApiKeyInput,
  type UpdateApiKeyInput,
} from "@/lib/validations";
import { getTranslations } from "next-intl/server";

// -----------------------------------------------------------------------------
// HELPERS
// -----------------------------------------------------------------------------

/**
 * Generates a cryptographically secure API key.
 * Format: sk_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
 */
function generateApiKey(): { key: string; prefix: string; hash: string } {
  const randomPart = randomBytes(24).toString("hex");
  const key = `sk_live_${randomPart}`;
  const prefix = key.substring(0, 12) + "...";
  const hash = createHash("sha256").update(key).digest("hex");

  return { key, prefix, hash };
}

// -----------------------------------------------------------------------------
// CREATE API KEY
// -----------------------------------------------------------------------------

/**
 * Creates a new API key for the authenticated user.
 * Returns the full key ONLY on creation (cannot be retrieved later).
 */
export async function createApiKey(input: CreateApiKeyInput) {
  // Validate input
  const t = await getTranslations("Validations");
  const apiKeySchemas = getApiKeySchemas(t);
  const parsed = apiKeySchemas.create.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: t("invalidInput"),
      details: parsed.error.flatten(),
    };
  }

  const { name, scopes, expiresInDays } = parsed.data;

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("unauthorized") };
  }

  try {
    // Generate key
    const { key, prefix, hash } = generateApiKey();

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
        userId: user.id,
        name,
        keyHash: hash,
        keyPrefix: prefix,
        scopes,
        expiresAt,
      })
      .returning();

    // Log activity
    await logActivity({
      userId: user.id,
      action: "api_key_created",
      description: `Created API key "${name}"`,
    });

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
    console.error("[createApiKey] Error:", error);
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
  // Validate input
  const t = await getTranslations("Validations");
  const apiKeySchemas = getApiKeySchemas(t);
  const parsed = apiKeySchemas.revoke.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: t("invalidInput") };
  }

  const { id } = parsed.data;

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("unauthorized") };
  }

  try {
    // Verify ownership
    const [existing] = await db
      .select()
      .from(apiKeys)
      .where(and(eq(apiKeys.id, id), eq(apiKeys.userId, user.id)));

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
      description: `Revoked API key "${existing.name}"`,
    });

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard/settings/api-keys");

    return { success: true };
  } catch (error) {
    captureError(error, "revokeApiKey");
    console.error("[revokeApiKey] Error:", error);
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
  // Validate input
  const t = await getTranslations("Validations");
  const apiKeySchemas = getApiKeySchemas(t);
  const parsed = apiKeySchemas.update.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: t("invalidInput"),
      details: parsed.error.flatten(),
    };
  }

  const { id, ...updates } = parsed.data;

  // Authenticate user
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("unauthorized") };
  }

  try {
    // Verify ownership
    const [existing] = await db
      .select()
      .from(apiKeys)
      .where(and(eq(apiKeys.id, id), eq(apiKeys.userId, user.id)));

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
      .returning();

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard/settings/api-keys");

    return { success: true, apiKey };
  } catch (error) {
    captureError(error, "updateApiKey");
    console.error("[updateApiKey] Error:", error);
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
    console.error("[getApiKeys] Error:", error);
    const tCommon = await getTranslations("Common.serverErrors");
    return { success: false, error: tCommon("generic"), apiKeys: [] };
  }
}

// -----------------------------------------------------------------------------
// VALIDATE API KEY
// -----------------------------------------------------------------------------

/**
 * Validates an API key and returns the associated user ID.
 * For use in API route authentication.
 */
export async function validateApiKey(
  key: string,
): Promise<{ valid: boolean; userId?: string; scopes?: string }> {
  if (!key || !key.startsWith("sk_live_")) {
    return { valid: false };
  }

  try {
    const hash = createHash("sha256").update(key).digest("hex");

    const [apiKey] = await db
      .select()
      .from(apiKeys)
      .where(and(eq(apiKeys.keyHash, hash), eq(apiKeys.isActive, true)));

    if (!apiKey) {
      return { valid: false };
    }

    // Check expiration
    if (apiKey.expiresAt && new Date() > new Date(apiKey.expiresAt)) {
      return { valid: false };
    }

    // Update last used timestamp
    await db
      .update(apiKeys)
      .set({ lastUsedAt: new Date() })
      .where(eq(apiKeys.id, apiKey.id));

    return {
      valid: true,
      userId: apiKey.userId,
      scopes: apiKey.scopes || "read",
    };
  } catch (error) {
    captureError(error, "validateApiKey");
    console.error("[validateApiKey] Error:", error);
    return { valid: false };
  }
}
