/**
 * =============================================================================
 * API KEY SERVICE
 * =============================================================================
 *
 * Secure API key generation and validation for developer API access.
 *
 * SECURITY MODEL:
 * - Keys are generated with cryptographically secure randomness
 * - Only the key HASH is stored in the database (never the raw key)
 * - Keys use an environment prefix (sk_live_) for identification
 * - Full key is shown only ONCE at creation time, then never again
 *
 * KEY FORMAT: sk_live_<64 hex chars>
 * Example: sk_live_a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef12345678
 *
 * STORAGE:
 * - keyHash: SHA-256 hash of full key (for validation)
 * - keyPrefix: Display format showing prefix and suffix (e.g. sk_live_e162f......2f4p5)
 *
 * BACKWARD COMPATIBILITY:
 * - Legacy keys with `sk_` prefix (67 chars) are still validated.
 * - Validation uses hash-only lookup — prefix is NOT part of the WHERE clause.
 *
 * WHY THIS PATTERN:
 * This mirrors how GitHub, Stripe, and other APIs handle keys.
 * If the database is breached, attackers cannot use the hashed keys.
 *
 * @see lib/db/schema.ts for the apiKeys table definition
 * =============================================================================
 */

import { createHash, randomBytes } from "crypto";
import { db } from "@/lib/db";
import { apiKeys } from "@/lib/db/schema";
import { eq, and, sql } from "drizzle-orm";

/**
 * Prefix for all new API keys. Uses `sk_live_` to mirror Stripe's convention.
 * Enables future `sk_test_` sandbox keys and allows automatic detection of
 * accidentally committed keys by secret scanners.
 */
const KEY_PREFIX = "sk_live_";


/**
 * Generates a new cryptographically secure API key.
 *
 * IMPORTANT: The returned `key` should be shown to the user ONLY ONCE.
 * After creation, only the hash and prefix are stored - the full key
 * cannot be recovered.
 *
 * @returns Object containing:
 *   - key: Full API key (show once, then discard)
 *   - keyPrefix: Identifier for display (sk_live_e162f......2f4p5)
 *   - keyHash: SHA-256 hash for database storage
 *
 * @example
 * ```ts
 * const { key, keyPrefix, keyHash } = generateApiKey();
 * // Save keyPrefix and keyHash to database
 * // Show `key` to user in UI (only time they'll see it)
 * ```
 */
export function generateApiKey(): {
  key: string;
  keyPrefix: string;
  keyHash: string;
} {
  // Generate 32 random bytes = 64 hex chars (256-bit entropy)
  const randomPart = randomBytes(32).toString("hex");
  const key = `${KEY_PREFIX}${randomPart}`;

  // Store first 13 chars and last 5 chars for identification
  const keyPrefix = `${key.substring(0, 13)}......${key.substring(key.length - 5)}`;

  // Hash the full key for storage
  const keyHash = hashApiKey(key);

  return { key, keyPrefix, keyHash };
}

/**
 * Hashes an API key using SHA-256 for secure database storage.
 *
 * WHY SHA-256: Unlike passwords, API keys are high-entropy random strings.
 * SHA-256 is sufficient (no need for bcrypt/argon2 key stretching).
 *
 * @param key - The full API key to hash
 * @returns 64-character hex string hash
 */
export function hashApiKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

/**
 * Validates an API key and returns the associated user info if valid.
 *
 * VALIDATION STEPS:
 * 1. Hash the provided key
 * 2. Query database for matching hash + active status
 * 3. Check expiration date if set
 * 4. Update last_used_at and usage_count (fire-and-forget)
 *
 * BACKWARD COMPATIBILITY: Uses hash-only lookup (no prefix matching) so
 * both legacy `sk_` keys and new `sk_live_` keys are validated correctly.
 *
 * @param key - The full API key from Authorization header
 * @returns User ID and scopes if valid, null if invalid/expired
 *
 * @example
 * ```ts
 * const apiKey = request.headers.get('x-api-key');
 * const result = await validateApiKey(apiKey);
 * if (!result) return new Response('Unauthorized', { status: 401 });
 * // Use result.userId and result.scopes
 * ```
 */
export async function validateApiKey(
  key: string,
): Promise<{ userId: string; scopes: string } | null> {
  const keyHash = hashApiKey(key);

  const [apiKey] = await db
    .select({
      id: apiKeys.id,
      userId: apiKeys.userId,
      scopes: apiKeys.scopes,
      expiresAt: apiKeys.expiresAt,
      usageCount: apiKeys.usageCount,
    })
    .from(apiKeys)
    .where(
      and(
        eq(apiKeys.keyHash, keyHash),
        eq(apiKeys.isActive, true),
      ),
    );

  if (!apiKey) return null;

  // Check expiration
  if (apiKey.expiresAt && new Date(apiKey.expiresAt) < new Date()) {
    return null;
  }

  // Update last used timestamp and usage count (true fire-and-forget — no await)
  void db
    .update(apiKeys)
    .set({
      lastUsedAt: new Date(),
      usageCount: sql`COALESCE(${apiKeys.usageCount}, 0) + 1`,
    })
    .where(eq(apiKeys.id, apiKey.id));

  return {
    userId: apiKey.userId,
    scopes: apiKey.scopes || "read",
  };
}
