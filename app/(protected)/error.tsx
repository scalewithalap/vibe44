/**
 * =============================================================================
 * ERROR
 * =============================================================================
 *
 * Utility module.
 *
 * =============================================================================
 */

"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { isDevMode } from "@/lib/config";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/**
 * Protected Error component.
 */
export default function ProtectedError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
    console.error("[ProtectedError]", error);
  }, [error]);

  const t = useTranslations("Error");
  const tCommon = useTranslations("Common");

  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <Card className="max-w-md border-red-100 bg-red-50/50 dark:border-red-900/20 dark:bg-red-900/10">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20">
            <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
          </div>
          <CardTitle>{t("title")}</CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isDevMode() && (
            <div className="rounded-lg bg-muted/50 p-4 border border-white/10">
              <p className="text-sm font-medium text-foreground">
                {error.name}: {error.message}
              </p>
              {error.digest && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {t("summary")}: {error.digest}
                </p>
              )}
            </div>
          )}
          <p className="text-center text-sm text-muted-foreground">
            {t("fallback")}
          </p>
        </CardContent>
        <CardFooter>
          <Button onClick={reset} variant="outline" className="w-full">
            <RefreshCw className="mr-2 h-4 w-4" />
            {tCommon("tryAgain")}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
