/**
 * =============================================================================
 * APPLICATION CARD
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, CheckCircle2, Rocket, Ban, Loader2 } from "lucide-react";

interface ApplicationCardProps {
  initialStatus: string | null;
}

/**
 * Application Card component.
 */
export function ApplicationCard({ initialStatus }: ApplicationCardProps) {
  const status = initialStatus ?? "none";
  const [isPending, startTransition] = useTransition();
  const t = useTranslations("Dashboard.Affiliate.application");

  const onSubmit = () => {
    startTransition(async () => {
      // simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success(t("toasts.submitted"));
    });
  };

  if (status === "pending") {
    return (
      <Card className="p-8 flex flex-col items-center justify-center text-center space-y-4 min-h-[400px]">
        <div className="p-4 rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
          <Clock className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight">
          {t("underReview")}
        </h2>
        <p className="text-muted-foreground max-w-sm">{t("reviewDesc")}</p>
      </Card>
    );
  }

  if (status === "rejected") {
    return (
      <Card className="p-8 flex flex-col items-center justify-center text-center space-y-4 min-h-[400px]">
        <div className="p-4 rounded-full bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400">
          <Ban className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight">
          {t("programTitle")}
        </h2>
        <p className="text-muted-foreground max-w-sm">{t("rejectedDesc")}</p>
        <Button onClick={onSubmit} disabled={isPending}>
          {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {t("buttons.reapply")}
        </Button>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="grid md:grid-cols-2 gap-0">
        <div className="p-8 md:p-12 flex flex-col justify-center space-y-6 bg-linear-to-br from-violet-500/10 via-violet-500/5 to-transparent">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight font-heading">
              {t("programTitle")}
            </h2>
            <p className="text-lg text-muted-foreground">{t("programDesc")}</p>
          </div>

          <ul className="space-y-3">
            {[
              t("benefits.commission"),
              t("benefits.payouts"),
              t("benefits.analytics"),
            ].map((benefit, i) => (
              <li key={i} className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-violet-500" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>

          <div className="pt-4">
            <Button
              size="lg"
              className="w-full md:w-auto"
              onClick={onSubmit}
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Rocket className="mr-2 h-4 w-4" />
              )}
              {t("buttons.join")}
            </Button>
          </div>
        </div>
        <div className="relative h-64 md:h-auto bg-muted/50 flex items-center justify-center p-8">
          {/* Placeholder for illustration */}
          <div className="text-center space-y-2 opacity-50">
            <div className="text-6xl">🤝</div>
          </div>
        </div>
      </div>
    </Card>
  );
}
