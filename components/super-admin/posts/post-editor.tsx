/**
 * =============================================================================
 * POST EDITOR
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useTranslations } from "next-intl";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Bold,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Image as ImageIcon,
  Code,
  Save,
  Send,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import { useCSRF } from "@/components/providers/csrf-provider";
import { cn } from "@/lib/utils";
import { z } from "zod";

const postSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long"),
  slug: z
    .string()
    .min(1, "Slug is required")
    .max(200, "Slug too long")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must be lowercase alphanumeric with hyphens (e.g. my-post-title)",
    ),
  content: z
    .string()
    .min(1, "Content is required")
    .max(50000, "Content too long"),
  excerpt: z.string().max(500, "Excerpt too long").optional().default(""),
  coverImage: z
    .string()
    .url("Cover image must be a valid URL")
    .or(z.literal(""))
    .optional()
    .default(""),
  published: z.boolean(),
  categoryId: z.string().nullable(),
});

/**
 * Serialized post data with ISO date strings instead of Date objects.
 * Used when receiving post data from a Server Component.
 */
interface SerializedPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string | null;
  coverImage?: string | null;
  published: boolean | null;
  categoryId?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
}

/**
 * @component AdminPostEditor
 * @description A rich text editor interface for creating and managing blog posts.
 * Includes a toolbar for formatting and saving drafts.
 *
 * @prop {boolean} isNew - Whether creating a new post
 * @prop {SerializedPost} post - Existing post data to edit
 */

