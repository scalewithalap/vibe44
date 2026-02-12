/**
 * =============================================================================
 * BLOG LISTING PAGE
 * =============================================================================
 *
 * Lists all published blog posts.
 *
 * ARCHITECTURE:
 * - **Server-Side Generation**: Fetches posts at build time (or revalidation).
 * - **Grid Layout**: Responsive grid of `BlogCard` components.
 * - **Visuals**: Clean typography-focused header with glassmorphic cards below.
 */

import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { getAllPosts } from "@/lib/blog";
import { BlogCard } from "@/components/blog/blog-card";
import { config } from "@/lib/config";

export async function generateMetadata() {
  const t = await getTranslations("Blog");
  return {
    title: t("metaTitle", { company: config.app.shortName }),
    description: t("metaDescription", { company: config.app.shortName }),
  };
}

export default async function BlogPage() {
  const store = await cookies();
  const locale = store.get("NEXT_LOCALE")?.value || "en";
  const posts = await getAllPosts(locale);
  const t = await getTranslations("Blog");

  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl mb-4">
            {t("title")}
          </h1>
          <p className="text-lg text-muted-foreground">
            {t("description", { company: config.app.shortName })}
          </p>
        </div>

        {/* Posts Grid */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
          {posts.length === 0 && (
            <div className="col-span-full text-center py-20 text-muted-foreground">
              {t("noPosts")}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
