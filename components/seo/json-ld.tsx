/**
 * =============================================================================
 * JSON-LD STRUCTURED DATA COMPONENT
 * =============================================================================
 *
 * Renders a `<script type="application/ld+json">` tag for structured data.
 *
 * USAGE:
 * ```tsx
 * import { JsonLd } from "@/components/seo/json-ld";
 * import { generateOrganizationSchema } from "@/lib/seo";
 *
 * <JsonLd data={generateOrganizationSchema()} />
 * ```
 */

interface JsonLdProps {
  /** JSON-LD structured data object (must include @context and @type). */
  data: Record<string, unknown> | Record<string, unknown>[];
}

/**
 * Json Ld component.
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
