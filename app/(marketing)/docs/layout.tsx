/**
 * =============================================================================
 * NEXTRA DOCS LAYOUT
 * =============================================================================
 *
 * Dedicated layout for the /docs route that wraps children in the Nextra docs
 * theme Layout component. Provides sidebar navigation, navbar, footer, and
 * page map for documentation pages.
 *
 * This layout overrides the parent marketing layout for documentation routes,
 * giving docs their own full-page Nextra-powered UI with sidebar navigation.
 *
 * @see https://nextra.site/docs/docs-theme/start
 * =============================================================================
 */

import { Layout } from "nextra-theme-docs";
import { getPageMap } from "nextra/page-map";
import "nextra-theme-docs/style.css";
import { config } from "@/lib/config";
import { isDocsEnabled } from "@/lib/config/app";
import { getTranslations } from "next-intl/server";
import { generatePageMetadata } from "@/lib/seo";
import { redirect } from "next/navigation";

const baseMetadata = generatePageMetadata({
  title: `Documentation | ${config.app.name}`,
  description: `Official documentation for ${config.app.name}`,
});

/**
 * Metadata.
 */
export const metadata = {
  ...baseMetadata,
  title: {
    default: `Documentation | ${config.app.name}`,
    template: `%s | ${config.app.name} Docs`,
  },
};

export default async function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isDocsEnabled()) redirect("/");
  // Fetch translations for Docs namespace
  const t = await getTranslations("Docs");

  // Get page map for sidebar navigation
  const pageMap = await getPageMap("/docs");

  return (
    <Layout
      pageMap={pageMap}
      docsRepositoryBase={config.app.social.github}
      sidebar={{ defaultMenuCollapseLevel: 1 }}
      toc={{
        title: t("tocTitle"),
      }}
      feedback={{
        content: t("feedback"),
      }}
      editLink={null}
      // Last updated time format is handled by Nextra, but we can localize the label if supported
      // usually Nextra handles date formatting automatically based on locale if passed
    >
      <div className="mt-22">{children}</div>
    </Layout>
  );
}
