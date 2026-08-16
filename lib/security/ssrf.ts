/**
 * =============================================================================
 * URL VALIDATOR — SSRF Protection
 * =============================================================================
 *
 * Validates and sanitizes user-supplied URLs to prevent Server-Side Request
 * Forgery (SSRF) attacks. Blocks access to internal networks, cloud metadata
 * endpoints, and non-HTTP(S) schemes.
 *
 * Usage:
 * ```typescript
 * import { isAllowedUrl, sanitizeUrl } from "@/lib/security/ssrf";
 *
 * if (!isAllowedUrl(userInput)) {
 *   throw new Error("URL not allowed");
 * }
 *
 * const safe = sanitizeUrl(userInput);
 * if (!safe) throw new Error("URL blocked");
 * ```
 * =============================================================================
 */

// =============================================================================
// BLOCKED PATTERNS
// =============================================================================

/**
 * Private/reserved IPv4 ranges (RFC 1918 + RFC 5737 + loopback + link-local).
 */
const BLOCKED_IPV4_PREFIXES = [
  "10.", // Class A private
  "172.16.", // Class B private (172.16.0.0 – 172.31.255.255)
  "172.17.",
  "172.18.",
  "172.19.",
  "172.20.",
  "172.21.",
  "172.22.",
  "172.23.",
  "172.24.",
  "172.25.",
  "172.26.",
  "172.27.",
  "172.28.",
  "172.29.",
  "172.30.",
  "172.31.",
  "192.168.", // Class C private
  "127.", // Loopback
  "169.254.", // Link-local (AWS/GCP/Azure metadata)
  "0.", // "This" network
  "100.64.", // Carrier-grade NAT (RFC 6598)
  "198.51.100.", // Documentation (RFC 5737)
  "203.0.113.", // Documentation (RFC 5737)
  "224.", // Multicast
  "255.", // Broadcast
];

/**
 * Blocked hostnames that resolve to internal services.
 */
const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "0.0.0.0",
  "[::]",
  "[::1]",
  "metadata.google.internal", // GCP metadata
  "metadata.internal",
  "instance-data", // AWS fallback
]);

/**
 * Only these URL schemes are permitted.
 */
const ALLOWED_SCHEMES = new Set(["http:", "https:"]);

// =============================================================================
// PUBLIC API
// =============================================================================

/**
 * Check if a URL is safe to fetch from the server.
 * Returns false for any URL targeting internal networks, cloud metadata,
 * or non-HTTP(S) schemes.
 *
 * @param url - The URL string to validate
 * @returns true if the URL is safe, false if it should be blocked
 */
export function isAllowedUrl(url: string): boolean {
  try {
    const parsed = new URL(url);

    // Block non-HTTP(S) schemes (file://, ftp://, data:, javascript:, etc.)
    if (!ALLOWED_SCHEMES.has(parsed.protocol)) {
      return false;
    }

    const hostname = parsed.hostname.toLowerCase();

    // Block known internal hostnames
    if (BLOCKED_HOSTNAMES.has(hostname)) {
      return false;
    }

    // Block IPv6 loopback
    if (hostname === "[::1]" || hostname === "::1") {
      return false;
    }

    // Block private IPv4 ranges
    for (const prefix of BLOCKED_IPV4_PREFIXES) {
      if (hostname.startsWith(prefix)) {
        return false;
      }
    }

    // Block pure IPv4 addresses that parse as numbers (e.g., 2130706433 = 127.0.0.1)
    if (/^\d+$/.test(hostname)) {
      return false;
    }

    // Block hex/octal IP representations (e.g., 0x7f000001, 0177.0.0.1)
    if (/^0[xX]/.test(hostname) || /^0\d/.test(hostname)) {
      return false;
    }

    return true;
  } catch {
    // Invalid URL — block it
    return false;
  }
}

/**
 * Sanitize a user-provided URL. Returns the cleaned URL string if valid,
 * or null if the URL is blocked or malformed.
 *
 * @param url - The URL string to sanitize
 * @returns The sanitized URL string, or null if blocked
 */
export function sanitizeUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (!isAllowedUrl(trimmed)) return null;

  // Reconstruct from URL object to normalize
  try {
    const parsed = new URL(trimmed);
    return parsed.toString();
  } catch {
    return null;
  }
}
