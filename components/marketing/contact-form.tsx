"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { SubmitContactInput } from "@/lib/validations";
import { submitContactForm } from "@/app/actions/contact";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { m } from "motion/react";
import { useTransition } from "react";
import { Loader2, Send } from "lucide-react";

export function ContactForm() {
  const t = useTranslations("Contact");
  const tValidations = useTranslations("Validations");
  const [isPending, startTransition] = useTransition();

  // Localized validation schema
  const contactSchema = z.object({
    name: z
      .string()
      .min(2, tValidations("nameMin"))
      .max(100, tValidations("nameMax")),
    email: z.string().email(tValidations("emailInvalid")),
    subject: z
      .string()
      .min(2, tValidations("subjectMin"))
      .max(200, tValidations("subjectMax")),
    message: z
      .string()
      .min(10, tValidations("messageMin"))
      .max(5000, tValidations("messageMax")),
  });

  const form = useForm<SubmitContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  async function onSubmit(data: SubmitContactInput) {
    startTransition(async () => {
      try {
        const result = await submitContactForm(data);

        if (!result.success) {
          toast.error(result.error || t("error"));
          return;
        }

        toast.success(t("success"), {
          description: t("successDesc"),
        });
        form.reset();
      } catch (error) {
        toast.error(t("errorGeneric"));
        console.error(error);
      }
    });
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-3xl border border-white/10 p-6 md:p-8 backdrop-blur-2xl bg-white/50 dark:bg-black/50 hover:bg-white/10 transition-all duration-500"
    >
      {/* Iridescent Shine Overlay */}
      <div className="absolute inset-0 bg-linear-to-br from-white/40 via-transparent to-transparent opacity-20 pointer-events-none" />

      <div className="relative z-10">
        <div className="text-center">
          <h2 className="text-3xl font-bold font-heading mb-4">
            {t("sendTitle")}
          </h2>
          <p className="text-muted-foreground">{t("sendDesc")}</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("labels.name")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("placeholders.name")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("labels.email")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("placeholders.email")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("labels.subject")}</FormLabel>
                  <FormControl>
                    <Input placeholder={t("placeholders.subject")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("labels.message")}</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t("placeholders.message")}
                      className="min-h-[120px] resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("submitting")}
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  {t("submit")}
                </>
              )}
            </Button>
          </form>
        </Form>
      </div>
    </m.div>
  );
}
