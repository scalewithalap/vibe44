/**
 * =============================================================================
 * KNOWLEDGE BASE
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { profiles, knowledgeBase } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { KnowledgeBaseManager } from "@/components/super-admin/knowledge-base/knowledge-base-manager";
import { AdminPageShell } from "@/components/super-admin/common/page-shell";
import { getTranslations } from "next-intl/server";
import { generatePageMetadata } from "@/lib/seo";

/**
 * Generate Metadata.
 */
export async function generateMetadata() {
  const t = await getTranslations("SuperAdmin.knowledgeBase");
  return generatePageMetadata({
    title: t("metaTitle"),
    description: t("metaDescription"),
    noIndex: true,
  });
}

export default async function KnowledgeBasePage() {
  const t = await getTranslations("SuperAdmin.knowledgeBase");
  const supabase = await createServerClient();

  // 1. Auth Check
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // 2. Admin Role Check
  const [profile] = await db
    .select({ role: profiles.role })
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);

  if (profile?.role !== "super-admin") {
    redirect("/dashboard");
  }

  // 3. Fetch Initial Documents
  const documents = await db
    .select({
      id: knowledgeBase.id,
      title: knowledgeBase.title,
      content: knowledgeBase.content,
      category: knowledgeBase.category,
      metadata: knowledgeBase.metadata,
      isActive: knowledgeBase.isActive,
      embeddingStatus: knowledgeBase.embeddingStatus,
      createdBy: knowledgeBase.createdBy,
      createdAt: knowledgeBase.createdAt,
      updatedAt: knowledgeBase.updatedAt,
    })
    .from(knowledgeBase)
    .orderBy(desc(knowledgeBase.createdAt))
    .limit(100);

  return (
    <AdminPageShell title={t("title")} description={t("description")}>
      <KnowledgeBaseManager initialDocuments={documents} />
    </AdminPageShell>
  );
}
