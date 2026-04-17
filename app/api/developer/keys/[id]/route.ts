/**
 * =============================================================================
 * DEVELOPER KEY DETAIL API
 * =============================================================================
 *
 * Manage a specific API key.
 *
 * DELETE - Revoke an API key
 * PATCH  - Update an API key (name, status, scopes)
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { apiKeys } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { getTranslations } from "next-intl/server";
import { logActivity } from "@/lib/activity";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

export const dynamic = "force-dynamic";

const updateKeySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
  scopes: z.string().optional(),
});

// DELETE /api/developer/keys/[id] - Delete (revoke) API key
/**
 * Handles DELETE requests for developer keys [id].
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const t = await getTranslations("Common.serverErrors");
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    // Ensure user owns this key
    const [deleted] = await db
      .delete(apiKeys)
      .where(and(eq(apiKeys.id, id), eq(apiKeys.userId, user.id)))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: t("apiKeyNotFound") }, { status: 404 });
    }

    // Log activity
    await logActivity({
      userId: user.id,
      action: "api_key_deleted",
      description: `Deleted API key: ${deleted.name}`,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    log.error("API key DELETE error:", error);
    captureError(error, "delete_api_key");
    return NextResponse.json({ error: t("deleteFailed") }, { status: 500 });
  }
}

// PATCH /api/developer/keys/[id] - Update API key (name, active status)
/**
 * Handles PATCH requests for developer keys [id].
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const t = await getTranslations("Common.serverErrors");
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    const body = await request.json();
    const parsed = updateKeySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: t("invalidRequest"), details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const updates = parsed.data;

    const [updated] = await db
      .update(apiKeys)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(apiKeys.id, id), eq(apiKeys.userId, user.id)))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: t("apiKeyNotFound") }, { status: 404 });
    }

    return NextResponse.json({
      id: updated.id,
      name: updated.name,
      keyPrefix: updated.keyPrefix,
      scopes: updated.scopes,
      isActive: updated.isActive,
      expiresAt: updated.expiresAt,
    });
  } catch (error) {
    log.error("API key PATCH error:", error);
    captureError(error, "update_api_key");
    return NextResponse.json({ error: t("updateFailed") }, { status: 500 });
  }
}