export function AdminPostEditor({
  isNew = false,
  post,
}: {
  isNew?: boolean;
  post?: SerializedPost;
}) {
  const t = useTranslations("SuperAdmin.posts.editor");
  const router = useRouter();
  const { csrfFetch } = useCSRF();

  const [title, setTitle] = useState(post?.title || "");
  const [slug, setSlug] = useState(post?.slug || "");
  const [content, setContent] = useState(post?.content || "");
  const [excerpt, setExcerpt] = useState(post?.excerpt || "");
  const [coverImage, setCoverImage] = useState(post?.coverImage || "");
  const [published, setPublished] = useState(post?.published || false);
  const [categoryId, setCategoryId] = useState(post?.categoryId || "");
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch categories on mount
  useEffect(() => {
    fetch("/api/admin/blog-categories")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Category[]) => setCategories(data))
      .catch(() => setCategories([]));
  }, []);

  // Update state if post prop changes (e.g. revalidation)
  useEffect(() => {
    if (post) {
      setTitle(post.title);
      setSlug(post.slug);
      setContent(post.content);
      setExcerpt(post.excerpt || "");
      setCoverImage(post.coverImage || "");
      setPublished(post.published || false);
      setCategoryId(post.categoryId || "");
    }
  }, [post]);

  const handleSave = async (shouldPublish: boolean) => {
    const parsed = postSchema.safeParse({
      title,
      slug,
      content,
      excerpt,
      coverImage,
      published: shouldPublish,
      categoryId: categoryId || null,
    });

    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      toast.error(firstError?.message || t("validationError"));
      return;
    }

    setLoading(true);
    try {
      const url = isNew ? "/api/admin/posts" : `/api/admin/posts/${post?.id}`;

      const method = isNew ? "POST" : "PATCH";

      const res = await csrfFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || t("saveError"));
      }

      const savedPost = await res.json();

      setPublished(shouldPublish);

      toast.success(shouldPublish ? t("publishSuccess") : t("draftSuccess"));

      if (isNew) {
        router.push(`/super-admin/posts/${savedPost.id}`);
      } else {
        router.refresh();
      }
    } catch (error) {
      console.error(error);
      toast.error(t("saveError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="font-heading">
              {isNew ? t("createTitle") : t("editTitle")}
            </CardTitle>
            <CardDescription>{t("description")}</CardDescription>
          </div>
          <Button
            variant="ghost"
            onClick={() => router.push("/super-admin/posts")}
            className="text-muted-foreground hover:bg-white/10"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("back")}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <FloatingLabelInput
              id="title"
              label={t("titleLabel")}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("titlePlaceholder")}
              className="text-lg font-medium bg-white/5 border-white/10 h-12"
            />
          </div>
          <div className="space-y-2">
            <FloatingLabelInput
              id="slug"
              label={t("slugLabel")}
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder={t("slugPlaceholder")}
              className="font-mono text-sm bg-white/5 border-white/10 h-12"
            />
          </div>
        </div>

        <div className="space-y-2">
          <FloatingLabelInput
            id="excerpt"
            label={t("excerptLabel")}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder={t("excerptPlaceholder")}
            className="bg-white/5 border-white/10 h-12"
          />
        </div>

        <div className="space-y-2">
          <FloatingLabelInput
            id="coverImage"
            label={t("coverImageLabel")}
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            placeholder={t("coverImagePlaceholder")}
            className="bg-white/5 border-white/10 h-12"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="category">{t("categoryLabel")}</Label>
            <Select
              value={categoryId}
              onValueChange={(val) => setCategoryId(val === "none" ? "" : val)}
            >
              <SelectTrigger className="bg-white/5 border-white/10">
                <SelectValue placeholder={t("categoryPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t("noCategory")}</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.icon} {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="rounded-md border border-white/10 bg-white/5">
          <div className="flex items-center gap-1 p-2 border-b border-white/10 bg-white/5">
            {/* Toolbar buttons remain the same, they have titles but strictly UI icons usually universally understood, but I could localize titles too if needed. For now sticking to visible text. */}
            <Button
              variant="ghost"
              size="icon-xs"
              className="h-8 w-8 hover:bg-white/10"
              title={t("toolbar.bold")}
            >
              <Bold className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              className="h-8 w-8 hover:bg-white/10"
              title={t("toolbar.italic")}
            >
              <Italic className="h-4 w-4" />
            </Button>
            <Separator
              orientation="vertical"
              className="h-6 mx-1 bg-white/10"
            />
            <Button
              variant="ghost"
              size="icon-xs"
              className="h-8 w-8 hover:bg-white/10"
              title={t("toolbar.unorderedList")}
            >
              <List className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              className="h-8 w-8 hover:bg-white/10"
              title={t("toolbar.orderedList")}
            >
              <ListOrdered className="h-4 w-4" />
            </Button>
            <Separator
              orientation="vertical"
              className="h-6 mx-1 bg-white/10"
            />
            <Button
              variant="ghost"
              size="icon-xs"
              className="h-8 w-8 hover:bg-white/10"
              title={t("toolbar.link")}
            >
              <LinkIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              className="h-8 w-8 hover:bg-white/10"
              title={t("toolbar.image")}
            >
              <ImageIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              className="h-8 w-8 hover:bg-white/10"
              title={t("toolbar.codeBlock")}
            >
              <Code className="h-4 w-4" />
            </Button>
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full min-h-[400px] bg-transparent p-4 resize-y outline-none font-mono text-sm leading-relaxed"
            placeholder={t("contentPlaceholder")}
          />
        </div>
      </CardContent>
      <CardFooter className="justify-between border-t border-white/10 pt-4">
        <div className="flex items-center gap-2 text-sm">
          {published ? (
            <span className="text-green-500 flex items-center gap-1 font-medium bg-green-500/10 px-2 py-1 rounded">
              {t("published")}
            </span>
          ) : (
            <span className="text-yellow-500 flex items-center gap-1 font-medium bg-yellow-500/10 px-2 py-1 rounded">
              {t("draft")}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="gap-2 bg-transparent border-white/10 hover:bg-white/5"
            onClick={() => handleSave(false)}
            disabled={loading}
          >
            {loading ? (
              <span className="h-4 w-4 animate-spin flex items-center justify-center">
                ⏳
              </span>
            ) : (
              <Save className="h-4 w-4" />
            )}
            {t("saveDraft")}
          </Button>
          <Button
            className={cn(
              "gap-2 text-white transition-all",
              published
                ? "bg-green-600 hover:bg-green-700"
                : "bg-indigo-600 hover:bg-indigo-700",
            )}
            onClick={() => handleSave(true)}
            disabled={loading}
          >
            {loading ? (
              <span className="h-4 w-4 animate-spin flex items-center justify-center">
                ⏳
              </span>
            ) : (
              <Send className="h-4 w-4" />
            )}
            {published ? t("updatePublish") : t("publish")}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
