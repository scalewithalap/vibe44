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
 * - GET    /api/admin/knowledge-base - List all documents
 * - POST   /api/admin/knowledge-base - Create document (with embedding)
 * - DELETE /api/admin/knowledge-base - Delete document by ID
 * =============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/auth/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { generateEmbedding } from "@/lib/ai/embeddings";
import { getTranslations } from "next-intl/server";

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

// -----------------------------------------------------------------------------
// AUTH CHECK
// -----------------------------------------------------------------------------

async function checkAdminAuth(tAdmin: any) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: tAdmin("unauthorized"), status: 401, user: null };
  }

  // Check admin role
  const [profile] = await db
    .select({ role: profiles.role })
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);

  if (profile?.role !== "super-admin") {
    return {
      error: tAdmin("adminRequired"),
      status: 403,
      user: null,
    };
  }

  return { error: null, status: 200, user };
}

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
    const tAdmin = await getTranslations("Admin.serverActions");

    const authResult = await checkAdminAuth(tAdmin);
    if (authResult.error) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status },
      );
    }

    // Parse query params
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const activeOnly = searchParams.get("active") !== "false";
    const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 100);
    const offset = parseInt(searchParams.get("offset") || "0");

    // Build query
    const supabase = await createServiceRoleClient();
    let query = supabase
      .from("knowledge_base")
      .select(
        "id, title, content, category, metadata, is_active, created_at, updated_at",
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
      console.error("[KnowledgeBase API] List error:", error);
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
    console.error("[KnowledgeBase API] Error:", error);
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
    const tAdmin = await getTranslations("Admin.serverActions");

    const authResult = await checkAdminAuth(tAdmin);
    if (authResult.error) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status },
      );
    }

    // Validate request body
    const body = await request.json();
    const parsed = CreateDocSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: tAdmin("invalidRequest"), details: parsed.error.flatten() },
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
      console.error("[KnowledgeBase API] Embedding error:", embeddingError);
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
        created_by: authResult.user!.id,
        is_active: true,
      })
      .select("id, title, category, created_at")
      .single();

    if (error) {
      console.error("[KnowledgeBase API] Insert error:", error);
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
    console.error("[KnowledgeBase API] Error:", error);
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
    const tAdmin = await getTranslations("Admin.serverActions");

    const authResult = await checkAdminAuth(tAdmin);
    if (authResult.error) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status },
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
      console.error("[KnowledgeBase API] Delete error:", error);
      return NextResponse.json(
        { error: "Failed to delete document" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[KnowledgeBase API] Error:", error);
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
    const tAdmin = await getTranslations("Admin.serverActions");

    const authResult = await checkAdminAuth(tAdmin);
    if (authResult.error) {
      return NextResponse.json(
        { error: authResult.error },
        { status: authResult.status },
      );
    }

    // Validate request body
    const body = await request.json();
    const parsed = UpdateDocSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: tAdmin("invalidRequest"), details: parsed.error.flatten() },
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

    // Regenerate embedding if content changed or explicitly requested
    if ((content || regenerateEmbedding) && (content || title)) {
      try {
        // Get current doc if we need its content
        if (!content || !title) {
          const { data: currentDoc } = await supabase
            .from("knowledge_base")
            .select("title, content")
            .eq("id", id)
            .single();

          if (currentDoc) {
            const textToEmbed = `${title || currentDoc.title}\n\n${content || currentDoc.content}`;
            updates.embedding = await generateEmbedding(textToEmbed);
          }
        } else {
          const textToEmbed = `${title}\n\n${content}`;
          updates.embedding = await generateEmbedding(textToEmbed);
        }
      } catch (embeddingError) {
        console.error(
          "[KnowledgeBase API] Embedding update error:",
          embeddingError,
        );
        // Continue without updating embedding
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
      console.error("[KnowledgeBase API] Update error:", error);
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
    console.error("[KnowledgeBase API] Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
