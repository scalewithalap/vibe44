/**
 * =============================================================================
 * BLOG CARD
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { BlogPost } from "@/lib/blog";

/**
 * Blog Card component.
 */
export function BlogCard({ post }: { post: BlogPost }) {
  const category = post.categoryName || "Uncategorized";
  const categoryIcon = post.categoryIcon || "📄";
  const date = new Date(post.date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Link href={`/blog/${post.slug}`} className="block h-full group">
      <div className="flex flex-col h-full bg-card border border-border/50 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-primary/20">
        {/* Image - Aspect Video */}
        <div className="aspect-video relative overflow-hidden bg-muted">
          {post.image ? (
            <Image
              src={post.image}
              alt={post.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 bg-linear-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
              <span className="text-4xl opacity-20 font-heading font-bold">
                {post.title.charAt(0)}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex flex-col flex-1 p-6">
          {/* Top Meta: Icon/Category + Date */}
          <div className="flex items-center gap-3 text-xs font-semibold mb-3">
            <span className="text-orange-500 flex items-center gap-1">
              {categoryIcon} {category}
            </span>
            <span className="text-muted-foreground/60">•</span>
            <span className="text-muted-foreground">{date}</span>
          </div>

          {/* Title */}
          <h3 className="text-xl font-heading font-bold leading-tight mb-3 text-foreground group-hover:text-primary transition-colors line-clamp-2">
            {post.title}
          </h3>

          {/* Excerpt */}
          <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-1 leading-relaxed">
            {post.description}
          </p>

          {/* Footer Link */}
          <div className="flex items-center text-sm font-semibold text-orange-500 mt-auto group/link">
            Learn More
            <ArrowRight className="ml-1 w-4 h-4 transition-transform duration-300 group-hover/link:translate-x-1" />
          </div>
        </div>
      </div>
    </Link>
  );
}
