/**
 * ADMIN UTILITIES
 *
 * Helper functions for admin role verification and gating.
 */

import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { createServerClient } from "@/lib/supabase/server";

// Admin role types
/**
 * User Role type definition.
 */
export type UserRole = "user" | "admin" | "super-admin";

/**
 * Check if a user has platform admin (super-admin) privileges.
 */
export function isAdmin(role: string | null | undefined): boolean {
  return role === "super-admin";
}

/**
 * Get current user's role from the database.
 * Returns null if user is not authenticated or not found.
 */
export async function getCurrentUserRole(): Promise<UserRole | null> {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const [profile] = await db
      .select({ role: profiles.role })
      .from(profiles)
      .where(eq(profiles.id, user.id));

    return (profile?.role as UserRole) || "user";
  } catch {
    return null;
  }
}

/**
 * Verify the current user is a super-admin.
 * Returns user metadata if admin, null otherwise.
 */
export async function verifyAdmin(): Promise<{
  id: unknown;
  userId: string;
  email: string;
  role: UserRole;
} | null> {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const [profile] = await db
      .select({ id: profiles.id, role: profiles.role, email: profiles.email })
      .from(profiles)
      .where(eq(profiles.id, user.id));

    const role = (profile?.role as UserRole) || "user";

    if (role !== "super-admin") return null;

    return {
      id: profile.id,
      userId: user.id,
      email: profile.email ?? user.email ?? "",
      role,
    };
  } catch {
    return null;
  }
}

/**
 * Get user role by user ID.
 */
export async function getUserRole(userId: string): Promise<UserRole> {
  try {
    const [profile] = await db
      .select({ role: profiles.role })
      .from(profiles)
      .where(eq(profiles.id, userId));

    return (profile?.role as UserRole) || "user";
  } catch {
    return "user";
  }
}
