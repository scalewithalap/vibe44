/**
 * =============================================================================
 * CREATE ORG DIALOG
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { createOrganization as createOrganizationAction } from "@/app/actions/organization";
import { config } from "@/lib/config";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";

/**
 * @component CreateOrgDialog
 * @description Modal form for creating a new organization/team. Handles slug generation.
 *
 * Features:
 * - **Slug Generation**: Live validation for URL-safe slugs.
 */
export function CreateOrgDialog() {
  const t = useTranslations("Organization.create");
  const tCommon = useTranslations("Common");
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const formSchema = z.object({
    name: z.string().min(2, {
      message: t("validation.nameMin"),
    }),
    slug: z
      .string()
      .min(2, {
        message: t("validation.slugMin"),
      })
      .regex(/^[a-z0-9-]+$/, {
        message: t("validation.slugRegex"),
      }),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      slug: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      const result = await createOrganizationAction(values.name, values.slug);

      if (!result.success) {
        toast.error(result.error || t("createFailed"));
        return;
      }

      toast.success(tCommon("created"));
      setOpen(false);
      form.reset();
    } catch {
      toast.error(t("genericError"));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="default" className="w-full justify-center">
          <Plus className="h-4 w-4" />
          {t("title")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] border-border dark:border-white/5 bg-background/50 backdrop-blur-2xl shadow-xl shadow-primary/5">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <FloatingLabelInput
                      id="name"
                      label={t("nameLabel")}
                      placeholder={t("namePlaceholder")}
                      {...field}
                      className="bg-background/50 border-border h-12"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <FloatingLabelInput
                      id="slug"
                      label={t("slugLabel")}
                      placeholder={t("slugPlaceholder")}
                      {...field}
                      className="bg-background/50 border-border h-12"
                    />
                  </FormControl>
                  <FormDescription className="text-sm mt-1.5 ml-0.5">
                    {config.app.url}/org/{field.value || "slug"}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? t("submitting") : t("submit")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
