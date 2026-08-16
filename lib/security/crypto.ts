/**
 * =============================================================================
 * CRYPTOGRAPHIC UTILITIES
 * =============================================================================
 *
 * Secure random string generation using Node.js `crypto` module.
 * Replaces `Math.random()` in security-sensitive contexts (file paths,
 * referral codes, tokens) where predictable output is a vulnerability.
 *
 * OWASP A04:2025 — Cryptographic Failures
 *
 * Usage:
 * ```typescript
 * import { secureRandomString, secureRandomHex } from "@/lib/security/crypto";
 *
 * const token = secureRandomString(12);   // "a7f3k9m2x4p1"
 * const hex   = secureRandomHex(16);      // "3a7f...c9d2" (32 chars)
 * ```
 * =============================================================================
 */

import { randomBytes } from "crypto";

// =============================================================================
// SECURE RANDOM STRING
// =============================================================================

/**
 * Generates a cryptographically secure random string using base-36 encoding.
 * Drop-in replacement for `Math.random().toString(36).substring(2, n)`.
 *
 * @param length - Desired string length (default: 8)
 * @returns Alphanumeric string [a-z0-9] of the specified length
 */
export function secureRandomString(length: number = 8): string {
  // Generate enough random bytes to cover the desired length after base-36 encoding.
  // Each byte provides ~1.3 base-36 characters, so we need ceil(length / 1.3) bytes.
  const bytesNeeded = Math.ceil((length * 3) / 4);
  const bytes = randomBytes(bytesNeeded);

  // Convert to base-36 (alphanumeric lowercase) and trim to exact length
  let result = "";
  for (const byte of bytes) {
    result += byte.toString(36).padStart(2, "0");
    if (result.length >= length) break;
  }

  return result.substring(0, length);
}

// =============================================================================
// SECURE RANDOM HEX
// =============================================================================

/**
 * Generates a cryptographically secure hex string.
 *
 * @param bytes - Number of random bytes (output length = bytes * 2)
 * @returns Hex string of length `bytes * 2`
 */
export function secureRandomHex(bytes: number = 16): string {
  return randomBytes(bytes).toString("hex");
}
