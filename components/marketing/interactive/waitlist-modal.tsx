/**
 * =============================================================================
 * WAITLIST
 * =============================================================================
 *
 * UI Component.
 *
 * =============================================================================
 */

"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { m } from "motion/react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { addToWaitlist } from "@/app/actions/waitlist";
import { useTranslations } from "next-intl";
import { useTransition } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface WaitlistProps {
  title?: string;
  description?: string;
  className?: string;
}

interface WaitlistModalProps extends WaitlistProps {
  children: React.ReactNode;
}

/**
 * @component WaitlistModal
 * @description A dialog modal for waitlist signup.
 */
export function WaitlistModal({
  children,
  title,
  description,
}: WaitlistModalProps) {
  const t = useTranslations("Waitlist");
  
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title || t("join")}</DialogTitle>
          <DialogDescription>
            {description || t("successDesc")}
          </DialogDescription>
        </DialogHeader>
        <WaitlistForm />
      </DialogContent>
    </Dialog>
  );
}

/**
 * @component Waitlist
 * @description A section for capturing email signups for a waitlist.
 */
export function Waitlist({ title, description, className }: WaitlistProps) {
  return (
    <div className={cn("text-center max-w-2xl mx-auto space-y-8", className)}>
      <div className="space-y-4">
        {title && (
          <h2 className="text-3xl md:text-4xl font-bold font-heading">
            {title}
          </h2>
        )}
        {description && (
          <p className="text-muted-foreground text-lg">{description}</p>
        )}
      </div>
      <WaitlistForm />
    </div>
  );
}

/**
 * @component WaitlistForm
 * @description The form component handles email input, submission state, and success feedback.
 */
export function WaitlistForm() {
  const [success, setSuccess] = React.useState(false);
  const t = useTranslations("Waitlist");
  const tValidations = useTranslations("Validations");
  const tCommon = useTranslations("Common");
  const [isPending, startTransition] = useTransition();

  // Localized validation schema
  const waitlistSchema = z.object({
    email: z.email(tValidations("emailInvalid")),
    source: z.string().default("landing"),
  });

  type WaitlistFormValues = z.input<typeof waitlistSchema>;

  const form = useForm<WaitlistFormValues>({
    resolver: zodResolver(waitlistSchema),
    defaultValues: {
      email: "",
      source: "landing",
    },
  });

  const onSubmit = (data: WaitlistFormValues) => {
    startTransition(async () => {
      try {
        const result = await addToWaitlist(data.email);

        if (!result.success) {
          toast.error(result.error || t("errorJoin"));
          return;
        }

        setSuccess(true);
        toast.success(t("success"));
        form.reset();
      } catch {
        toast.error(t("errorGeneric"));
      }
    });
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      {success ? (
        <m.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-6 rounded-2xl bg-primary/10 border border-primary/20 text-center"
        >
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
            <Send className="w-6 h-6 text-primary" />
          </div>
          <h3 className="font-bold text-lg mb-2">{t("success")}</h3>
          <p className="text-sm text-muted-foreground">{t("successDesc")}</p>
          <button
            onClick={() => setSuccess(false)}
            className="mt-4 text-xs font-medium text-primary hover:underline"
          >
            {t("addAnother")}
          </button>
        </m.div>
      ) : (
        <form onSubmit={form.handleSubmit(onSubmit)} className="relative">
          <input
            {...form.register("email")}
            type="email"
            placeholder={tCommon("emailPlaceholder")}
            disabled={isPending}
            className="w-full h-12 pl-4 pr-12 rounded-full border border-border bg-background shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50 transition-all font-body"
            required
          />
          <button
            type="submit"
            disabled={isPending}
            className={cn(
              "absolute right-1 top-1 h-10 w-10 rounded-full flex items-center justify-center transition-all",
              isPending
                ? "bg-muted text-muted-foreground"
                : "bg-primary text-primary-foreground hover:bg-primary/90",
            )}
          >
            {isPending ? (
              <>
                <span className="ml-0.5 animate-spin">⏳</span>
                <span className="sr-only">{t("joining")}</span>
              </>
            ) : (
              <Send className="w-4 h-4 ml-0.5" />
            )}
          </button>
          {/* Show validation errors if any (using default Zod messages or toast, usually for single field inputs we just rely on HTML5 required + toast on error, but we have zod schema now) */}
          {form.formState.errors.email && (
            <p className="absolute -bottom-6 left-4 text-xs text-red-500">
              {form.formState.errors.email.message}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
