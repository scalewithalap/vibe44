/**
 * =============================================================================
 * MDX COMPONENTS
 * =============================================================================
 *
 * Required by Fumadocs. Exports the useMDXComponents function that maps
 * standard HTML elements to fumadocs-ui components for rendering MDX
 * content with the docs theme styling.
 *
 * @see https://fumadocs.dev/docs/ui/mdx
 * =============================================================================
 */

import defaultMdxComponents from "fumadocs-ui/mdx";

export function useMDXComponents(
  components?: Record<string, React.ComponentType>,
) {
  return {
    ...defaultMdxComponents,
    ...components,
  };
}
