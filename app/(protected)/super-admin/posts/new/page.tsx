/**
 * =============================================================================
 * NEW
 * =============================================================================
 *
 * Page component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import { AdminPostEditor } from "@/components/super-admin/posts/post-editor";

/**
 * =============================================================================
 * NEW POST PAGE
 * =============================================================================
 *
 * The editor interface for creating new blog content.
 *
 * ARCHITECTURE:
 * - **Component Composition**: Wraps `AdminPostEditor` with `isNew={true}` prop.
 * - **Layout**: Simple wrapper to provide padding and context for the editor.
 */
export default function NewPostPage() {
  return (
    <div className="p-10">
      <AdminPostEditor isNew />
    </div>
  );
}
