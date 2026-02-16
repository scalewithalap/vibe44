/**
 * =============================================================================
 * PASSKEYS
 * =============================================================================
 *
 * Server Action.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use server";

import { captureError } from "@/lib/system/sentry";

/**
 * =============================================================================
 * PASSKEY SERVER ACTIONS
 * =============================================================================
 *
 * Management actions for WebAuthn passkeys (list, rename, delete).
 * Registration and authentication ceremonies are handled via API routes
 * since they need raw request/response handling.
 *
 * @see app/api/auth/passkey/register/route.ts
 * @see app/api/auth/passkey/authenticate/route.ts
 * =============================================================================
 */

import { eq, and } from "drizzle-orm";
import { createServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { passkeys } from "@/lib/db/schema";
import { getTranslations } from "next-intl/server";

// =============================================================================
// TYPES
// =============================================================================

interface PasskeyInfo {
  id: string;
  friendlyName: string | null;
  deviceType: string;
  backedUp: boolean;
  createdAt: string;
  lastUsedAt: string | null;
}

interface ActionResult {
  success: boolean;
  error?: string;
}

// =============================================================================
// LIST PASSKEYS
// =============================================================================

/**
 * List all registered passkeys for the authenticated user.
 */
export async function listPasskeys(): Promise<PasskeyInfo[]> {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return [];

    const userPasskeys = await db
      .select({
        id: passkeys.id,
        friendlyName: passkeys.friendlyName,
        deviceType: passkeys.deviceType,
        backedUp: passkeys.backedUp,
        createdAt: passkeys.createdAt,
        lastUsedAt: passkeys.lastUsedAt,
      })
      .from(passkeys)
      .where(eq(passkeys.userId, user.id));

    return userPasskeys.map((p) => ({
      id: p.id,
      friendlyName: p.friendlyName,
      deviceType: p.deviceType,
      backedUp: p.backedUp,
      createdAt: p.createdAt?.toISOString() ?? new Date().toISOString(),
      lastUsedAt: p.lastUsedAt?.toISOString() ?? null,
    }));
  } catch (error) {
    captureError(error, "listPasskeys");
    console.error("List passkeys error:", error);
    return [];
  }
}

// =============================================================================
// RENAME PASSKEY
// =============================================================================

/**
 * Rename a passkey's friendly name.
 */
export async function renamePasskey(
  passkeyId: string,
  name: string,
): Promise<ActionResult> {
  const t = await getTranslations("Auth.serverActions");
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: t("notAuthenticated") };
    }

    const trimmedName = name.trim();
    if (!trimmedName || trimmedName.length > 100) {
      return { success: false, error: t("passkeyNameLength") };
    }

    const result = await db
      .update(passkeys)
      .set({ friendlyName: trimmedName })
      .where(and(eq(passkeys.id, passkeyId), eq(passkeys.userId, user.id)))
      .returning({ id: passkeys.id });

    if (result.length === 0) {
      return { success: false, error: t("passkeyNotFound") };
    }

    return { success: true };
  } catch (error) {
    captureError(error, "renamePasskey");
    console.error("Rename passkey error:", error);
    return { success: false, error: t("passkeyRenameError") };
  }
}

// =============================================================================
// DELETE PASSKEY
// =============================================================================

/**
 * Delete a registered passkey.
 */
export async function deletePasskey(passkeyId: string): Promise<ActionResult> {
  const t = await getTranslations("Auth.serverActions");
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: t("notAuthenticated") };
    }

    const result = await db
      .delete(passkeys)
      .where(and(eq(passkeys.id, passkeyId), eq(passkeys.userId, user.id)))
      .returning({ id: passkeys.id });

    if (result.length === 0) {
      return { success: false, error: t("passkeyNotFound") };
    }

    return { success: true };
  } catch (error) {
    captureError(error, "deletePasskey");
    console.error("Delete passkey error:", error);
    return { success: false, error: t("passkeyDeleteError") };
  }
}
