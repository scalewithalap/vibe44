/**
 * =============================================================================
 * LEGAL
 * =============================================================================
 *
 * Page component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import { useTranslations } from "next-intl";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, Check, ExternalLink, RefreshCw } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { AdminPageShell } from "@/components/super-admin/page-shell";
import { useCSRF } from "@/components/providers/csrf-provider";

type LegalDocType =
  | "privacy_policy"
  | "terms_of_service"
  | "cookie_policy"
  | "refund_policy";

interface LegalDoc {
  id: string;
  type: LegalDocType;
  title: string;
  content: string;
  version: number;
  isPublished: boolean;
  publishedAt: string | null;
  updatedAt: string;
}

const DOC_TYPES: { id: LegalDocType; label: string }[] = [
  { id: "privacy_policy", label: "Privacy Policy" },
  { id: "terms_of_service", label: "Terms of Service" },
  { id: "cookie_policy", label: "Cookie Policy" },
  { id: "refund_policy", label: "Refund Policy" },
];

/**
 * Legal Generator Page
 *
 * Admin interface for generating and managing legal documents (Privacy, Terms, etc.)
 * using AI.
 *
 * DESIGN:
 * Uses a tabbed interface where each tab contains a high-fidelity Glassmorphic card
 * for document editing and preview.
 */
export default function LegalGeneratorPage() {
  const t = useTranslations("SuperAdmin.legal");
  const [activeTab, setActiveTab] = useState<LegalDocType>("privacy_policy");
  const [generating, setGenerating] = useState(false);
  const [documents, setDocuments] = useState<Record<string, LegalDoc>>({});
  const { csrfFetch } = useCSRF();

  const docLabels: Record<LegalDocType, string> = {
    privacy_policy: t("tabs.privacy"),
    terms_of_service: t("tabs.terms"),
    cookie_policy: t("tabs.cookie"),
    refund_policy: t("tabs.refund"),
  };

  // Fetch all documents on mount
  useState(() => {
    fetch("/api/admin/legal")
      .then((res) => res.json())
      .then((data) => {
        if (data.documents) {
          const docsMap: Record<string, LegalDoc> = {};
          data.documents.forEach((doc: LegalDoc) => {
            docsMap[doc.type] = doc;
          });
          setDocuments(docsMap);
        }
      })
      .catch((err) => console.error("Failed to load legal docs", err));
  });

  async function handleUpdate(content: string) {
    const doc = documents[activeTab];
    if (!doc) return;

    try {
      const response = await csrfFetch(`/api/admin/legal/${doc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) throw new Error("Update failed");

      const { document } = await response.json();
      setDocuments((prev) => ({ ...prev, [activeTab]: document }));
      toast.success(t("toasts.saveSuccess"));
    } catch {
      toast.error(t("toasts.saveError"));
    }
  }

  async function handleGenerate() {
    setGenerating(true);
    try {
      const response = await csrfFetch("/api/admin/legal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: activeTab }),
      });

      if (!response.ok) throw new Error("Generation failed");

      const { document } = await response.json();
      setDocuments((prev) => ({ ...prev, [activeTab]: document }));

      toast.success(t("toasts.generateSuccess"), {
        description: t("toasts.generateDesc", { doc: docLabels[activeTab] }),
      });
    } catch {
      toast.error(t("toasts.generateError"), {
        description: t("toasts.generateErrorDesc"),
      });
    } finally {
      setGenerating(false);
    }
  }

  async function handlePublish() {
    const doc = documents[activeTab];
    if (!doc) return;

    try {
      const response = await csrfFetch(`/api/admin/legal/${doc.id}/publish`, {
        method: "POST",
      });

      if (!response.ok) throw new Error("Publish failed");

      const { document } = await response.json();
      setDocuments((prev) => ({ ...prev, [activeTab]: document }));

      toast.success(t("toasts.publishSuccess"), {
        description: t("toasts.publishDesc", { title: doc.title }),
      });
    } catch {
      toast.error(t("toasts.publishError"), {
        description: t("toasts.publishErrorDesc"),
      });
    }
  }

  const currentDoc = documents[activeTab];

  return (
    <AdminPageShell title={t("title")} description={t("description")}>
      <Tabs
        defaultValue="privacy_policy"
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as LegalDocType)}
        className="space-y-4"
      >
        <TabsList>
          {DOC_TYPES.map((type) => (
            <TabsTrigger key={type.id} value={type.id}>
              {docLabels[type.id]}
              {documents[type.id]?.isPublished && (
                <span className="ml-2 h-2 w-2 rounded-full bg-green-500" />
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {DOC_TYPES.map((type) => (
          <TabsContent key={type.id} value={type.id} className="space-y-4">
            <Card className="border-white/20 bg-white/50 dark:bg-black/50 backdrop-blur-2xl shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="space-y-1">
                  <CardTitle>{docLabels[type.id]}</CardTitle>
                  <CardDescription>
                    {currentDoc
                      ? t("editor.lastUpdated", {
                          version: currentDoc.version,
                          date: new Date(
                            currentDoc.updatedAt || new Date(),
                          ).toLocaleDateString(),
                        })
                      : t("editor.noDoc")}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  {currentDoc?.isPublished && (
                    <Badge
                      variant="default"
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {t("editor.published")}
                    </Badge>
                  )}
                  {currentDoc && !currentDoc.isPublished && (
                    <Badge variant="secondary">{t("editor.draft")}</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 mb-6">
                  <Button
                    onClick={handleGenerate}
                    disabled={generating}
                    className="gap-2"
                  >
                    {generating ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                    {t("editor.generate")}
                  </Button>

                  {currentDoc && (
                    <>
                      <Button
                        variant="outline"
                        onClick={handlePublish}
                        disabled={currentDoc.isPublished}
                        className="gap-2"
                      >
                        <Check className="h-4 w-4" />
                        {currentDoc.isPublished
                          ? t("editor.published")
                          : t("editor.publish")}
                      </Button>

                      <Button variant="ghost" asChild>
                        <a
                          href={`/api/legal/${type.id}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          {t("editor.viewApi")}
                        </a>
                      </Button>
                    </>
                  )}
                </div>

                {currentDoc ? (
                  <div className="grid grid-cols-2 gap-6 h-[600px]">
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-medium">
                        {t("editor.editorLabel")}
                      </label>
                      <Textarea
                        value={currentDoc.content}
                        onChange={(e) => {
                          setDocuments((prev) => ({
                            ...prev,
                            [activeTab]: {
                              ...currentDoc,
                              content: e.target.value,
                            },
                          }));
                        }}
                        onBlur={() => handleUpdate(currentDoc.content)}
                        className="flex-1 font-mono text-sm resize-none bg-white/50 dark:bg-black/20"
                      />
                      <p className="text-xs text-muted-foreground">
                        {t("editor.autoSave")}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-medium">
                        {t("editor.previewLabel")}
                      </label>
                      <div className="flex-1 overflow-auto rounded-md border p-4 prose prose-sm dark:prose-invert max-w-none bg-white/50 dark:bg-black/20">
                        <ReactMarkdown>{currentDoc.content}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-12 text-center border rounded-lg border-dashed">
                    <p className="text-muted-foreground mb-4">
                      {t("editor.empty")}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </AdminPageShell>
  );
}
