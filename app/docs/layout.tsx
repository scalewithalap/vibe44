/**
 * =============================================================================
 * FUMADOCS DOCS LAYOUT
 * =============================================================================
 *
 * Dedicated layout for the /content route using Fumadocs DocsLayout.
 * Provides sidebar navigation, search, and page tree for documentation pages.
 *
 * @see https://fumadocs.dev/docs/ui/layouts/docs
 * =============================================================================
 */

import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { docsSource } from "@/lib/docs/source";
import { docsLayoutOptions } from "@/app/layout.config";
import { isDocsEnabled } from "@/lib/config/app";
import { notFound } from "next/navigation";

export default function DocsRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isDocsEnabled()) notFound();

  return (
    <DocsLayout
      tree={docsSource.pageTree}
      {...docsLayoutOptions}
      sidebar={{ defaultOpenLevel: 1, collapsible: true }}
    >
      {children}
    </DocsLayout>
  );
}
