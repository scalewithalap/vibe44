/**
 * =============================================================================
 * API
 * =============================================================================
 *
 * Page component for this route.
 *
 * =============================================================================
 */

"use client";

import dynamic from "next/dynamic";
import { openApiSpec } from "@/lib/api/openapi";
import { config } from "@/lib/config";
import { isApiReferenceEnabled } from "@/lib/config/app";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Dynamically import Scalar API Reference to avoid SSR issues (Vue-based wrapper)
const ApiReferenceReact = dynamic(
  () =>
    import("@scalar/api-reference-react").then((mod) => mod.ApiReferenceReact),
  { ssr: false },
);

// Import styles client-side only via dynamic import effect
import "@scalar/api-reference-react/style.css";

import { useTranslations } from "next-intl";

/**
 * API Documentation Page
 *
 * Renders the OpenAPI documentation using Scalar's modern API Reference.
 * Wrapped in a Glassmorphic container for visual consistency with the default design system.
 */
export default function ApiDocsPage() {
  const t = useTranslations("ApiDocs");
  const router = useRouter();

  useEffect(() => {
    if (!isApiReferenceEnabled()) router.replace("/");
  }, [router]);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight">{t("title")}</h1>
          <p className="mt-2 text-muted-foreground">
            {t("description", { company: config.app.shortName })}
          </p>
        </div>
        <div className="rounded-xl border border-white/20 bg-white/40 dark:bg-black/40 backdrop-blur-xl shadow-sm overflow-hidden">
          <ApiReferenceReact
            configuration={{
              content: openApiSpec,
              theme: "purple",
              hideModels: false,
              hideDownloadButton: false,
              withDefaultFonts: false,
            }}
          />
        </div>
      </div>
    </div>
  );
}
