/**
 * =============================================================================
 * KNOWLEDGE BASE MANAGER
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import { useState, useEffect, useMemo } from "react";
import { m, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { Plus, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { KnowledgeBaseDoc } from "@/lib/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CategoryFilter } from "./category-filter";
import { DocumentCard } from "./document-card";
import { DocumentEditorDialog } from "./document-editor-dialog";
import { useCSRF } from "@/components/providers/csrf-provider";
import { useTranslations } from "next-intl";

interface KnowledgeBaseManagerProps {
  initialDocuments: KnowledgeBaseDoc[];
}

interface DocumentFormData {
  title: string;
  content: string;
  category: "general" | "faq" | "product" | "billing" | "technical";
  isActive: boolean;
}

/**
 * Knowledge Base Manager component.
 */
export function KnowledgeBaseManager({
  initialDocuments,
}: KnowledgeBaseManagerProps) {
  const t = useTranslations("SuperAdmin.knowledgeBase");
  const [documents, setDocuments] =
    useState<KnowledgeBaseDoc[]>(initialDocuments);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<KnowledgeBaseDoc | null>(null);
  const { csrfFetch } = useCSRF();

  // Supabase Client for Realtime
  const supabase = createClient();

  // Realtime Subscription
  useEffect(() => {
    const channel = supabase
      .channel("knowledge-base-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "knowledge_base",
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setDocuments((prev) => [payload.new as KnowledgeBaseDoc, ...prev]);
          } else if (payload.eventType === "UPDATE") {
            setDocuments((prev) =>
              prev.map((doc) =>
                doc.id === payload.new.id
                  ? (payload.new as KnowledgeBaseDoc)
                  : doc,
              ),
            );
          } else if (payload.eventType === "DELETE") {
            setDocuments((prev) =>
              prev.filter((doc) => doc.id !== payload.old.id),
            );
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  // Derived State: Filtered Documents
  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      const matchesSearch =
        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory
        ? doc.category === selectedCategory
        : true;
      return matchesSearch && matchesCategory;
    });
  }, [documents, searchQuery, selectedCategory]);

  // Derived State: Counts
  const counts = useMemo(() => {
    const acc: Record<string, number> = {
      general: 0,
      faq: 0,
      product: 0,
      billing: 0,
      technical: 0,
    };
    documents.forEach((doc) => {
      if (doc.category && acc[doc.category] !== undefined) {
        acc[doc.category]++;
      }
    });
    return acc;
  }, [documents]);

  // Handlers
  const handleCreate = () => {
    setEditingDoc(null);
    setIsEditorOpen(true);
  };

  const handleEdit = (doc: KnowledgeBaseDoc) => {
    setEditingDoc(doc);
    setIsEditorOpen(true);
  };

  const handleSave = async (data: DocumentFormData) => {
    try {
      if (editingDoc) {
        // Update
        const res = await csrfFetch("/api/admin/knowledge-base", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...data, id: editingDoc.id }),
        });
        if (!res.ok) throw new Error("Failed to update");
        toast.success(t("editor.updateSuccess"));
      } else {
        // Create
        const res = await csrfFetch("/api/admin/knowledge-base", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("Failed to create");
        toast.success(t("editor.createSuccess"));
      }
    } catch (error) {
      toast.error(t("editor.saveError"));
      throw error;
    }
  };

  const handleDelete = async (doc: KnowledgeBaseDoc) => {
    if (!confirm("Are you sure you want to delete this document?")) return;

    try {
      const res = await csrfFetch(`/api/admin/knowledge-base?id=${doc.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success(t("deleteSuccess"));
    } catch {
      toast.error(t("deleteError"));
    }
  };

  const handleToggleActive = async (doc: KnowledgeBaseDoc) => {
    try {
      const res = await csrfFetch("/api/admin/knowledge-base", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: doc.id, isActive: !doc.isActive }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      toast.success(t("statusSuccess"));
    } catch {
      toast.error(t("statusError"));
    }
  };

  // Motion Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Header */}
      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative max-w-md w-full md:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={t("searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white/5 border-white/10 focus-visible:ring-primary/20 h-10 w-full md:w-[300px]"
          />
        </div>
        <Button
          onClick={handleCreate}
          size="sm"
          className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
        >
          <Plus className="w-4 h-4 mr-2" />
          {t("editor.create")}
        </Button>
      </div>

      {/* Main Content */}
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Sidebar Filters */}
        <CategoryFilter
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          counts={counts}
        />

        {/* Document Grid */}
        <div className="flex-1 w-full">
          {filteredDocuments.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 border border-dashed border-white/10 rounded-2xl bg-white/5 p-8 text-center text-muted-foreground">
              <div className="bg-white/5 p-4 rounded-full mb-4">
                <Search className="w-8 h-8 opacity-50" />
              </div>
              <p className="text-lg font-medium">{t("empty.title")}</p>
              <p className="text-sm mt-1">
                {searchQuery
                  ? t("empty.searchDescription")
                  : t("empty.createDescription")}
              </p>
              {!searchQuery && (
                <Button
                  variant="link"
                  onClick={handleCreate}
                  className="mt-2 text-primary"
                >
                  {t("empty.action")}
                </Button>
              )}
            </div>
          ) : (
            <m.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
            >
              <AnimatePresence mode="popLayout">
                {filteredDocuments.map((doc) => (
                  <DocumentCard
                    key={doc.id}
                    doc={doc}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onToggleActive={handleToggleActive}
                  />
                ))}
              </AnimatePresence>
            </m.div>
          )}
        </div>
      </div>

      {/* Editor Dialog */}
      <DocumentEditorDialog
        open={isEditorOpen}
        onOpenChange={setIsEditorOpen}
        document={editingDoc}
        onSave={handleSave}
      />
    </div>
  );
}
