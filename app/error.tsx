/**
 * =============================================================================
 * GLOBAL ERROR BOUNDARY
 * =============================================================================
 *
 * Catches unhandled errors in the application and displays a user-friendly
 * error message with recovery options.
 *
 * @see https://nextjs.org/docs/app/building-your-application/routing/error-handling
 * =============================================================================
 */

"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { isDevMode, config } from "@/lib/config";
import { AlertTriangle, RefreshCw, Home, Bug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { log } from "@/lib/system/logger";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Global Error component.
 */
export default function GlobalError({ error, reset }: ErrorProps) {
  const t = useTranslations("Error");
  const tCommon = useTranslations("Common");

  useEffect(() => {
    // Report to Sentry
    Sentry.captureException(error);

    // Log error to console in development
    log.error("[GlobalError]", error);

    // Track error for analytics (if available)
    if (typeof window !== "undefined" && window.datafast) {
      window.datafast("error", {
        error_type: error.name,
        message: error.message?.slice(0, 255),
        digest: error.digest || "unknown",
      });
    }
  }, [error]);

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <Card className="w-full max-w-md border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20">
            <AlertTriangle className="h-8 w-8 text-red-600 dark:text-red-400" />
          </div>
          <CardTitle className="text-2xl font-heading">{t("title")}</CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Error details (development only) */}
          {isDevMode() && (
            <div className="rounded-lg bg-muted/50 p-4 border border-white/10">
              <p className="text-sm font-medium text-foreground">
                {error.name}: {error.message}
              </p>
              {error.digest && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {t("errorId", { digest: error.digest })}
                </p>
              )}
            </div>
          )}

          {/* User-friendly message */}
          <p className="text-center text-sm text-muted-foreground">
            {t("message")}
          </p>
        </CardContent>

        <CardFooter className="flex flex-col gap-3">
          <Button onClick={reset} className="w-full">
            <RefreshCw className="mr-2 h-4 w-4" />
            {tCommon("tryAgain")}
          </Button>
          <div className="flex w-full gap-3">
            <Button variant="outline" className="flex-1" asChild>
              <Link href="/">
                <Home className="mr-2 h-4 w-4" />
                {t("home")}
              </Link>
            </Button>
            <Button variant="outline" className="flex-1" asChild>
              <Link href={`mailto:${config.app.supportEmail}`}>
                <Bug className="mr-2 h-4 w-4" />
                {t("report")}
              </Link>
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
