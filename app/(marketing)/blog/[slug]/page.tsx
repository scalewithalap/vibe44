/**
 * =============================================================================
 * BLOG POST PAGE
 * =============================================================================
 *
 * Premium editorial layout for individual blog posts.
 * Matches the reference image with centered header, large cover image below,
 * and a two-column sticky sidebar layout.
 *
 * ARCHITECTURE:
 * - Centered Page Header (Category, Title, Excerpt)
 * - Hero Image (Rounded, below header)
 * - Two-Column Content Grid:
 *    - Sticky Sidebar (Left): Search, TOC, Newsletter
 *    - Main Column (Right): Author Meta, Share Actions, MDX Content
 *
 * DESIGN: Editorial Glassmorphism 2.0
 * =============================================================================
 */

import Link from "next/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { ArrowLeft, Clock, Search } from "lucide-react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { NewsletterForm } from "@/components/global/newsletter-form";
import { CopyLinkButton } from "@/components/marketing/blog/copy-link-button";

// -----------------------------------------------------------------------------
// TYPES & HELPERS
// -----------------------------------------------------------------------------

interface Heading {
  level: number;
  text: string;
  id: string;
}

/**
 * Utility to generate a consistent slug from text.
 */
function getSlug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

/**
 * Extracts ONLY H2 headings from markdown content to build a TOC.
 */
function extractHeadings(content: string): Heading[] {
  const headingRegex = /^(#{2})\s+(.*)$/gm;
  const headings: Heading[] = [];
  const seenIds: Record<string, number> = {};
  let match;

  while ((match = headingRegex.exec(content)) !== null) {
    const level = 2; // Always level 2 now
    const text = match[2].replace(/\[(.*?)\]\(.*?\)/g, "$1"); // remove markdown links
    let id = getSlug(text);

    if (seenIds[id] !== undefined) {
      seenIds[id]++;
      id = `${id}-${seenIds[id]}`;
    } else {
      seenIds[id] = 0;
    }

    headings.push({ level, text, id });
  }

  return headings;
}

/**
 * Utility to extract raw text from React Node children recursively.
 */
function extractText(node: any): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return node.toString();
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (node && typeof node === "object" && node.props && node.props.children) {
    return extractText(node.props.children);
  }
  return "";
}

/**
 * Custom components for MDXRemote to auto-generate IDs for headings.
 */
const mdxComponents = {
  h2: ({ children, ...props }: any) => {
    const text = extractText(children);
    const id = getSlug(text);
    // Simple deduplication fallback for anchor ID matching if necessary
    return (
      <h2 id={id} className="scroll-m-20" {...props}>
        {children}
      </h2>
    );
  },
};

interface PageProps {
  params: Promise<{ slug: string }>;
}

// -----------------------------------------------------------------------------
// METADATA & STATIC GENERATION
// -----------------------------------------------------------------------------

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
    ...(post.image && { images: [post.image] }),
  });
}

/**
 * Generate Static Params.
 */
