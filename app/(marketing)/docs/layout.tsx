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

import { Footer, Layout, Navbar } from "nextra-theme-docs";
import { getPageMap } from "nextra/page-map";
import "nextra-theme-docs/style.css";
import { config } from "@/lib/config";

export const metadata = {
  title: {
    default: `Documentation | ${config.app.name}`,
    template: `%s | ${config.app.name} Docs`,
  },
  description: `Official documentation for ${config.app.name}`,
};

const navbar = (
  <Navbar
    logo={
      <span className="font-heading font-bold text-lg">
        {config.app.name} <span className="text-muted-foreground">Docs</span>
      </span>
    }
    projectLink={config.app.social.github}
  />
);

const footer = (
  <Footer>
    MIT {new Date().getFullYear()} © {config.app.name}.
  </Footer>
);

export default async function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Layout
      navbar={navbar}
      pageMap={await getPageMap("/docs")}
      docsRepositoryBase={config.app.social.github}
      footer={footer}
      editLink="Edit this page on GitHub"
      sidebar={{ defaultMenuCollapseLevel: 1 }}
    >
      {children}
    </Layout>
  );
}
