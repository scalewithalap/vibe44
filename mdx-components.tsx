/**
 * =============================================================================
 * MDX COMPONENTS
 * =============================================================================
 *
 * Required by Nextra V4. Exports the useMDXComponents function that maps
 * standard HTML elements to nextra-theme-docs components for rendering MDX
 * content with the docs theme styling.
 *
 * @see https://nextra.site/docs/file-conventions/mdx-components-file
 * =============================================================================
 */

import { useMDXComponents as getDocsMDXComponents } from "nextra-theme-docs";

const docsComponents = getDocsMDXComponents();

export function useMDXComponents(
  components?: Record<string, React.ComponentType>,
) {
  return {
    ...docsComponents,
    ...components,
  };
}
