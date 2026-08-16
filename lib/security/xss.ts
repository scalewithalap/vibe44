/**
 * =============================================================================
 * XSS PROTECTION — INLINE SCRIPTS
 * =============================================================================
 *
 * Validates inline JavaScript strings before they are injected into the DOM
 * via <script> tags. Prevents HTML injection and script-breakout attacks.
 *
 * @module lib/security/xss
 */

/**
 * Validates if a string is safe to be used as an inline script.
 *
 * This function performs several checks:
 * 1. Blocks `</script>` tags (case-insensitive) to prevent breaking out of
 *    the script context.
 * 2. Blocks common HTML tag patterns to prevent injection of other elements.
 * 3. Blocks HTML comments (`<!--`, `-->`) to avoid parsing quirks.
 *
 * @param script - The inline script content to validate
 * @returns true if the script is considered safe, false otherwise
 */
export function isValidInlineScript(script: string): boolean {
  if (!script || typeof script !== "string") return false;

  const trimmed = script.trim();
  if (trimmed === "") return false;

  // 1. Prevent breaking out of <script> tag.
  // The browser's HTML parser ends a script block at the first case-insensitive
  // occurrence of `</script` followed by whitespace, `>`, or `/`.
  // We block `</script` globally to be safe.
  if (/<\/script/i.test(trimmed)) {
    return false;
  }

  // 2. Block other HTML-like tags to prevent injection of elements like
  // <img>, <svg>, <iframe> etc.
  // We look for `<` followed by a letter or `/` then a letter.
  // This allows `x < y` (with spaces) but blocks `<img` or `</div`.
  if (/<[a-zA-Z\/!]/.test(trimmed)) {
    return false;
  }

  // 3. Block HTML comments.
  // HTML comments in scripts can be used for various bypasses in older browsers
  // or specific parsing modes.
  if (/<!--|-->/.test(trimmed)) {
    return false;
  }

  return true;
}
