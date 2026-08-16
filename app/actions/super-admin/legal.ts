/**
 * =============================================================================
 * ADMIN — LEGAL DOCUMENT MANAGEMENT
 * =============================================================================
 *
 * Server actions for AI-powered legal document generation and publishing.
 * Admin-only — all actions require super-admin verification.
 *
 * @module app/actions/super-admin/legal
 */

"use server";

import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { getTranslations } from "next-intl/server";
import { requireAdmin } from "./_shared";
import { db } from "@/lib/db";
import { generatedLegalDocs } from "@/lib/db/schema/legal";
import { eq, and, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { generateLegalDocument } from "@/lib/ai/legal";
import { config } from "@/lib/config";
import { z } from "zod";

// -----------------------------------------------------------------------------
// VALIDATION SCHEMAS
// -----------------------------------------------------------------------------

const generateSchema = z.object({
  type: z.enum([
    "privacy_policy",
    "terms_of_service",
    "cookie_policy",
    "refund_policy",
  ]),
  locale: z.string().min(2).max(5).default("en"),
  jurisdiction: z.string().optional(),
  additionalContext: z.string().max(2000).optional(),
});

const publishSchema = z.object({
  docId: z.uuid(),
});

// -----------------------------------------------------------------------------
// GENERATE LEGAL DOCUMENT
// -----------------------------------------------------------------------------

/**
 * Generate a new legal document using AI.
 * Inserts into `generatedLegalDocs` with version auto-increment.
 */
export async function generateLegalDocAction(
  input: z.infer<typeof generateSchema>,
) {
  const t = await getTranslations("SuperAdmin.serverActions");

  // Admin gate
  const auth = await requireAdmin();
  if (!auth.success) return auth;

  // Validate input
  const parsed = generateSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false as const, error: t("invalidInput") };
  }

  const { type, locale, jurisdiction, additionalContext } = parsed.data;

  try {
    // Determine next version number
    const existing = await db
      .select({ version: generatedLegalDocs.version })
      .from(generatedLegalDocs)
      .where(
        and(
          eq(generatedLegalDocs.type, type),
          eq(generatedLegalDocs.locale, locale),
        ),
      )
      .orderBy(desc(generatedLegalDocs.version))
      .limit(1);

    const nextVersion =
      existing.length > 0 ? (existing[0].version ?? 0) + 1 : 1;

    // Generate via AI
    const result = await generateLegalDocument(type, locale, {
      companyName: config.app.name,
      companyUrl: config.app.url,
      supportEmail: config.app.supportEmail,
      jurisdiction,
      additionalContext,
    });

    // Insert into DB
    const [doc] = await db
      .insert(generatedLegalDocs)
      .values({
        type,
        locale,
        title: result.title,
        content: result.content,
        version: nextVersion,
        isPublished: false,
        metadata: {
          generatedBy: process.env.AI_PROVIDER || "gemini",
          jurisdiction: jurisdiction || "United States",
        },
      })
      .returning({
        id: generatedLegalDocs.id,
        type: generatedLegalDocs.type,
        locale: generatedLegalDocs.locale,
        title: generatedLegalDocs.title,
        version: generatedLegalDocs.version,
      });

    revalidatePath("/super-admin/legal");

    return { success: true as const, doc };
  } catch (error) {
    captureError(error, "generateLegalDocAction");
    log.error("[generateLegalDocAction] Error:", error);
    return {
      success: false as const,
      error: "Failed to generate legal document. Check AI configuration.",
    };
  }
}

// -----------------------------------------------------------------------------
// PUBLISH LEGAL DOCUMENT
// -----------------------------------------------------------------------------

/**
 * Publish a generated legal document.
 * Auto-unpublishes previous versions of the same type + locale.
 */
export async function publishLegalDocAction(
  input: z.infer<typeof publishSchema>,
) {
  const t = await getTranslations("SuperAdmin.serverActions");

  // Admin gate
  const auth = await requireAdmin();
  if (!auth.success) return auth;

  // Validate input
  const parsed = publishSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false as const, error: t("invalidInput") };
  }

  const { docId } = parsed.data;

  try {
    // Fetch the target document
    const [doc] = await db
      .select({
        id: generatedLegalDocs.id,
        type: generatedLegalDocs.type,
        locale: generatedLegalDocs.locale,
      })
      .from(generatedLegalDocs)
      .where(eq(generatedLegalDocs.id, docId));

    if (!doc) {
      return { success: false as const, error: "Document not found." };
    }

    // Unpublish all existing docs of same type + locale
    await db
      .update(generatedLegalDocs)
      .set({ isPublished: false, updatedAt: new Date() })
      .where(
        and(
          eq(generatedLegalDocs.type, doc.type),
          eq(generatedLegalDocs.locale, doc.locale),
          eq(generatedLegalDocs.isPublished, true),
        ),
      );

    // Publish the target doc
    await db
      .update(generatedLegalDocs)
      .set({
        isPublished: true,
        publishedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(generatedLegalDocs.id, docId));

    revalidatePath("/super-admin/legal");

    return { success: true as const };
  } catch (error) {
    captureError(error, "publishLegalDocAction");
    log.error("[publishLegalDocAction] Error:", error);
    return { success: false as const, error: "Failed to publish document." };
  }
}

// -----------------------------------------------------------------------------
// LIST LEGAL DOCUMENTS
// -----------------------------------------------------------------------------

/**
 * Retrieve all generated legal documents for admin review.
 */
export async function getLegalDocsAction() {
  // Admin gate
  const auth = await requireAdmin();
  if (!auth.success) return auth;

  try {
    const docs = await db
      .select({
        id: generatedLegalDocs.id,
        type: generatedLegalDocs.type,
        locale: generatedLegalDocs.locale,
        title: generatedLegalDocs.title,
        version: generatedLegalDocs.version,
        isPublished: generatedLegalDocs.isPublished,
        publishedAt: generatedLegalDocs.publishedAt,
        generatedAt: generatedLegalDocs.generatedAt,
      })
      .from(generatedLegalDocs)
      .orderBy(desc(generatedLegalDocs.createdAt));

    return { success: true as const, docs };
  } catch (error) {
    captureError(error, "getLegalDocsAction");
    log.error("[getLegalDocsAction] Error:", error);
    return {
      success: false as const,
      error: "Failed to fetch legal documents.",
    };
  }
}
