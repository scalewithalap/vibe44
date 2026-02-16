/**
 * =============================================================================
 * [ID]
 * =============================================================================
 *
 * Page component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

import { notFound } from "next/navigation";
import { AdminPostEditor } from "@/components/super-admin/posts/post-editor";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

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

  // Fetch post
  const [post] = await db.select().from(posts).where(eq(posts.id, id));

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
    <div className="p-10">
      <AdminPostEditor post={serializedPost} />
    </div>
  );
}
