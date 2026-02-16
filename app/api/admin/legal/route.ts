/**
 * =============================================================================
 * ADMIN LEGAL DOCUMENTS API
 * =============================================================================
 *
 * GET  - List all legal documents
 * POST - Generate a new legal document
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import {
  generateLegalDocument,
  getAllLegalDocuments,
  getLegalDocumentsByType,
} from "@/lib/legal-generator";
import type { LegalDocType } from "@/lib/db/schema";

// Admin check helper
async function isAdmin(userId: string): Promise<boolean> {
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);

  return profile?.role === "super-admin";
}

// GET /api/admin/legal - List all legal documents
/**
 * Handles GET requests for admin legal.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET(request: Request) {
  try {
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

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") as LegalDocType | null;

    let documents;
    if (type) {
      documents = await getLegalDocumentsByType(type);
    } else {
      documents = await getAllLegalDocuments();
    }

    return NextResponse.json(documents);
  } catch (error) {
    console.error("Legal documents GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch legal documents" },
      { status: 500 },
    );
  }
}

// POST /api/admin/legal - Generate a new legal document
/**
 * Handles POST requests for admin legal.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function POST(request: Request) {
  try {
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

    const { type } = await request.json();

    if (
      !type ||
      ![
        "privacy_policy",
        "terms_of_service",
        "cookie_policy",
        "refund_policy",
      ].includes(type)
    ) {
      return NextResponse.json(
        { error: "Invalid document type" },
        { status: 400 },
      );
    }

    const document = await generateLegalDocument(type as LegalDocType);

    return NextResponse.json({
      success: true,
      document,
    });
  } catch (error) {
    console.error("Legal document generation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate document",
      },
      { status: 500 },
    );
  }
}
