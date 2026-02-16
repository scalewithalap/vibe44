/**
 * =============================================================================
 * ADMIN DASHBOARD PAGE
 * =============================================================================
 *
 * Main entry point for the admin area at /admin.
 * Redirects to the posts management view by default.
 * =============================================================================
 */

import { redirect } from "next/navigation";

/**
 * Admin Page component.
 */
export default function AdminPage() {
  redirect("/super-admin/posts");
}
