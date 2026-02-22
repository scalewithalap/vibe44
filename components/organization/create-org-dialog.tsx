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
import { Plus, Upload } from "lucide-react";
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
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

/**
 * @component CreateOrgDialog
 * @description Modal form for creating a new organization/team. Handles logo upload and slug generation.
 *
 * Features:
 * - **Logo Upload**: Client-side preview using FileReader.
 * - **Slug Generation**: Live validation for URL-safe slugs.
 */
export function CreateOrgDialog() {
  const t = useTranslations("Organization.create");
  const tCommon = useTranslations("Common");
  const [open, setOpen] = useState(false);
  const [logo, setLogo] = useState<string>("");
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
      const result = await createOrganizationAction(values.name);

      if (!result.success) {
        toast.error(result.error || t("createFailed"));
        return;
      }

      toast.success(tCommon("created"));
      setOpen(false);
      form.reset();
      setLogo("");
    } catch {
      toast.error(t("genericError"));
    } finally {
      setIsLoading(false);
    }
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setLogo(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" className="w-full justify-start">
          <Plus className="mr-2 h-4 w-4" />
          {t("title")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] border-white/10 bg-white/60 dark:bg-black/80 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="flex items-center gap-4 py-4">
              <Avatar className="h-16 w-16 border border-dashed border-white/20 bg-white/5">
                <AvatarImage src={logo} />
                <AvatarFallback className="bg-transparent text-muted-foreground">
                  <Upload className="h-6 w-6" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <FormLabel className="cursor-pointer text-xs text-primary hover:underline relative">
                  {t("uploadLogo")}
                  <input
                    type="file"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={handleLogoUpload}
                    accept="image/*"
                  />
                </FormLabel>
                <p className="text-xs text-muted-foreground mt-1">
                  {t("logoHelp")}
                </p>
              </div>
            </div>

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
                      className="bg-white/5 border-white/10 h-12"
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
                      className="bg-white/5 border-white/10 h-12"
                    />
                  </FormControl>
                  <FormDescription>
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
