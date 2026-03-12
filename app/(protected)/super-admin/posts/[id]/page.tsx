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
import { AdminPostEditor } from "@/components/super-admin/posts/post-editor";
import { db } from "@/lib/db";
import { posts, profiles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getUser } from "@/lib/auth/server";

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

  return (
    <div className="p-3 md:p-10">
      <AdminPostEditor post={serializedPost} />
    </div>
  );
}