export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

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

  // Related posts
  const allPosts = await getAllPosts(locale);
  const relatedPosts = allPosts
    .filter((p) => p.slug !== post.slug && p.category === post.category)
    .slice(0, 3);

  const formattedDate = new Date(post.date).toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const articleUrl = `${siteConfig.url}/${locale}/blog/${slug}`;
  const xShareUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(articleUrl)}`;
  const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(articleUrl)}`;
  const headings = extractHeadings(post.content);

  return (
    <div className="relative min-h-screen bg-background">
      <JsonLd
        data={generateArticleSchema({
          title: post.title,
          description: post.description,
          url: articleUrl,
          imageUrl: post.image || `${siteConfig.url}${siteConfig.ogImage}`,
          publishedTime: post.date,
          authorName: post.author,
        })}
      />

      {/* ================================================================= */}
      {/* 1. HEADER SECTION (Centered)                                      */}
      {/* ================================================================= */}
      <section className="pt-24 pb-8 md:pt-32 text-center">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Category Pill */}
          <div className="flex justify-center mb-4">
            <span className="text-primary font-bold text-xs tracking-widest uppercase py-1 px-3 bg-primary/10 rounded-full border border-primary/20">
              {post.categoryIcon} {post.categoryName}
            </span>
          </div>

          {/* Large Title */}
          <h1 className="font-heading text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground leading-[1.1] mb-4">
            {post.title}
          </h1>

          {/* Subtitle / Excerpt */}
          {post.description && (
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              {post.description}
            </p>
          )}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. COVER IMAGE SECTION                                            */}
      {/* ================================================================= */}
      <section className="container mx-auto px-6 max-w-6xl pb-12">
        <div className="relative aspect-video w-full rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl border border-border/50 bg-muted">
          {post.image ? (
            <Image
              src={post.image}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 1200px) 100vw, 1200px"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-linear-to-br from-indigo-950 via-slate-900 to-black flex items-center justify-center">
              <span className="text-8xl opacity-10 font-heading font-bold">
                {post.title.charAt(0)}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. MAIN CONTENT GRID (Sidebar + Main)                             */}
      {/* ================================================================= */}
      <section className="container mx-auto px-4 max-w-6xl pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* --- A. LEFT SIDEBAR (Sticky) --- */}
          <aside className="lg:col-span-4 space-y-10 lg:block">
            <div className="lg:sticky lg:top-24 space-y-10">
              {/* Search Box */}
              <div className="space-y-3">
                <div className="relative group">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-foreground" />
                  <Input
                    placeholder={t("searchPlaceholder")}
                    className="pl-10 h-11 bg-background border-border hover:border-foreground/20 transition-all focus-visible:ring-primary/20"
                  />
                </div>
              </div>

              {/* Table of Contents */}
              {headings.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-heading font-bold text-sm uppercase tracking-widest text-muted-foreground/80">
                    {t("contentsTitle")}
                  </h3>
                  <nav className="flex flex-col gap-1.5 border-l border-border/50 ml-1">
                    <a
                      href="#"
                      className="group flex items-center gap-2 pl-4 py-1 text-sm font-medium border-l border-transparent -ml-px hover:text-primary transition-all text-primary"
                    >
                      {t("tocIntro")}
                    </a>
                    {headings.map((heading, idx) => (
                      <a
                        key={`${heading.id}-${idx}`}
                        href={`#${heading.id}`}
                        className={`group flex items-center gap-2 pl-4 py-1 text-sm transition-all border-l border-transparent -ml-px hover:border-primary/50 hover:text-foreground text-muted-foreground`}
                      >
                        {heading.text}
                      </a>
                    ))}
                  </nav>
                </div>
              )}

              {/* Newsletter Box */}
              <div className="rounded-2xl border border-border/50 bg-primary/5 px-6 py-4 space-y-4 backdrop-blur-sm shadow-xs">
                <Badge
                  variant="outline"
                  className="bg-primary/10 text-primary border-primary/20"
                >
                  {t("newsletterBadge")}
                </Badge>
                <div className="space-y-2">
                  <h4 className="font-heading font-bold text-lg leading-tight">
                    {t("newsletterTitle")}
                  </h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {t("newsletterDesc")}
                  </p>
                </div>
                <NewsletterForm variant="inline" />
              </div>

              {/* Tag Cloud (Optional) */}
              {post.tags && post.tags.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-heading font-bold text-sm uppercase tracking-widest text-muted-foreground/80">
                    {t("tagsTitle")}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="bg-muted hover:bg-muted/80 text-foreground/80 font-medium cursor-pointer"
                      >
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* --- B. MAIN CONTENT COLUMN --- */}
          <main className="lg:col-span-8">
            {/* Top Author Meta Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-10 mb-10 border-b border-border/50">
              <div className="flex items-center gap-4">
                <Avatar
                  size="lg"
                  className="border-2 border-primary/20 shadow-sm"
                >
                  <AvatarImage src="" />
                  <AvatarFallback className="bg-primary/10 text-primary font-bold">
                    {post.author.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-0.5">
                  <h4 className="font-bold text-foreground leading-none">
                    {post.author}
                  </h4>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span>{formattedDate}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {post.readingTime}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pr-1">
                {/* Share Buttons */}
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    asChild
                    className="h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-muted"
                    title={t("shareX")}
                  >
                    <Link
                      href={xShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    asChild
                    className="h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-muted"
                    title={t("shareLinkedIn")}
                  >
                    <Link
                      href={linkedInShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                    </Link>
                  </Button>
                </div>
                {/* Share Actions */}
                <CopyLinkButton />
              </div>
            </div>

            {/* Article Body */}
            <div className="prose prose-lg prose-neutral dark:prose-invert max-w-none prose-headings:font-heading prose-headings:tracking-tight prose-a:text-primary hover:prose-a:text-primary/80 prose-a:no-underline hover:prose-a:underline prose-img:rounded-2xl prose-img:shadow-xl prose-pre:bg-muted/50 prose-pre:border prose-pre:border-border prose-blockquote:border-l-primary prose-blockquote:bg-primary/5 prose-blockquote:rounded-r-xl prose-blockquote:py-2 prose-blockquote:italic">
              <MDXRemote source={post.content} components={mdxComponents} />
            </div>

            {/* Post Nav / Bottom Meta */}
            <div className="mt-20 pt-10 border-t border-border/50 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex flex-wrap gap-2">
                {post.tags?.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="rounded-full px-4 border-border text-muted-foreground hover:border-primary/30 transition-colors"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
              <Button
                variant="ghost"
                size="sm"
                asChild
                className="text-muted-foreground"
              >
                <Link href="/blog" className="group">
                  <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
                  {t("backToBlog")}
                </Link>
              </Button>
            </div>
          </main>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. RELATED POSTS                                                  */}
      {/* ================================================================= */}
      {relatedPosts.length > 0 && (
        <section className="border-t border-border/50 bg-muted/20">
          <div className="container mx-auto px-4 max-w-6xl py-20 md:py-32">
            <div className="text-center space-y-4 mb-16 px-4">
              <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight">
                {t("recommendedTitle")}
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                {t("recommendedDesc")}
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {relatedPosts.map((related) => {
                const relatedDate = new Date(related.date).toLocaleDateString(
                  locale,
                  {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  },
                );

                return (
                  <Link
                    key={related.slug}
                    href={`/blog/${related.slug}`}
                    className="group block h-full"
                  >
                    <div className="flex flex-col h-full bg-card border border-border/50 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-primary/20">
                      <div className="aspect-video relative overflow-hidden bg-muted">
                        {related.image ? (
                          <Image
                            src={related.image}
                            alt={related.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                        ) : (
                          <div className="absolute inset-0 bg-linear-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
                            <span className="text-4xl opacity-20 font-heading font-bold">
                              {related.title.charAt(0)}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col flex-1 p-6">
                        <div className="flex items-center gap-2 text-xs font-semibold mb-3">
                          <span className="text-primary">
                            {related.categoryIcon} {related.categoryName}
                          </span>
                          <span className="text-muted-foreground/40">•</span>
                          <span className="text-muted-foreground">
                            {relatedDate}
                          </span>
                        </div>
                        <h3 className="text-lg font-heading font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                          {related.title}
                        </h3>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
