/**
 * Same-origin redirect URL helpers.
 *
 * Payment providers bounce users through success, cancel, and portal-return
 * URLs that can be influenced by browser requests. Keep every provider-facing
 * redirect pinned to the configured application origin so checkout flows cannot
 * be turned into open redirects or post-payment phishing links.
 */

interface SameOriginUrlOptions {
  /** Canonical app origin from configuration, for example https://app.example.com. */
  baseUrl: string;
  /** Relative path used when the caller omits a redirect target. */
  fallbackPath: string;
  /** Relative path prefixes this route is allowed to send users back to. */
  allowedPathPrefixes: readonly string[];
}

/**
 * Resolves an optional user-provided URL to an absolute same-origin URL.
 *
 * The allowlist accepts exact path matches and nested paths below approved
 * prefixes. The function returns `null` instead of falling back when an explicit
 * caller value is malformed, external, or outside the allowlist; callers should
 * translate `null` into a generic validation error.
 *
 * @param input - Optional relative or absolute URL supplied by the caller.
 * @param options - Canonical origin, fallback path, and allowed route prefixes.
 * @returns Absolute same-origin URL, or null when the input is not trusted.
 */
export function buildSameOriginUrl(
  input: string | undefined | null,
  options: SameOriginUrlOptions,
): string | null {
  const appUrl = new URL(options.baseUrl);
  const candidate = input?.trim() || options.fallbackPath;

  try {
    const resolved = new URL(candidate, appUrl);
    if (resolved.origin !== appUrl.origin) {
      return null;
    }

    const isAllowed = options.allowedPathPrefixes.some(
      (prefix) =>
        resolved.pathname === prefix || resolved.pathname.startsWith(`${prefix}/`),
    );

    return isAllowed ? resolved.toString() : null;
  } catch {
    return null;
  }
}
