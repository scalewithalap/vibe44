"use client";

// =============================================================================
// IMPORTS
// =============================================================================
import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Calendar, Clock, ArrowRight } from "lucide-react";

import { BlogPost } from "@/lib/blog";

/**
 * @component BlogCard
 * @description Displays a preview of a blog post including image, title, and metadata. Uses glassmorphism styling and hover effects.
 *
 * @param {BlogPost} post - The blog post data object.
 */
export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <Card className="group overflow-hidden border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl transition-all hover:border-indigo-500/50 hover:shadow-lg hover:shadow-indigo-500/10">
      <div className="aspect-video relative overflow-hidden">
        {post.image ? (
          <Image
            src={post.image}
            alt={post.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-linear-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
            <span className="text-4xl text-white/10 font-bold font-heading">
              {post.title[0]}
            </span>
          </div>
        )}
        <Badge className="absolute top-4 left-4 bg-black/60 hover:bg-black/80 backdrop-blur-md border-white/10">
          {post.tags && post.tags.length > 0 ? post.tags[0] : "Article"}
        </Badge>
      </div>
      <CardHeader>
        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
          <div className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {new Date(post.date).toLocaleDateString()}
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {post.readingTime}
          </div>
        </div>
        <CardTitle className="line-clamp-2 text-xl font-heading group-hover:text-indigo-400 transition-colors">
          {post.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-3">
          {post.description}
        </p>
      </CardContent>
      <CardFooter>
        <Link
          href={`/blog/${post.slug}`}
          className="text-sm font-medium text-indigo-400 hover:text-indigo-300 flex items-center gap-2 group-hover:gap-3 transition-all"
        >
          Read Article
          <ArrowRight className="h-4 w-4" />
        </Link>
      </CardFooter>
    </Card>
  );
}
