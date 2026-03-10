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

import { Layout, Navbar } from "nextra-theme-docs";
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
  const t = await getTranslations("Docs");
  const pageMap = await getPageMap("/docs");

  return (
    <div className="nextra-custom-layout pt-20 md:pt-24 flex-1 flex flex-col w-full h-full">
      <Layout
        pageMap={pageMap}
        docsRepositoryBase={config.app.social.github}
        sidebar={{ defaultMenuCollapseLevel: 1 }}
        navbar={<Navbar logo={<span className="font-semibold text-[17px]">Documentation</span>} />}
        toc={{
          title: t("tocTitle"),
        }}
        feedback={{
          content: t("feedback"),
        }}
        editLink={null}
      >
        <div className="pt-4 md:pt-8 pb-12 md:pb-24">{children}</div>
      </Layout>
    </div>
  );
}
