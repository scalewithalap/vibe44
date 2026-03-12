/**
 * BLOG POST PAGE
 *
 * Renders MDX content using next-mdx-remote.
 * Features a glassmorphic container for the article content to separate it
 * from the marketing background.
 */

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Button } from "@/components/ui/button";
import { getPostBySlug, getAllPosts } from "@/lib/blog";
import { Badge } from "@/components/ui/badge";
import { getTranslations } from "next-intl/server";
import { isBlogEnabled } from "@/lib/config/app";
import {
  generateArticleMetadata,
  generateArticleSchema,
  siteConfig,
} from "@/lib/seo";
import { JsonLd } from "@/components/global/json-ld";

// -----------------------------------------------------------------------------
// METADATA
// -----------------------------------------------------------------------------

interface PageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Generate Metadata.
 */
export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const store = await cookies();
  const locale = store.get("NEXT_LOCALE")?.value || "en";
  const post = await getPostBySlug(slug, locale);
  const t = await getTranslations("Blog");

  if (!post) {
    return { title: t("postNotFound") };
  }

  return generateArticleMetadata({
    title: post.title,
    description: post.description,
    publishedTime: post.date,
    authors: [post.author],
    tags: post.tags,
    keywords: post.tags,
  });
}

// -----------------------------------------------------------------------------
// STATIC GENERATION
// -----------------------------------------------------------------------------

/**
 * Generate Static Params.
 */
export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

// -----------------------------------------------------------------------------
// MDX COMPONENTS
// -----------------------------------------------------------------------------

const components = {
  // Add custom components here to use in MDX
  // Alert: (props) => <div className="border p-4 rounded" {...props} />
};

// -----------------------------------------------------------------------------
// PAGE COMPONENT
// -----------------------------------------------------------------------------

export default async function BlogPostPage({ params }: PageProps) {
  if (!isBlogEnabled()) redirect("/");

  const { slug } = await params;
  const store = await cookies();
  const locale = store.get("NEXT_LOCALE")?.value || "en";
  const post = await getPostBySlug(slug, locale);
  const t = await getTranslations("Blog");

  if (!post) {
    notFound();
  }

  return (
    <article className="pt-24 pb-12 md:pt-32 md:pb-24">
      <JsonLd
        data={generateArticleSchema({
          title: post.title,
          description: post.description,
          url: `${siteConfig.url}/blog/${slug}`,
          imageUrl: `${siteConfig.url}${siteConfig.ogImage}`,
          publishedTime: post.date,
          authorName: post.author,
        })}
      />
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl">
          {/* Back link */}
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="mb-4 md:mb-8 pl-0 hover:bg-transparent hover:text-primary"
          >
            <Link href="/blog">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("backToBlog")}
            </Link>
          </Button>

          <div className="rounded-xl border border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm p-4 md:p-12">
            {/* Header */}
            <header className="mb-6 md:mb-12">
              <div className="flex gap-2 mb-4 md:mb-6">
                {post.tags?.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
              <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-4xl md:text-5xl mb-4 md:mb-6">
                {post.title}
              </h1>
              <p className="text-base md:text-xl text-muted-foreground mb-4 md:mb-8">
                {post.description}
              </p>

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground border-y border-white/10 py-4">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span className="font-medium text-foreground">
                    {post.author}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {new Date(post.date).toLocaleDateString(locale, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>{post.readingTime}</span>
                </div>
              </div>
            </header>

            {/* Content */}
            <div className="prose prose-neutral dark:prose-invert max-w-none prose-headings:font-heading prose-a:text-primary hover:prose-a:text-primary/80">
              <MDXRemote source={post.content} components={components} />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
