/**
 * =============================================================================
 * ADMIN BLOG CATEGORIES API
 * =============================================================================
 *
 * API route for super-admins to list and create blog categories.
 *
 * GET  — List all categories
 * POST — Create a new category
 * =============================================================================
 */

import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { blogCategories, profiles } from "@/lib/db/schema";
import { eq, asc } from "drizzle-orm";

async function isSuperAdmin(userId: string): Promise<boolean> {
  const [profile] = await db
    .select({ role: profiles.role })
    .from(profiles)
    .where(eq(profiles.id, userId));
  return profile?.role === "super-admin";
}

// GET /api/admin/blog-categories — List all categories
/**
 * Handles GET requests for admin blog categories.
 * @param request - Next.js request object
 * @returns JSON response
 */
export async function GET() {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!(await isSuperAdmin(user.id))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const categories = await db
      .select()
      .from(blogCategories)
      .orderBy(asc(blogCategories.name));

    return NextResponse.json(categories);
  } catch (error) {
    console.error("Blog categories GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 },
    );
  }
}

// POST /api/admin/blog-categories — Create a new category
/**
 * Handles POST requests for admin blog categories.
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

    if (!(await isSuperAdmin(user.id))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { name, slug, icon } = body;

    if (!name || !slug) {
      return NextResponse.json(
        { error: "Name and slug are required" },
        { status: 400 },
      );
    }

    const [newCategory] = await db
      .insert(blogCategories)
      .values({
        name,
        slug,
        icon: icon || "📄",
      })
      .returning();

    return NextResponse.json(newCategory, { status: 201 });
  } catch (error) {
    console.error("Blog categories POST error:", error);
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 },
    );
  }
}
