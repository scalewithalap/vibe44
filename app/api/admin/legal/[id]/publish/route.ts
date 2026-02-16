/**
 * =============================================================================
 * ADMIN LEGAL DOCUMENT PUBLISH API
 * =============================================================================
 *
 * POST - Publish a legal document
 * DELETE - Unpublish a legal document
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import {
  publishLegalDocument,
  unpublishLegalDocument,
} from "@/lib/legal-generator";

// Admin check helper
async function isAdmin(userId: string): Promise<boolean> {
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);

  return profile?.role === "super-admin";
}

// POST /api/admin/legal/[id]/publish - Publish a document
/**
 * Handles POST requests for admin legal [id] publish.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!(await isAdmin(user.id))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const document = await publishLegalDocument(id);

    return NextResponse.json({
      success: true,
      document,
    });
  } catch (error) {
    console.error("Legal document publish error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to publish document",
      },
      { status: 500 },
    );
  }
}

// DELETE /api/admin/legal/[id]/publish - Unpublish a document
/**
 * Handles DELETE requests for admin legal [id] publish.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!(await isAdmin(user.id))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const document = await unpublishLegalDocument(id);

    return NextResponse.json({
      success: true,
      document,
    });
  } catch (error) {
    console.error("Legal document unpublish error:", error);
    return NextResponse.json(
      { error: "Failed to unpublish document" },
      { status: 500 },
    );
  }
}
