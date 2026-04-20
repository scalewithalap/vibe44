"use client";

import { Button } from "@/components/ui/button";
import { KeyRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { m } from "motion/react";
import Link from "next/link";

/**
 * PasswordSettings component for managing account password.
 * Following Glassmorphism 2.0 design system.
 */
export function PasswordSettings() {
  const t = useTranslations("Security.Password");

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="rounded-2xl border border-border/50 bg-background/50 backdrop-blur-xl p-6 transition-all duration-500 hover:bg-background/80"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-start gap-4">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <KeyRound className="size-6" />
          </div>
          <div>
            <h3 className="font-heading text-lg font-semibold text-foreground">
              {t("title")}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("description")}
            </p>
          </div>
        </div>

        <Button
          asChild
          variant="outline"
          size="sm"
          className="bg-primary/5 text-primary hover:bg-primary/10 hover:text-primary font-semibold"
        >
          <Link href="/reset-password">
            {t("button")}
          </Link>
        </Button>
      </div>
    </m.div>
  );
}
