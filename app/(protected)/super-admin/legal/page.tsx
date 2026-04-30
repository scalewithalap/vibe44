/**
 * =============================================================================
 * LEGAL
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

"use client";

import { useTranslations } from "next-intl";

import { useState, useEffect } from "react";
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
import { Check, ExternalLink, RefreshCw } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { AdminPageShell } from "@/components/super-admin/common/page-shell";
import { useCSRF } from "@/components/providers/csrf-provider";
import Link from "next/link";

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

const DOC_TYPES: LegalDocType[] = [
  "privacy_policy",
  "terms_of_service",
  "cookie_policy",
  "refund_policy",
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
  const tCommon = useTranslations("Common");
  const [activeTab, setActiveTab] = useState<LegalDocType>("privacy_policy");
  const [generating, setGenerating] = useState(false);
  const [documents, setDocuments] = useState<Record<string, LegalDoc>>({});
  const { csrfFetch } = useCSRF();

  const docLabels: Record<LegalDocType, string> = {
    privacy_policy: t("tabs.privacy"),
    terms_of_service: t("tabs.terms"),
    cookie_policy: tCommon("legal.cookiePolicy"),
    refund_policy: t("tabs.refund"),
  };

  // Fetch all documents on mount
  useEffect(() => {
    fetch("/api/super-admin/legal")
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
  }, []);

  async function handleUpdate(content: string) {
    const doc = documents[activeTab];
    if (!doc) return;

    try {
      const response = await csrfFetch(`/api/super-admin/legal/${doc.id}`, {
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
      const response = await csrfFetch("/api/super-admin/legal", {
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
      const response = await csrfFetch(`/api/super-admin/legal/${doc.id}/publish`, {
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
          {DOC_TYPES.map((typeId) => (
            <TabsTrigger key={typeId} value={typeId}>
              {docLabels[typeId]}
              {documents[typeId]?.isPublished && (
                <span className="ml-2 h-2 w-2 rounded-full bg-green-500" />
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {DOC_TYPES.map((typeId) => (
          <TabsContent key={typeId} value={typeId} className="space-y-4">
            <Card className="border-white/20 bg-white/50 dark:bg-black/50 backdrop-blur-2xl shadow-sm">
              <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between space-y-0 pb-2">
                <div className="space-y-1">
                  <CardTitle>{docLabels[typeId]}</CardTitle>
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
                      {tCommon("Labels.published")}
                    </Badge>
                  )}
                  {currentDoc && !currentDoc.isPublished && (
                    <Badge variant="secondary">{tCommon("Labels.draft")}</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 md:gap-4 mb-4 md:mb-6">
                  <Button
                    onClick={handleGenerate}
                    disabled={generating}
                    className="gap-2"
                  >
                    {generating ? (
                      <span className="animate-spin">⏳</span>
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
                          ? tCommon("Labels.published")
                          : t("editor.publish")}
                      </Button>

                      <Button variant="ghost" asChild>
                        <Link
                          href={`/api/legal/${typeId}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          {t("editor.viewApi")}
                        </Link>
                      </Button>
                    </>
                  )}
                </div>

                {currentDoc ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 h-auto md:h-[600px]">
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
                        {tCommon("Labels.preview")}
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
