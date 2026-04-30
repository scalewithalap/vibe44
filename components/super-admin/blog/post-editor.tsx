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
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Strikethrough,
  Quote,
  Heading,
  Table as TableIcon,
  ImagePlus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useCSRF } from "@/components/providers/csrf-provider";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import { cn } from "@/lib/utils";
import { z } from "zod";
import { LazyMotion, domAnimation, m } from "motion/react";
import Image from "next/image";
import { uploadFile } from "@/lib/storage/upload";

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
  coverImage: z.string().optional().default(""),
  published: z.boolean(),
  categoryId: z.string().nullable(),
});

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

const staggerVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.5,
    },
  }),
};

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
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertText = (
    before: string,
    after: string = "",
    defaultText: string = "",
  ) => {
    if (!textareaRef.current) return;
    const area = textareaRef.current;
    const start = area.selectionStart;
    const end = area.selectionEnd;
    const currentText = area.value;

    const selectedText = currentText.substring(start, end) || defaultText;
    const newText =
      currentText.substring(0, start) +
      before +
      selectedText +
      after +
      currentText.substring(end);

    setContent(newText);

    setTimeout(() => {
      area.focus();
      area.setSelectionRange(
        start + before.length,
        start + before.length + selectedText.length,
      );
    }, 0);
  };

  useEffect(() => {
    fetch("/api/super-admin/blog-categories")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Category[]) => setCategories(data))
      .catch(() => setCategories([]));
  }, []);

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
      const url = isNew ? "/api/super-admin/blog" : `/api/super-admin/blog/${post?.id}`;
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
        router.push(`/super-admin/blog/${savedPost.id}`);
      } else {
        router.refresh();
      }
    } catch (error) {
      log.error("Post save error:", error);
      captureError(error, "blog_post_save_failed");
      toast.error(t("saveError"));
    } finally {
      setLoading(false);
    }
  };

  const handleImageFile = async (file: File) => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const result = await uploadFile(file, "post-images", {
        fetchFn: csrfFetch,
        onProgress: (progress) => {
          setUploadProgress(progress);
        },
      });
      setCoverImage(result.publicUrl);
      toast.success(t("uploadSuccess"));
    } catch (error) {
      log.error("Upload error:", error);
      captureError(error, "blog_post_image_upload_failed");
      toast.error(t("uploadError"));
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleImageDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isUploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      handleImageFile(file);
    }
  };

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        initial="hidden"
        animate="visible"
        className="flex-1 grid gap-6 lg:grid-cols-3 min-h-0"
      >
        <m.div
          variants={staggerVariants}
          custom={0}
          className="lg:col-span-2 gap-6 h-full flex flex-col min-h-0"
        >
          <Card className="border-border bg-card/60 backdrop-blur-xl h-full flex flex-col overflow-hidden">
            <CardContent className="gap-6 flex-1 flex flex-col min-h-0">
              <FloatingLabelInput
                id="title"
                label={t("titleLabel")}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t("titlePlaceholder")}
                className="text-xl font-medium bg-background border-border h-14 shrink-0"
              />

              <div className="rounded-xl overflow-hidden border border-border bg-muted/40 dark:bg-[#0f0f0f]/80 shadow-inner transition-all hover:border-foreground/20 flex-1 flex flex-col min-h-0">
                <div className="flex flex-wrap items-center gap-1 p-2 border-b border-border bg-background dark:bg-white/5 text-muted-foreground shrink-0">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => insertText("### ", "", "Heading")}
                    className="h-8 w-8 hover:bg-black/10 dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white transition-colors"
                    title={t("toolbar.heading")}
                  >
                    <Heading className="h-4 w-4" />
                  </Button>
                  <Separator
                    orientation="vertical"
                    className="h-6 mx-1 bg-border"
                  />
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => insertText("**", "**", "text")}
                    className="h-8 w-8 hover:bg-black/10 dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white transition-colors"
                    title={t("toolbar.bold")}
                  >
                    <Bold className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => insertText("*", "*", "text")}
                    className="h-8 w-8 hover:bg-black/10 dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white transition-colors"
                    title={t("toolbar.italic")}
                  >
                    <Italic className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => insertText("~~", "~~", "text")}
                    className="h-8 w-8 hover:bg-black/10 dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white transition-colors"
                    title={t("toolbar.strikethrough")}
                  >
                    <Strikethrough className="h-4 w-4" />
                  </Button>
                  <Separator
                    orientation="vertical"
                    className="h-6 mx-1 bg-border"
                  />
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => insertText("> ", "", "quote")}
                    className="h-8 w-8 hover:bg-black/10 dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white transition-colors"
                    title={t("toolbar.quote")}
                  >
                    <Quote className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => insertText("- ", "", "item")}
                    className="h-8 w-8 hover:bg-black/10 dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white transition-colors"
                    title={t("toolbar.unorderedList")}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => insertText("1. ", "", "item")}
                    className="h-8 w-8 hover:bg-black/10 dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white transition-colors"
                    title={t("toolbar.orderedList")}
                  >
                    <ListOrdered className="h-4 w-4" />
                  </Button>
                  <Separator
                    orientation="vertical"
                    className="h-6 mx-1 bg-border"
                  />
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => insertText("[", "](url)", "link text")}
                    className="h-8 w-8 hover:bg-black/10 dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white transition-colors"
                    title={t("toolbar.link")}
                  >
                    <LinkIcon className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => insertText("![", "](image-url)", "alt text")}
                    className="h-8 w-8 hover:bg-black/10 dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white transition-colors"
                    title={t("toolbar.image")}
                  >
                    <ImageIcon className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() =>
                      insertText(
                        "| Column 1 | Column 2 |\n|----------|----------|\n| Data 1   | Data 2   |",
                        "",
                        "",
                      )
                    }
                    className="h-8 w-8 hover:bg-black/10 dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white transition-colors"
                    title={t("toolbar.table")}
                  >
                    <TableIcon className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => insertText("```\n", "\n```", "code")}
                    className="h-8 w-8 hover:bg-black/10 dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white transition-colors"
                    title={t("toolbar.codeBlock")}
                  >
                    <Code className="h-4 w-4" />
                  </Button>
                </div>
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full flex-1 bg-transparent p-5 resize-none outline-none font-mono text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/50 overflow-auto"
                  placeholder={t("contentPlaceholder")}
                />
              </div>
            </CardContent>
          </Card>
        </m.div>

        <m.div
          variants={staggerVariants}
          custom={1}
          className="space-y-6 h-full flex flex-col min-h-0"
        >
          <Card className="border-border bg-card/60 backdrop-blur-xl shadow-lg shrink-0 gap-0">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-heading font-medium">
                <div className="flex items-center justify-between">
                  {t("publishSettings")}
                  <div className="flex items-center justify-between">
                    {published ? (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-sm font-medium">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        {t("published")}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-sm font-medium">
                        <div className="h-2 w-2 rounded-full bg-amber-500" />
                        {t("draft")}
                      </div>
                    )}
                  </div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <FloatingLabelInput
                  id="slug"
                  label={t("slugLabel")}
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder={t("slugPlaceholder")}
                  className="font-mono text-sm bg-background border-border h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="excerpt" className="text-muted-foreground">
                  {t("excerptLabel")}
                </Label>
                <Textarea
                  id="excerpt"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder={t("excerptPlaceholder")}
                  className="bg-background border-border transition-colors hover:border-foreground/20 w-full resize-y"
                  rows={5}
                />
              </div>

              <div className="space-y-2 mb-5">
                <Label htmlFor="category" className="text-muted-foreground">
                  {t("categoryLabel")}
                </Label>
                <Select
                  value={categoryId}
                  onValueChange={setCategoryId}
                >
                  <SelectTrigger className="bg-background border-border h-10 transition-colors hover:border-foreground/20 w-full">
                    <SelectValue placeholder={t("categoryPlaceholder")} />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border w-full">
                    {categories.map((cat) => (
                      <SelectItem
                        className="cursor-pointer"
                        key={cat.id}
                        value={cat.id}
                      >
                        {cat.icon} {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
            <CardFooter className="pt-4 flex-col gap-3 justify-stretch border-t border-border mt-auto">
              <Button
                className={cn(
                  "w-full gap-2 text-white transition-all h-11",
                  published
                    ? "bg-emerald-600 hover:bg-emerald-700 shadow-[0_0_20px_-5px_rgba(5,150,105,0.5)]"
                    : "bg-indigo-600 hover:bg-indigo-700 shadow-[0_0_20px_-5px_rgba(79,70,229,0.5)]",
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

              <Button
                variant="outline"
                className="w-full gap-2 bg-transparent border-border hover:bg-muted h-11"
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
            </CardFooter>
          </Card>

          <Card className="border-border bg-card/60 shadow-lg gap-0">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-heading font-medium tracking-wide">
                {t("coverImageTitle")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!coverImage ? (
                <div
                  className={cn(
                    "relative group cursor-pointer h-40 flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed transition-colors",
                    isDragging
                      ? "border-indigo-500 bg-indigo-500/10"
                      : "border-border hover:border-foreground/20 bg-background",
                    isUploading &&
                      "pointer-events-none border-border bg-muted/30",
                  )}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (!isUploading) setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleImageDrop}
                  onClick={() => !isUploading && fileInputRef.current?.click()}
                >
                  {isUploading ? (
                    <div className="flex flex-col items-center gap-3">
                      <span className="h-8 w-8 animate-spin flex items-center justify-center text-xl">
                        ⏳
                      </span>
                      <p className="text-sm font-medium text-muted-foreground">
                        {t("uploadProgress", {
                          progress: Math.round(uploadProgress),
                        })}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="h-10 w-10 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <ImagePlus className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <p className="text-sm text-center text-muted-foreground px-4 max-w-[200px]">
                        {t("coverImageUploadLabel")}
                      </p>
                    </>
                  )}
                </div>
              ) : (
                <div className="relative group rounded-xl overflow-hidden border border-border aspect-video bg-black/50">
                  <Image
                    src={coverImage}
                    alt={t("coverImagePreview")}
                    fill
                    unoptimized
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <Button
                      variant="destructive"
                      size="sm"
                      className="gap-2"
                      onClick={() => setCoverImage("")}
                    >
                      <X className="h-4 w-4" />
                      {t("coverImageRemove")}
                    </Button>
                  </div>
                </div>
              )}

              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageFile(file);
                  // Reset input
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
              />

              <div className="relative mt-4">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    {t("orUrl")}
                  </span>
                </div>
              </div>

              <FloatingLabelInput
                id="coverImageUrl"
                label={t("coverImageLabel")}
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder={t("coverImagePlaceholder")}
                className="bg-background border-border h-12 mt-4"
              />
            </CardContent>
          </Card>
        </m.div>
      </m.div>
    </LazyMotion>
  );
}
