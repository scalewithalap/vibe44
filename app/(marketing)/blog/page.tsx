/**
 * =============================================================================
 * BLOG LISTING PAGE
 * =============================================================================
 *
 * Lists all published blog posts with real category filtering.
 *
 * ARCHITECTURE:
 * - **Server-Side Generation**: Fetches posts + categories at build time.
 * - **Grid Layout**: Responsive grid of `BlogCard` components.
 * - **Dynamic Categories**: Tabs derived from DB blog_categories table.
 */

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getAllPosts, getAllCategories } from "@/lib/blog";
import { BlogHero } from "@/components/marketing/blog/blog-hero";
import { BlogSearch } from "@/components/marketing/blog/blog-search";
import { config } from "@/lib/config";
import { isBlogEnabled } from "@/lib/config/app";
import { generatePageMetadata } from "@/lib/seo";

/**
 * Generate Metadata.
 */
export async function generateMetadata() {
  const t = await getTranslations("Blog");
  return generatePageMetadata({
    title: t("metaTitle", { company: config.app.shortName }),
    description: t("metaDescription", { company: config.app.shortName }),
    keywords: ["blog", "articles", "tutorials"],
  });
}

export default async function BlogPage() {
  if (!isBlogEnabled()) redirect("/");

  const store = await cookies();
  const locale = store.get("NEXT_LOCALE")?.value || "en";
  const [posts, categories] = await Promise.all([
    getAllPosts(locale),
    getAllCategories(),
  ]);

  return (
    <div className="min-h-screen">
      <BlogHero />

      <section className="pb-12 md:pb-24">
        <div className="container mx-auto px-4 max-w-7xl">
          <BlogSearch posts={posts} categories={categories} />
        </div>
      </section>
    </div>
  );
}
