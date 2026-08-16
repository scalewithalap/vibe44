/**
 * =============================================================================
 * CONTACT FORM
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { FloatingLabelInput } from "@/components/ui/floating-label-input";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { m } from "motion/react";
import { useTransition } from "react";
import { Send } from "lucide-react";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";
import Link from "next/link";

/**
 * Contact Form component.
 */
export function ContactForm() {
  const t = useTranslations("Contact");
  const tValidations = useTranslations("Validations");
  const tCommon = useTranslations("Common");
  const [isPending, startTransition] = useTransition();

  // Localized validation schema — rebuilt per-render for translated messages
  const localizedSchema = z.object({
    firstName: z
      .string()
      .min(2, tValidations("firstNameMin"))
      .max(50, tValidations("firstNameMax")),
    lastName: z
      .string()
      .min(2, tValidations("lastNameMin"))
      .max(50, tValidations("lastNameMax")),
    email: z.email(tValidations("emailInvalid")),
    phone: z.string().max(20).optional().or(z.literal("")),
    subject: z
      .string()
      .min(2, tValidations("subjectMin"))
      .max(200, tValidations("subjectMax")),
    message: z
      .string()
      .min(10, tValidations("messageMin"))
      .max(5000, tValidations("messageMax")),
    agreeToTerms: z.boolean().refine((val) => val === true, {
      message: t("agreeToTermsRequired"),
    }),
  });

  const form = useForm<z.infer<typeof localizedSchema>>({
    resolver: zodResolver(localizedSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
      agreeToTerms: false,
    },
  });

  async function onSubmit(data: z.infer<typeof localizedSchema>) {
    startTransition(async () => {
      try {
        const result = await submitContactForm({
          name: `${data.firstName} ${data.lastName}`.trim(),
          email: data.email,
          phone: data.phone,
          subject: data.subject,
          message: data.message,
        });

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
        log.error("Contact form submission error:", error);
        captureError(error, "contact_form_submit_failed");
      }
    });
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative min-w-0 overflow-hidden px-2"
    >
      <div className="mb-6">
        <h2 className="font-heading text-2xl font-semibold text-foreground">
          {t("sendTitle")}
        </h2>
        <p className="text-muted-foreground mt-1">{t("sendDesc")}</p>
      </div>
      <div className="relative z-10">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* ROW 1: First Name & Last Name */}
            <div className="grid gap-4 md:grid-cols-2">
              {/* First Name */}
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <FloatingLabelInput
                        id="firstName"
                        label={t("labels.firstName")}
                        placeholder={t("placeholders.firstName")}
                        className="bg-white/50 dark:bg-white/5 backdrop-blur-sm h-12"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Last Name */}
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <FloatingLabelInput
                        id="lastName"
                        label={t("labels.lastName")}
                        placeholder={t("placeholders.lastName")}
                        className="bg-white/50 dark:bg-white/5 backdrop-blur-sm h-12"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* ROW 2: Email & Phone */}
            <div className="grid gap-4 md:grid-cols-2">
              {/* Email */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <FloatingLabelInput
                        id="email"
                        type="email"
                        label={tCommon("Labels.email")}
                        placeholder={tCommon("emailPlaceholder")}
                        className="bg-white/50 dark:bg-white/5 backdrop-blur-sm h-12"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Phone */}
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <FloatingLabelInput
                        id="phone"
                        type="tel"
                        label={t("labels.phone")}
                        placeholder={t("placeholders.phone")}
                        className="bg-white/50 dark:bg-white/5 backdrop-blur-sm h-12"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* ROW 3: Subject */}
            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <FloatingLabelInput
                      id="subject"
                      label={t("labels.subject")}
                      placeholder={t("placeholders.subject")}
                      className="bg-white/50 dark:bg-white/5 backdrop-blur-sm h-12"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* ROW 4: Message */}
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs mb-1 pl-0.5 font-bold uppercase tracking-wider text-muted-foreground">
                    {t("labels.message")}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t("placeholders.message")}
                      className="min-h-[140px] resize-none bg-white/50 dark:bg-white/5 backdrop-blur-sm"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Agreement Checkbox */}
            <FormField
              control={form.control}
              name="agreeToTerms"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1">
                    <FormLabel className="text-sm text-muted-foreground font-medium">
                      {t("agreeToTermsLabel")}{" "}
                      <Link href="/terms" className="underline cursor-pointer">
                        {t("termsAndConditions")}
                      </Link>
                      &{" "}
                      <Link
                        href="/privacy"
                        className="underline cursor-pointer"
                      >
                        {t("privacyPolicy")}.
                      </Link>
                    </FormLabel>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />

            {/* Submit */}
            <Button
              type="submit"
              size="lg"
              className="w-full bg-primary font-semibold text-md text-background hover:bg-foreground"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  {t("sending")}
                  <span className="ml-0.5 animate-spin">⏳</span>
                </>
              ) : (
                <>
                  {tCommon("sendMessage")}
                  <Send className="w-6 h-6 -ml-0.5" />
                </>
              )}
            </Button>
          </form>
        </Form>
      </div>
    </m.div>
  );
}
