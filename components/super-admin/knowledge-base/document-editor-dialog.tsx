/**
 * =============================================================================
 * DOCUMENT EDITOR DIALOG
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import ReactMarkdown from "react-markdown";
import { Loader2, Save, Eye, PenLine } from "lucide-react";
import { KnowledgeBaseDoc, KnowledgeCategory } from "@/lib/db/schema";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslations } from "next-intl";

// -----------------------------------------------------------------------------
// TYPES & SCHEMA
// -----------------------------------------------------------------------------

const formSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title too long"),
  content: z.string().min(10, "Content must be at least 10 chars"),
  category: z.enum(["general", "faq", "product", "billing", "technical"]),
  isActive: z.boolean(), // Removed .default(true) to avoid optional/required mismatch
});

type DocumentFormData = z.infer<typeof formSchema>;

export interface DocumentEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  document?: KnowledgeBaseDoc | null;
  onSave: (data: DocumentFormData) => Promise<void>;
}

// -----------------------------------------------------------------------------
// COMPONENT
// -----------------------------------------------------------------------------

/**
 * Document Editor Dialog component.
 */
export function DocumentEditorDialog({
  open,
  onOpenChange,
  document,
  onSave,
}: DocumentEditorDialogProps) {
  const t = useTranslations("SuperAdmin.knowledgeBase");
  const tCommon = useTranslations("Common");
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");

  // Initialize form
  const form = useForm<DocumentFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      category: "general",
      isActive: true,
    },
  });

  // Reset/Populate form when opening
  useEffect(() => {
    if (open) {
      setActiveTab("write");
      if (document) {
        form.reset({
          title: document.title,
          content: document.content,
          category: (document.category as KnowledgeCategory) || "general",
          isActive: document.isActive ?? true,
        });
      } else {
        form.reset({
          title: "",
          content: "",
          category: "general",
          isActive: true,
        });
      }
    }
  }, [open, document, form]);

  const handleSubmit = async (data: DocumentFormData) => {
    try {
      setIsSaving(true);
      await onSave(data);
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to save document:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[85vh] flex flex-col bg-slate-950/80 backdrop-blur-xl border-white/10 p-0 overflow-hidden">
        <div className="p-6 pb-2 border-b border-white/10">
          <DialogHeader>
            <DialogTitle className="text-xl font-heading font-bold text-white">
              {document ? t("editor.editTitle") : t("editor.createTitle")}
            </DialogTitle>
            <DialogDescription>
              {document
                ? t("editor.editDescription")
                : t("editor.createDescription")}
            </DialogDescription>
          </DialogHeader>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex flex-col flex-1 overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Top Row: Title, Category, Active */}
              <div className="flex gap-4 items-start">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <FloatingLabelInput
                          label={t("editor.titleLabel")}
                          placeholder={t("editor.titlePlaceholder")}
                          className="bg-white/5 border-white/10 focus-visible:ring-primary/20 h-12"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem className="w-48">
                      <FormLabel>{tCommon("Labels.category")}</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="bg-white/5 border-white/10">
                            <SelectValue
                              placeholder={t("editor.selectPlaceholder")}
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-slate-900 border-white/10">
                          <SelectItem value="general">
                            {t("categories.general")}
                          </SelectItem>
                          <SelectItem value="faq">
                            {tCommon("nav.faq")}
                          </SelectItem>
                          <SelectItem value="product">
                            {tCommon("nav.product")}
                          </SelectItem>
                          <SelectItem value="billing">
                            {t("categories.billing")}
                          </SelectItem>
                          <SelectItem value="technical">
                            {tCommon("categories.technical")}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex flex-col gap-2 pt-1">
                      <Label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        {tCommon("Status.active")}
                      </Label>
                      <FormControl>
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            className="data-[state=checked]:bg-primary"
                          />
                          <Label className="text-xs text-muted-foreground font-normal">
                            {field.value
                              ? t("editor.visible")
                              : t("editor.hidden")}
                          </Label>
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              {/* Content Area with Tabs */}
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem className="flex-1 flex flex-col min-h-[300px]">
                    <div className="flex items-center justify-between">
                      <FormLabel>{t("editor.contentLabel")}</FormLabel>
                      <Tabs
                        value={activeTab}
                        onValueChange={(v) =>
                          setActiveTab(v as "write" | "preview")
                        }
                        className="w-40"
                      >
                        <TabsList className="grid w-full grid-cols-2 h-7 bg-white/5">
                          <TabsTrigger
                            value="write"
                            className="text-xs h-5 px-0 data-[state=active]:bg-white/10"
                          >
                            <PenLine className="w-3 h-3 mr-1" />{" "}
                            {t("editor.write")}
                          </TabsTrigger>
                          <TabsTrigger
                            value="preview"
                            className="text-xs h-5 px-0 data-[state=active]:bg-white/10"
                          >
                            <Eye className="w-3 h-3 mr-1" />{" "}
                            {tCommon("Labels.preview")}
                          </TabsTrigger>
                        </TabsList>
                      </Tabs>
                    </div>

                    <FormControl>
                      <div className="relative flex-1 rounded-md border border-white/10 bg-white/5 min-h-[300px]">
                        {activeTab === "write" ? (
                          <Textarea
                            placeholder={t("editor.contentPlaceholder")}
                            className="absolute inset-0 w-full h-full resize-none bg-transparent border-0 focus-visible:ring-0 p-4 font-mono text-sm leading-relaxed"
                            {...field}
                          />
                        ) : (
                          <div className="absolute inset-0 w-full h-full p-4 overflow-y-auto prose prose-invert prose-sm max-w-none">
                            {field.value ? (
                              <ReactMarkdown>{field.value}</ReactMarkdown>
                            ) : (
                              <div className="flex h-full items-center justify-center text-muted-foreground italic text-xs">
                                {t("editor.noContent")}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </FormControl>
                    <FormDescription className="text-xs">
                      {t("editor.aiHint")}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="p-6 pt-2 border-t border-white/10 bg-black/20">
              <DialogFooter className="gap-2 sm:gap-0">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => onOpenChange(false)}
                  disabled={isSaving}
                  className="hover:bg-white/10"
                >
                  {tCommon("cancel")}
                </Button>
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground min-w-[120px]"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t("editor.saving")}
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      {tCommon("save")}
                    </>
                  )}
                </Button>
              </DialogFooter>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
