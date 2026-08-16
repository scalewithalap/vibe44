/**
 * =============================================================================
 * GLOBAL TRANSLATION VALUE INJECTION
 * =============================================================================
 *
 * Preprocesses a next-intl messages object by replacing global placeholder
 * tokens (e.g. {company}, {app_name}) with their concrete values at load time.
 *
 * WHY: next-intl v4 removed `defaultTranslationValues`. Instead of passing
 * global values at the provider level, we bake them directly into the message
 * strings before next-intl ever sees them. This is fully compatible with RSC
 * serialization and eliminates the need for every `t()` call to supply these
 * common values.
 *
 * @see https://next-intl.dev/blog/next-intl-3-22#defaulttranslationvalues
 * =============================================================================
 */

interface Messages {
  [key: string]: string | Messages;
}

/**
 * Recursively walks a messages object and replaces all occurrences of
 * `{key}` for each entry in `values` with the corresponding string.
 *
 * @example
 * ```ts
 * injectGlobalValues(
 *   { greeting: "Welcome to {company}!" },
 *   { company: "Acme Corp" }
 * );
 * // => { greeting: "Welcome to Acme Corp!" }
 * ```
 */
export function injectGlobalValues(
  messages: Messages,
  values: Record<string, string>,
): Messages {
  const entries = Object.entries(values);
  if (entries.length === 0) return messages;

  const result: Messages = {};

  for (const [key, value] of Object.entries(messages)) {
    if (typeof value === "string") {
      let replaced = value;
      for (const [token, replacement] of entries) {
        replaced = replaced.replaceAll(`{${token}}`, replacement);
      }
      result[key] = replaced;
    } else {
      result[key] = injectGlobalValues(value, values);
    }
  }

  return result;
}
