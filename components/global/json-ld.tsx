/**
 * =============================================================================
 * JSON-LD STRUCTURED DATA COMPONENT
 * =============================================================================
 *
 * Renders a `<script type="application/ld+json">` tag for structured data.
 * Uses a safe serializer to prevent XSS via `</script>` injection.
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
  /** CSP nonce from proxy.ts for script-src compliance. */
  nonce?: string;
}

/**
 * Safely serialize data for injection into a `<script>` tag.
 * Escapes characters that could break out of the JSON-LD block:
 * - `<` prevents `</script>` tag injection
 * - `>` prevents `-->` comment closers
 * - `&` prevents HTML entity injection
 * - Unicode line/paragraph separators for JSON spec compliance
 *
 * @see https://redux.js.org/usage/server-rendering#security-considerations
 */
function safeJsonLdStringify(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Json Ld component.
 */
export function JsonLd({ data, nonce }: JsonLdProps) {
  return (
    <script
      nonce={nonce}
      suppressHydrationWarning
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(data) }}
    />
  );
}
