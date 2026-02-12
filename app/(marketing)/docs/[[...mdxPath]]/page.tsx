/**
 * =============================================================================
 * NEXTRA CATCH-ALL MDX PAGE
 * =============================================================================
 *
 * The Nextra V4 catch-all route that maps content/ directory MDX files to
 * /docs/* URLs. This single file handles all documentation pages by:
 *
 * 1. Generating static params for all MDX pages at build time
 * 2. Loading the appropriate MDX content for each route
 * 3. Rendering it with the Nextra docs theme wrapper (TOC, metadata, etc.)
 *
 * @see https://nextra.site/docs/file-conventions/content-directory
 * =============================================================================
 */

import { importPage } from "nextra/pages";
import { useMDXComponents as getMDXComponents } from "../../../../mdx-components";

/**
 * generateStaticParams is intentionally omitted.
 * The root layout exports `dynamic = "force-dynamic"` for cookie-based i18n,
 * so this page is always server-rendered on demand. Exporting generateStaticParams
 * would trigger Turbopack module graph instantiation during the build's
 * "Collecting page data" phase, causing next-intl locale context errors
 * since there's no request scope available at build time.
 */

export async function generateMetadata(props: {
  params: Promise<{ mdxPath?: string[] }>;
}) {
  const params = await props.params;
  const { metadata } = await importPage(params.mdxPath);
  return metadata;
}

const Wrapper = getMDXComponents().wrapper;

export default async function Page(props: {
  params: Promise<{ mdxPath?: string[] }>;
}) {
  const params = await props.params;
  const {
    default: MDXContent,
    toc,
    metadata,
    sourceCode,
  } = await importPage(params.mdxPath);
  return (
    <Wrapper toc={toc} metadata={metadata} sourceCode={sourceCode}>
      <MDXContent {...props} params={params} />
    </Wrapper>
  );
}
