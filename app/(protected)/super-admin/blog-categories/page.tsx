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
import { Card, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { Edit, Plus, Trash2, Tag, CornerDownLeft, Search, Download, X } from "lucide-react";
import { toast } from "sonner";
import { useCSRF } from "@/components/providers/csrf-provider";
import { exportToCsv } from "@/lib/utils";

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
 * - **Data Fetching**: Client-side via `/api/super-admin/blog-categories`.
 * - **CRUD**: Create/Edit via Dialog, Delete with confirmation.
 * - **Glassmorphism 2.0**: Table container uses `bg-white/40` and `backdrop-blur-xl`.
 */
export default function AdminBlogCategoriesPage() {
  const t = useTranslations("SuperAdmin.blogCategories");
  const tCommon = useTranslations("Common");
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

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
      const res = await fetch("/api/super-admin/blog-categories");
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
        ? `/api/super-admin/blog-categories/${editingCategory.id}`
        : "/api/super-admin/blog-categories";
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
      const res = await csrfFetch(`/api/super-admin/blog-categories/${id}`, {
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

  const handleExportCSV = () => {
    if (categories.length === 0) {
      toast.error(tCommon("noDataToExport") || "No data to export");
      return;
    }
    const headers = ["ID", "Name", "Slug", "Icon", "Created At"];
    const rows = categories.map((cat) => [
      cat.id,
      cat.name,
      cat.slug,
      cat.icon || "",
      new Date(cat.createdAt).toISOString()
    ]);
    exportToCsv(`blog_categories_export_${new Date().toISOString().split("T")[0]}.csv`, headers, rows);
    toast.success(tCommon("exportSuccess") || "CSV export started");
  };

  const filteredCategories = categories.filter((cat) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return cat.name.toLowerCase().includes(q) || cat.slug.toLowerCase().includes(q);
  });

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

      <Card className="border-border bg-background/50 backdrop-blur-2xl shadow-sm overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div className="flex flex-wrap items-center gap-4 w-full">
            {/* Search Bar */}
            <div className="relative md:w-[250px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("filters?.searchPlaceholder") || "Search categories..."}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-background/80 border border-muted-foreground/20 h-10 focus:ring-1 focus:ring-muted-foreground/50 transition-all font-medium hover:bg-background"
              />
            </div>

            {search !== "" && (
              <Button
                variant="ghost"
                onClick={() => setSearch("")}
                className="h-9 px-3 text-muted-foreground hover:text-foreground cursor-pointer transition-all hover:bg-white/5 font-medium"
              >
                <X className="h-4 w-4 mr-2" />
                {tCommon("clear") || "Clear"}
              </Button>
            )}
          </div>

          <Button
            className="bg-background/80 hover:bg-background h-10 rounded-lg whitespace-nowrap ml-4"
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
          >
            <Download className="h-4 w-4 mr-2" />
            {tCommon("exportCSV") || "Export CSV"}
          </Button>
        </CardHeader>
        <div className="overflow-x-auto">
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
              {filteredCategories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    {t("table.empty")}
                  </TableCell>
                </TableRow>
              ) : (
                filteredCategories.map((category) => (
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
      </Card>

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
