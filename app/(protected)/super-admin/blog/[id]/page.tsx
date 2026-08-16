/**
 * =============================================================================
 * [ID]
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

import { notFound, redirect } from "next/navigation";
import { AdminPostEditor } from "@/components/super-admin/blog/post-editor";
import { AdminPageShell } from "@/components/super-admin/common/page-shell";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { posts, profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getUser } from "@/lib/auth/server";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Link from "next/link";

/**
 * =============================================================================
 * EDIT POST PAGE (SERVER COMPONENT)
 * =============================================================================
 *
 * Fetches post data on the server and passes it to the client editor.
 */
export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Admin auth guard
  const user = await getUser();
  if (!user) redirect("/login");
  const [profile] = await db
    .select({ role: profiles.role })
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);
  if (profile?.role !== "super-admin") redirect("/dashboard");

  // Fetch post
  const [post] = await db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      content: posts.content,
      excerpt: posts.excerpt,
      coverImage: posts.coverImage,
      published: posts.published,
      categoryId: posts.categoryId,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
      publishedAt: posts.publishedAt,
    })
    .from(posts)
    .where(eq(posts.id, id));

  if (!post) {
    notFound();
  }

  // Serialize dates to pass to client component
  // We can pass the spread post but need to ensure dates are strings or handle them
  // AdminPostEditor uses post.id, post.title etc.
  // It doesn't seem to use date fields for editing (only display maybe?)
  // Let's pass it as is, but we might get a warning about Date objects.
  // Better to plain objectify it.

  const serializedPost = {
    ...post,
    createdAt: post.createdAt?.toISOString() || null,
    updatedAt: post.updatedAt?.toISOString() || null,
    publishedAt: post.publishedAt?.toISOString() || null,
  };

  const t = await getTranslations("SuperAdmin.posts.editor");

  return (
    <AdminPageShell
      title={t("editTitle")}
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
      <AdminPostEditor post={serializedPost} />
    </AdminPageShell>
  );
}
