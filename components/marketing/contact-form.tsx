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
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { m } from "motion/react";
import { useTransition } from "react";
import { Loader2 } from "lucide-react";

const DEPARTMENT_OPTIONS = [
  "general",
  "sales",
  "support",
  "billing",
  "partnerships",
] as const;

export function ContactForm() {
  const t = useTranslations("Contact");
  const tValidations = useTranslations("Validations");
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
    department: z.enum([
      "sales",
      "support",
      "billing",
      "partnerships",
      "general",
    ]),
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
      department: "general",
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
          department: data.department,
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
        console.error(error);
      }
    });
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative"
    >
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
                    <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {t("labels.firstName")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("placeholders.firstName")}
                        className="bg-white/50 backdrop-blur-sm"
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
                    <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {t("labels.lastName")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("placeholders.lastName")}
                        className="bg-white/50 backdrop-blur-sm"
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
                    <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {t("labels.email")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("placeholders.email")}
                        className="bg-white/50 backdrop-blur-sm"
                        type="email"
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
                    <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {t("labels.phone")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("placeholders.phone")}
                        className="bg-white/50 backdrop-blur-sm"
                        type="tel"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* ROW 3: Department & Subject */}
            <div className="grid gap-4 md:grid-cols-2">
              {/* Department */}
              <FormField
                control={form.control}
                name="department"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {t("labels.department")}
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full bg-white/50 backdrop-blur-sm">
                          <SelectValue
                            placeholder={t("departmentPlaceholder")}
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {DEPARTMENT_OPTIONS.map((dept) => (
                          <SelectItem key={dept} value={dept}>
                            {t(`departments.${dept}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Subject */}
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {t("labels.subject")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("placeholders.subject")}
                        className="bg-white/50 backdrop-blur-sm"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* ROW 4: Message */}
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {t("labels.message")}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t("placeholders.message")}
                      className="min-h-[140px] resize-none bg-white/50 backdrop-blur-sm"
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
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-xs text-muted-foreground font-normal cursor-pointer">
                      {t("agreeToTermsLabel")}{" "}
                      <span className="underline cursor-pointer">
                        {t("termsAndConditions")}
                      </span>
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
              className="w-full bg-foreground text-background hover:bg-foreground/90"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("submitting")}
                </>
              ) : (
                t("submit")
              )}
            </Button>
          </form>
        </Form>
      </div>
    </m.div>
  );
}
