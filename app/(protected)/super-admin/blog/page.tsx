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
import { AdminPageShell } from "@/components/super-admin/common/page-shell";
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
      const res = await fetch("/api/super-admin/blog");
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
      const res = await csrfFetch(`/api/super-admin/blog/${id}`, {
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
    <AdminPageShell
      title={t("title")}
      description={t("description")}
      headerAction={
        <Button asChild>
          <Link href="/super-admin/blog/new">
            <Plus className="mr-2 h-4 w-4" />
            {t("create")}
          </Link>
        </Button>
      }
    >
      <div className="rounded-xl border border-border bg-background/50 backdrop-blur-xl shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/50">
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
                <TableRow
                  key={post.id}
                  className="hover:bg-muted/50 border-border/50 transition-colors"
                >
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
                        <Link href={`/super-admin/blog/${post.id}`}>
                          <Edit className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive/80"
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
    </AdminPageShell>
  );
}
