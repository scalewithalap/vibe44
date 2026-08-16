/**
 * =============================================================================
 * PASSKEYS
 * =============================================================================
 *
 * Server Action.
 *
 * =============================================================================
 */

"use server";

import { captureError } from "@/lib/system/sentry";
import { log } from "@/lib/system/logger";

import { getEffectiveUserId } from "@/lib/super-admin/impersonation";
import { logActivity } from "@/lib/activity";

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
import { requireUser, getUser } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { passkeys } from "@/lib/db/schema";
import { getTranslations } from "next-intl/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { CACHE_TAGS } from "@/lib/config/cache";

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

const passkeyIdSchema = z.uuid();
const passkeyNameSchema = z.string().trim().min(1).max(100);

function revalidatePasskeyViews() {
  revalidatePath("/dashboard/settings");
  revalidateTag(CACHE_TAGS.user, "max");
}

// =============================================================================
// LIST PASSKEYS
// =============================================================================

/**
 * List all registered passkeys for the authenticated user.
 */
export async function listPasskeys(): Promise<PasskeyInfo[]> {
  try {
    const user = await getUser();

    if (!user) return [];

    const effectiveUserId = await getEffectiveUserId(user.id);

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
      .where(eq(passkeys.userId, effectiveUserId));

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
    log.error("List passkeys error:", error);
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
    const user = await requireUser();

    const effectiveUserId = await getEffectiveUserId(user.id);

    const parsedId = passkeyIdSchema.safeParse(passkeyId);
    const parsedName = passkeyNameSchema.safeParse(name);
    if (!parsedName.success) {
      return { success: false, error: t("passkeyNameLength") };
    }
    if (!parsedId.success) {
      return { success: false, error: t("invalidInput") };
    }

    const trimmedName = parsedName.data;

    const result = await db
      .update(passkeys)
      .set({ friendlyName: trimmedName })
      .where(
        and(eq(passkeys.id, parsedId.data), eq(passkeys.userId, effectiveUserId)),
      )
      .returning({ id: passkeys.id });

    if (result.length > 0) {
      await logActivity({
        userId: user.id,
        action: "security_update",
        description: `Renamed passkey: ${trimmedName}${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
        metadata: {
          passkeyId: parsedId.data,
          targetUserId: effectiveUserId,
          isImpersonating: user.id !== effectiveUserId,
        },
      });

      if (user.id !== effectiveUserId) {
        await logActivity({
          userId: effectiveUserId,
          action: "security_update",
          description: `Passkey renamed by administrator`,
          metadata: { passkeyId: parsedId.data },
        });
      }
    }

    if (result.length === 0) {
      return { success: false, error: t("passkeyNotFound") };
    }

    revalidatePasskeyViews();

    return { success: true };
  } catch (error) {
    captureError(error, "renamePasskey");
    log.error("Rename passkey error:", error);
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
    const user = await requireUser();

    const effectiveUserId = await getEffectiveUserId(user.id);

    const parsedId = passkeyIdSchema.safeParse(passkeyId);
    if (!parsedId.success) {
      return { success: false, error: t("invalidInput") };
    }

    const result = await db
      .delete(passkeys)
      .where(
        and(eq(passkeys.id, parsedId.data), eq(passkeys.userId, effectiveUserId)),
      )
      .returning({ id: passkeys.id });

    if (result.length > 0) {
      await logActivity({
        userId: user.id,
        action: "security_update",
        description: `Deleted passkey${user.id !== effectiveUserId ? ` (impersonating ${effectiveUserId})` : ""}`,
        metadata: {
          passkeyId: parsedId.data,
          targetUserId: effectiveUserId,
          isImpersonating: user.id !== effectiveUserId,
        },
      });

      if (user.id !== effectiveUserId) {
        await logActivity({
          userId: effectiveUserId,
          action: "security_update",
          description: `Passkey deleted by administrator`,
          metadata: { passkeyId: parsedId.data },
        });
      }
    }

    if (result.length === 0) {
      return { success: false, error: t("passkeyNotFound") };
    }

    revalidatePasskeyViews();

    return { success: true };
  } catch (error) {
    captureError(error, "deletePasskey");
    log.error("Delete passkey error:", error);
    return { success: false, error: t("passkeyDeleteError") };
  }
}
