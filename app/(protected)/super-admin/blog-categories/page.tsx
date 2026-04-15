/**
 * =============================================================================
 * BLOG CATEGORIES
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { format } from "date-fns";
import { Edit, Plus, Trash2, Tag, CornerDownLeft } from "lucide-react";
import { toast } from "sonner";
import { useCSRF } from "@/components/providers/csrf-provider";

interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  createdAt: string;
}

/**
 * =============================================================================
 * ADMIN BLOG CATEGORIES PAGE
 * =============================================================================
 *
 * Full CRUD management for blog categories via dialog-based UI.
 *
 * ARCHITECTURE:
 * - **Data Fetching**: Client-side via `/api/admin/blog-categories`.
 * - **CRUD**: Create/Edit via Dialog, Delete with confirmation.
 * - **Glassmorphism 2.0**: Table container uses `bg-white/40` and `backdrop-blur-xl`.
 */
export default function AdminBlogCategoriesPage() {
  const t = useTranslations("SuperAdmin.blogCategories");
  const tCommon = useTranslations("Common");
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<BlogCategory | null>(
    null,
  );
  const [formName, setFormName] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formIcon, setFormIcon] = useState("");
  const [saving, setSaving] = useState(false);
  const { csrfFetch } = useCSRF();

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/blog-categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch {
      console.error("Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  /** Auto-generate slug from name */
  const handleNameChange = (name: string) => {
    setFormName(name);
    if (!editingCategory) {
      setFormSlug(
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, ""),
      );
    }
  };

  /** Open dialog for creating a new category */
  const openCreateDialog = () => {
    setEditingCategory(null);
    setFormName("");
    setFormSlug("");
    setFormIcon("");
    setDialogOpen(true);
  };

  /** Open dialog for editing an existing category */
  const openEditDialog = (category: BlogCategory) => {
    setEditingCategory(category);
    setFormName(category.name);
    setFormSlug(category.slug);
    setFormIcon(category.icon || "");
    setDialogOpen(true);
  };

  /** Handle form submission (create or update) */
  const handleSave = async () => {
    if (!formName.trim() || !formSlug.trim()) {
      toast.error(t("dialog.validationError"));
      return;
    }

    setSaving(true);
    try {
      const isEdit = !!editingCategory;
      const url = isEdit
        ? `/api/admin/blog-categories/${editingCategory.id}`
        : "/api/admin/blog-categories";
      const method = isEdit ? "PATCH" : "POST";

      const res = await csrfFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formName.trim(),
          slug: formSlug.trim(),
          icon: formIcon.trim() || null,
        }),
      });

      if (res.ok) {
        toast.success(
          isEdit ? t("dialog.updateSuccess") : t("dialog.createSuccess"),
        );
        setDialogOpen(false);
        fetchCategories();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || t("dialog.saveError"));
      }
    } catch {
      toast.error(t("dialog.saveError"));
    } finally {
      setSaving(false);
    }
  };

  /** Delete a category with confirmation */
  const handleDelete = async (id: string, name: string) => {
    if (!confirm(t("table.deleteConfirm", { name }))) return;

    try {
      const res = await csrfFetch(`/api/admin/blog-categories/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setCategories(categories.filter((c) => c.id !== id));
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
        <span className="animate-spin text-2xl">⏳</span>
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
        <Button onClick={openCreateDialog}>
          <Plus className="mr-2 h-4 w-4" />
          {t("create")}
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-background/50 backdrop-blur-xl shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/50">
              <TableHead>{t("table.icon")}</TableHead>
              <TableHead>{tCommon("Labels.name")}</TableHead>
              <TableHead>{tCommon("Labels.slug")}</TableHead>
              <TableHead>{t("table.date")}</TableHead>
              <TableHead className="text-right">
                {tCommon("Labels.actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  {t("table.empty")}
                </TableCell>
              </TableRow>
            ) : (
              categories.map((category) => (
                <TableRow
                  key={category.id}
                  className="hover:bg-muted/50 border-border/50 transition-colors"
                >
                  <TableCell className="text-xl">
                    {category.icon || (
                      <Tag className="h-4 w-4 text-muted-foreground" />
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{category.name}</TableCell>
                  <TableCell className="text-muted-foreground text-sm font-mono">
                    {category.slug}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(category.createdAt), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditDialog(category)}
                        title={t("table.edit")}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(category.id, category.name)}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          className="sm:max-w-[425px] bg-background/95 backdrop-blur-xl border-border"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSave();
            }
          }}
        >
          <DialogHeader>
            <DialogTitle>
              {editingCategory
                ? t("dialog.editTitle")
                : t("dialog.createTitle")}
            </DialogTitle>
            <DialogDescription>
              {editingCategory
                ? t("dialog.editDescription")
                : t("dialog.createDescription")}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <FloatingLabelInput
                id="cat-name"
                label={tCommon("Labels.name")}
                value={formName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder={t("dialog.namePlaceholder")}
                className="h-12"
              />
            </div>
            <div className="space-y-2">
              <FloatingLabelInput
                id="cat-slug"
                label={tCommon("Labels.slug")}
                value={formSlug}
                onChange={(e) => setFormSlug(e.target.value)}
                placeholder={t("dialog.slugPlaceholder")}
                className="font-mono text-sm h-12"
              />
            </div>
            <div className="space-y-2">
              <FloatingLabelInput
                id="cat-icon"
                label={t("dialog.iconLabel")}
                value={formIcon}
                onChange={(e) => setFormIcon(e.target.value)}
                placeholder={t("dialog.iconPlaceholder")}
                className="h-12"
              />
              {formIcon && (
                <p className="text-sm text-muted-foreground">
                  {tCommon("Labels.preview")}:{" "}
                  <span className="text-lg">{formIcon}</span>
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={saving}
            >
              {tCommon("cancel")}
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <>
                  {tCommon("saving")}
                  <span className="ml-0.5 animate-spin">⏳</span>
                </>
              ) : (
                <>
                  {editingCategory ? tCommon("update") : t("dialog.createBtn")}
                  <CornerDownLeft strokeWidth={3} />
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
