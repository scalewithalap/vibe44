/**
 * =============================================================================
 * NEW
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

"use client";

import { AdminPostEditor } from "@/components/super-admin/blog/post-editor";
import { AdminPageShell } from "@/components/super-admin/common/page-shell";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";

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
  const t = useTranslations("SuperAdmin.posts.editor");

  return (
    <AdminPageShell
      title={t("createTitle")}
      description={t("description")}
      headerAction={
        <Button variant="outline" size="sm" asChild>
          <Link href="/super-admin/blog">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("back")}
          </Link>
        </Button>
      }
    >
      <AdminPostEditor isNew />
    </AdminPageShell>
  );
}
