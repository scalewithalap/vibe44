/**
 * =============================================================================
 * 404 NOT FOUND PAGE
 * =============================================================================
 *
 * Custom 404 error page with helpful navigation options.
 *
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/not-found
 * =============================================================================
 */

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { FileQuestion, Home, ArrowLeft, Search } from "lucide-react";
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
 * Not Found component.
 */
export default function NotFound() {
  const t = useTranslations("NotFound");
  const tCommon = useTranslations("Common");
  const router = useRouter();

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <Card className="w-full max-w-md border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted/50">
            <FileQuestion className="h-8 w-8 text-muted-foreground" />
          </div>
          <CardTitle className="text-2xl font-bold font-heading">
            {t("title")}
          </CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>

        <CardContent>
          <div className="rounded-lg bg-muted/30 p-4 text-center border border-white/10">
            <p className="text-6xl font-bold text-muted-foreground/50 font-mono">
              {t("code")}
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-3">
          <Button className="w-full" asChild>
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              {t("goHome")}
            </Link>
          </Button>
          <div className="flex w-full gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => router.back()}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("goBack")}
            </Button>
            <Button variant="outline" className="flex-1" asChild>
              <Link href="/dashboard">
                <Search className="mr-2 h-4 w-4" />
                {tCommon("dashboard")}
              </Link>
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
