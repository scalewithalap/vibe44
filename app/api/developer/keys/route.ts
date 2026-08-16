/**
 * =============================================================================
 * DEVELOPER KEYS API
 * =============================================================================
 *
 * Manage user API keys for developer access.
 *
 * GET  - List user's API keys
 * POST - Create a new API key
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { apiKeys } from "@/lib/db/schema";
import { eq, desc, sql, and } from "drizzle-orm";
import { z } from "zod";
import { generateApiKey } from "@/lib/api-keys";
import { logActivity } from "@/lib/activity";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

// =============================================================================
// VALIDATION
// =============================================================================

const createKeySchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  scopes: z.string().optional().default("read"),
  expiresInDays: z.number().int().positive().optional(),
});

// =============================================================================
// GET - List user's API keys
// =============================================================================

/**
 * Handles GET requests for developer keys.
 * @returns JSON response
 */
export async function GET(request: NextRequest) {
  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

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
      .where(eq(apiKeys.userId, user.id))
      .orderBy(desc(apiKeys.createdAt));

    // Use the stored keyPrefix which now includes prefix, ellipsis, and suffix
    const formatted = keys.map((k) => ({
      ...k,
      keyHint: k.keyPrefix,
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    log.error("API keys GET error:", error);
    captureError(error, "get_api_keys");
    return NextResponse.json({ error: t("fetchFailed") }, { status: 500 });
  }
}

// =============================================================================
// POST - Create new API key
// =============================================================================

/**
 * Handles POST requests for developer keys.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  const t = await getTranslations("Common.serverErrors");
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createKeySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: t("invalidRequest") },
        { status: 400 },
      );
    }

    const { name, scopes, expiresInDays } = parsed.data;

    // Ensure the name is unique for this user
    const [existingKey] = await db
      .select({ id: apiKeys.id })
      .from(apiKeys)
      .where(and(eq(apiKeys.userId, user.id), eq(apiKeys.name, name)));

    if (existingKey) {
      return NextResponse.json(
        { error: "An API key with this name already exists." },
        { status: 400 },
      );
    }

    // Limit: max 10 keys per user
    const [countResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(apiKeys)
      .where(eq(apiKeys.userId, user.id));

    if ((countResult?.count ?? 0) >= 10) {
      return NextResponse.json(
        { error: "Maximum 10 API keys allowed" },
        { status: 400 },
      );
    }

    // Generate key
    const { key, keyPrefix, keyHash } = generateApiKey();

    // Calculate expiration
    let expiresAt: Date | undefined;
    if (expiresInDays) {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + expiresInDays);
    }

    const [created] = await db
      .insert(apiKeys)
      .values({
        userId: user.id,
        name,
        keyPrefix,
        keyHash,
        scopes: scopes || "read",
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
      description: `Created API key: ${name}`,
    });

    // Return the full key ONLY on creation (never shown again)
    return NextResponse.json(
      {
        id: created.id,
        name: created.name,
        key, // Full key - user must save this!
        keyPrefix: created.keyPrefix,
        scopes: created.scopes,
        expiresAt: created.expiresAt,
        createdAt: created.createdAt,
      },
      { status: 201 },
    );
  } catch (error) {
    log.error("API keys POST error:", error);
    captureError(error, "create_api_key");
    return NextResponse.json({ error: t("createFailed") }, { status: 500 });
  }
}
