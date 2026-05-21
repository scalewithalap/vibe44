/**
 * =============================================================================
 * ADMIN KNOWLEDGE BASE API
 * =============================================================================
 *
 * CRUD operations for knowledge base documents.
 * Generates embeddings on document creation for RAG.
 * Admin-only access.
 *
 * Endpoints:
 * - GET    /api/super-admin/knowledge-base - List all documents
 * - POST   /api/super-admin/knowledge-base - Create document (with embedding)
 * - DELETE /api/super-admin/knowledge-base - Delete document by ID
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdmin } from "@/lib/super-admin";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { generateEmbedding } from "@/lib/ai/embeddings";
import { getTranslations } from "next-intl/server";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { checkRateLimit } from "@/lib/ratelimit/with-rate-limit";
import { createRateLimitResponse } from "@/lib/ratelimit";

import {
  parseBooleanQueryParam,
  parsePaginationQuery,
} from "@/lib/validations/query";

export const dynamic = "force-dynamic";

// -----------------------------------------------------------------------------
// VALIDATION
// -----------------------------------------------------------------------------

const CreateDocSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(10).max(50000),
  category: z
    .enum(["general", "faq", "product", "billing", "technical"])
    .default("general"),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

const DeleteDocSchema = z.object({
  id: z.uuid(),
});

const KnowledgeBaseListQuerySchema = z.object({
  category: z
    .enum(["general", "faq", "product", "billing", "technical"])
    .optional(),
});

// (Admin auth handled by centralized verifyAdmin() from @/lib/super-admin)

// -----------------------------------------------------------------------------
// GET - List documents
// -----------------------------------------------------------------------------

/**
 * Handles GET requests for admin knowledge base.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(request: NextRequest) {
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tCommon = await getTranslations("serverErrors");

    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: tCommon("adminRequired") },
        { status: 403 },
      );
    }

    // Parse query params
    const { searchParams } = new URL(request.url);
    const filters = KnowledgeBaseListQuerySchema.safeParse({
      category: searchParams.get("category") || undefined,
    });
    const activeOnly = parseBooleanQueryParam(searchParams.get("active"), true);
    const pagination = parsePaginationQuery(searchParams, {
      defaultLimit: 50,
      maxLimit: 100,
    });
    if (!filters.success || activeOnly === null || !pagination.success) {
      return NextResponse.json(
        { error: tCommon("invalidRequest") },
        { status: 400 },
      );
    }
    const { category } = filters.data;
    const { limit, offset } = pagination.data;

    // Build query
    const supabase = await createServiceRoleClient();
    let query = supabase
      .from("knowledge_base")
      .select(
        "id, title, content, category, metadata, is_active, embedding_status, created_at, updated_at",
        {
          count: "exact",
        },
      )
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (category) {
      query = query.eq("category", category);
    }
    if (activeOnly) {
      query = query.eq("is_active", true);
    }

    const { data, count, error } = await query;

    if (error) {
      log.error("[KnowledgeBase API] List error:", error);
      captureError(error, "admin_kb_list_failed");
      return NextResponse.json(
        { error: "Failed to fetch documents" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      documents: data || [],
      total: count || 0,
      limit,
      offset,
    });
  } catch (error) {
    log.error("[KnowledgeBase API] Error:", error);
    captureError(error, "admin_kb_unexpected_error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// -----------------------------------------------------------------------------
// POST - Create document
// -----------------------------------------------------------------------------

/**
 * Handles POST requests for admin knowledge base.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: NextRequest) {
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tAdmin = await getTranslations("SuperAdmin.serverActions");
    const tCommon = await getTranslations("serverErrors");

    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: tCommon("adminRequired") },
        { status: 403 },
      );
    }

    // Validate request body
    const body = await request.json();
    const parsed = CreateDocSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: tAdmin("invalidRequest") },
        { status: 400 },
      );
    }

    const { title, content, category, metadata } = parsed.data;

    // Generate embedding for the document
    let embedding: number[] | null = null;
    try {
      // Combine title and content for better semantic representation
      const textToEmbed = `${title}\n\n${content}`;
      embedding = await generateEmbedding(textToEmbed);
    } catch (embeddingError) {
      log.error("[KnowledgeBase API] Embedding error:", embeddingError);
      captureError(embeddingError, "admin_kb_embedding_failed");
      // Continue without embedding - can be regenerated later
    }

    // Insert document with embedding
    const supabase = await createServiceRoleClient();
    const { data, error } = await supabase
      .from("knowledge_base")
      .insert({
        title,
        content,
        category,
        metadata: metadata || {},
        embedding,
        embedding_status: embedding ? "ready" : "failed",
        created_by: admin.userId,
        is_active: true,
      })
      .select("id, title, category, created_at")
      .single();

    if (error) {
      log.error("[KnowledgeBase API] Insert error:", error);
      captureError(error, "admin_kb_insert_failed");
      return NextResponse.json(
        { error: "Failed to create document" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      document: data,
      embeddingGenerated: !!embedding,
    });
  } catch (error) {
    log.error("[KnowledgeBase API] Error:", error);
    captureError(error, "admin_kb_create_unexpected_error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// -----------------------------------------------------------------------------
// DELETE - Remove document
// -----------------------------------------------------------------------------

/**
 * Handles DELETE requests for admin knowledge base.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function DELETE(request: NextRequest) {
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tAdmin = await getTranslations("SuperAdmin.serverActions");
    const tCommon = await getTranslations("serverErrors");

    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: tCommon("adminRequired") },
        { status: 403 },
      );
    }

    // Get document ID from query params
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: tAdmin("documentIdRequired") },
        { status: 400 },
      );
    }

    const parsed = DeleteDocSchema.safeParse({ id });
    if (!parsed.success) {
      return NextResponse.json(
        { error: tAdmin("invalidDocumentId") },
        { status: 400 },
      );
    }

    // Delete document
    const supabase = await createServiceRoleClient();
    const { error } = await supabase
      .from("knowledge_base")
      .delete()
      .eq("id", id);

    if (error) {
      log.error("[KnowledgeBase API] Delete error:", error);
      captureError(error, "admin_kb_delete_failed");
      return NextResponse.json(
        { error: "Failed to delete document" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    log.error("[KnowledgeBase API] Error:", error);
    captureError(error, "admin_kb_delete_unexpected_error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// -----------------------------------------------------------------------------
// PATCH - Update document
// -----------------------------------------------------------------------------

const UpdateDocSchema = z.object({
  id: z.uuid(),
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(10).max(50000).optional(),
  category: z
    .enum(["general", "faq", "product", "billing", "technical"])
    .optional(),
  isActive: z.boolean().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  regenerateEmbedding: z.boolean().optional(),
});

/**
 * Handles PATCH requests for admin knowledge base.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function PATCH(request: NextRequest) {
  try {
    // Rate limit
    const rateLimitResult = await checkRateLimit(request);
    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    const tAdmin = await getTranslations("SuperAdmin.serverActions");
    const tCommon = await getTranslations("serverErrors");

    const admin = await verifyAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: tCommon("adminRequired") },
        { status: 403 },
      );
    }

    // Validate request body
    const body = await request.json();
    const parsed = UpdateDocSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: tAdmin("invalidRequest") },
        { status: 400 },
      );
    }

    const {
      id,
      title,
      content,
      category,
      isActive,
      metadata,
      regenerateEmbedding,
    } = parsed.data;

    // Build update object
    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;
    if (category !== undefined) updates.category = category;
    if (isActive !== undefined) updates.is_active = isActive;
    if (metadata !== undefined) updates.metadata = metadata;

    // Create Supabase client once for both embedding and update operations
    const supabase = await createServiceRoleClient();

    // Regenerate embedding when any embedded field changes or explicitly requested.
    const shouldRegenerateEmbedding =
      title !== undefined ||
      content !== undefined ||
      regenerateEmbedding === true;

    if (shouldRegenerateEmbedding) {
      try {
        // Fetch current doc if we need its title or content for embedding
        let embedTitle = title;
        let embedContent = content;

        if (embedTitle === undefined || embedContent === undefined) {
          const { data: currentDoc } = await supabase
            .from("knowledge_base")
            .select("title, content")
            .eq("id", id)
            .single();

          if (currentDoc) {
            embedTitle = embedTitle ?? currentDoc.title;
            embedContent = embedContent ?? currentDoc.content;
          }
        }

        if (embedTitle && embedContent) {
          const textToEmbed = `${embedTitle}\n\n${embedContent}`;
          updates.embedding = await generateEmbedding(textToEmbed);
          updates.embedding_status = "ready";
        }
      } catch (embeddingError) {
        log.error(
          "[KnowledgeBase API] Embedding update error:",
          embeddingError,
        );
        captureError(embeddingError, "admin_kb_embedding_update_failed");
        // Mark as failed so admin can retry later
        updates.embedding_status = "failed";
      }
    }

    // Update document (reuse existing supabase client)
    const { data, error } = await supabase
      .from("knowledge_base")
      .update(updates)
      .eq("id", id)
      .select("id, title, category, updated_at")
      .single();

    if (error) {
      log.error("[KnowledgeBase API] Update error:", error);
      captureError(error, "admin_kb_update_failed");
      return NextResponse.json(
        { error: "Failed to update document" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      document: data,
    });
  } catch (error) {
    log.error("[KnowledgeBase API] Error:", error);
    captureError(error, "admin_kb_update_unexpected_error");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
