"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { subscribeToNewsletter } from "@/app/actions/newsletter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Loader2, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { m, AnimatePresence } from "motion/react";

interface NewsletterFormProps {
  source?: string;
  className?: string;
  variant?: "inline" | "stacked";
}

export function NewsletterForm({
  source = "website",
  className,
  variant = "inline",
}: NewsletterFormProps) {
  const tCommon = useTranslations("Common");

  const [email, setEmail] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsPending(true);

    try {
      const result = await subscribeToNewsletter(email, source);

      if (!result.success) {
        toast.error(result.error || tCommon("serverErrors.generic"));
        return;
      }

      setIsSuccess(true);
      setEmail("");

      // Reset success state after a few seconds
      setTimeout(() => setIsSuccess(false), 3000);

      toast.success("You've been subscribed to our newsletter.");
    } catch {
      toast.error(tCommon("serverErrors.generic"));
    } finally {
      setIsPending(false);
    }
  };

  const isStacked = variant === "stacked";

  return (
    <form
      className={cn(
        "w-full gap-3",
        isStacked ? "flex flex-col" : "flex flex-col sm:flex-row",
        className,
      )}
      onSubmit={handleSubmit}
    >
      <Input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={tCommon("emailPlaceholder")}
        disabled={isPending || isSuccess}
        required
        className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus-visible:ring-primary/20 focus-visible:border-primary rounded-xl h-12 shadow-sm w-full px-4"
      />
      <Button
        type="submit"
        disabled={isPending || isSuccess || !email}
        size={isStacked ? "default" : "icon"}
        aria-label={isSuccess ? "Subscribed to newsletter" : "Subscribe to newsletter"}
        className={cn(
          "bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 rounded-xl shrink-0 h-12 shadow-sm transition-transform flex items-center justify-center font-bold",
          !isStacked && "w-full sm:w-12 active:scale-95",
          isStacked && "w-full active:scale-[0.98]",
        )}
      >
        <AnimatePresence mode="wait">
          {isPending ? (
            <m.div
              key="loading"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center justify-center w-full"
            >
              <Loader2 className="w-5 h-5 shrink-0 animate-spin" />
            </m.div>
          ) : isSuccess ? (
            <m.div
              key="success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center justify-center w-full"
            >
              <Check className="w-5 h-5 shrink-0 text-emerald-500" />
            </m.div>
          ) : (
            <m.div
              key="default"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center justify-center w-full"
            >
              {isStacked ? (
                <span className="text-base">{tCommon("subscribe")}</span>
              ) : (
                <>
                  <span className="sm:hidden text-lg">
                    {tCommon("subscribe")}
                  </span>
                  <Send className="w-5 h-5 shrink-0" />
                </>
              )}
            </m.div>
          )}
        </AnimatePresence>
      </Button>
    </form>
  );
}
