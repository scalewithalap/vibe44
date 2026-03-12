/**
 * =============================================================================
 * POSTS
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Edit, Plus, Trash2, Eye } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useCSRF } from "@/components/providers/csrf-provider";

interface Post {
  id: string;
  title: string;
  slug: string;
  published: boolean;
  createdAt: string;
  authorId: string;
}

/**
 * =============================================================================
 * ADMIN POSTS PAGE
 * =============================================================================
 *
 * Content management interface for the blog.
 *
 * ARCHITECTURE:
 * - **Data Fetching**: Client-side fetching for admin actions (delete, create).
 * - **Role-Based Access**: Checks for 403 status to redirect unauthorized users.
 * - **Glassmorphism 2.0**: Table container uses `bg-white/40` and `backdrop-blur-xl`.
 */
export default function AdminPostsPage() {
  const t = useTranslations("SuperAdmin.posts");
  const tCommon = useTranslations("Common");
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { csrfFetch } = useCSRF();

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/posts");
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      } else {
        // If 403, redirect or show error
        if (res.status === 403) {
          toast.error(t("table.deleteError")); // Generic error for unauthorized
          router.push("/dashboard");
        }
      }
    } catch {
      console.error("Failed to fetch posts");
    } finally {
      setLoading(false);
    }
  }, [router, t]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(t("table.deleteConfirm", { title }))) return;

    try {
      const res = await csrfFetch(`/api/admin/posts/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setPosts(posts.filter((p) => p.id !== id));
        toast.success(t("table.deleteSuccess"));
      } else {
        toast.error(t("table.deleteError"));
      }
    } catch {
      toast.error(t("table.deleteError"));
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <span className="animate-spin text-3xl">⏳</span>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-3 md:space-y-6 md:p-10">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            {t("title")}
          </h1>
          <p className="text-muted-foreground">{t("description")}</p>
        </div>
        <Button asChild>
          <Link href="/super-admin/posts/new">
            <Plus className="mr-2 h-4 w-4" />
            {t("create")}
          </Link>
        </Button>
      </div>

      <div className="rounded-xl border border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{tCommon("Labels.title")}</TableHead>
              <TableHead>{tCommon("Labels.slug")}</TableHead>
              <TableHead>{tCommon("Labels.status")}</TableHead>
              <TableHead>{tCommon("Labels.date")}</TableHead>
              <TableHead className="text-right">
                {tCommon("Labels.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  {t("table.empty")}
                </TableCell>
              </TableRow>
            ) : (
              posts.map((post) => (
                <TableRow key={post.id}>
                  <TableCell className="font-medium">{post.title}</TableCell>
                  <TableCell className="text-muted-foreground text-sm font-mono">
                    /{post.slug}
                  </TableCell>
                  <TableCell>
                    <Badge variant={post.published ? "default" : "secondary"}>
                      {post.published
                        ? tCommon("Labels.published")
                        : tCommon("Labels.draft")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(post.createdAt), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        asChild
                        title={t("table.view")}
                      >
                        <Link href={`/blog/${post.slug}`} target="_blank">
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        asChild
                        title={t("table.edit")}
                      >
                        <Link href={`/super-admin/posts/${post.id}`}>
                          <Edit className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(post.id, post.title)}
                        title={t("table.delete")}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
