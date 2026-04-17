/**
 * =============================================================================
 * DOWNLOAD TOKEN & URL SYSTEM
 * =============================================================================
 *
 * Secure download delivery for digital product purchases.
 * Generates time-limited download tokens and signed URLs for file delivery.
 *
 * FLOW:
 * 1. Purchase completes → webhook calls `generateDownloadToken(purchaseId, product)`
 * 2. Success page / email uses `getDownloadUrl(token)` to render download button
 * 3. Download API route calls `validateAndResolveDownloadToken(token)` → signed URL → redirect
 *
 * SECURITY:
 * - Tokens are cryptographically random UUIDs
 * - Each token is stored in the `purchases` table (tied to a specific purchase)
 * - Tokens expire after the configured duration (default 72 hours)
 * - Supabase Storage signed URLs have their own TTL (1 hour per request)
 * - External URLs are returned as-is (security is the external provider's responsibility)
 *
 * @see lib/config/products.ts for product catalog
 * @see app/api/downloads/[token]/route.ts for the download endpoint
 * =============================================================================
 */

import { db } from "@/lib/db";
import { purchases } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { getDigitalProduct, DEFAULT_DOWNLOAD_EXPIRY_HOURS } from "@/lib/config";
import type { DigitalProduct } from "@/lib/config/products";
import { log } from "@/lib/system/logger";
import { captureError } from "@/lib/system/sentry";

// =============================================================================
// TYPES
// =============================================================================

/** Result of validating and resolving a download token */
export interface DownloadResolution {
  /** Whether the token is valid and the download URL was resolved */
  success: boolean;
  /** Signed download URL (redirect target) */
  downloadUrl?: string;
  /** The file name for the Content-Disposition header */
  fileName?: string;
  /** Error message if validation failed */
  error?: string;
  /** HTTP status code to return on error */
  statusCode?: number;
}

// =============================================================================
// TOKEN GENERATION
// =============================================================================

/**
 * Generates a download token for a completed digital product purchase.
 * Stores the token and expiry in the `purchases` table.
 *
 * Called by webhook handlers after a successful digital product payment.
 *
 * @param purchaseId - The purchase record ID from savePurchase()
 * @param product - The digital product config
 * @returns The generated download token
 */
export async function generateDownloadToken(
  purchaseId: string,
  product: DigitalProduct,
): Promise<string> {
  const token = crypto.randomUUID();
  const expiryHours =
    product.downloadExpiryHours ?? DEFAULT_DOWNLOAD_EXPIRY_HOURS;
  const expiresAt = new Date(Date.now() + expiryHours * 60 * 60 * 1000);

  await db
    .update(purchases)
    .set({
      productId: product.id,
      downloadToken: token,
      downloadExpiresAt: expiresAt,
    })
    .where(eq(purchases.id, purchaseId));

  log.debug(
    `[downloads] Generated download token for purchase ${purchaseId} ` +
      `(product: ${product.id}, expires: ${expiresAt.toISOString()})`,
  );

  return token;
}

// =============================================================================
// TOKEN VALIDATION & URL RESOLUTION
// =============================================================================

/**
 * Validates a download token and resolves it to a signed download URL.
 *
 * SECURITY CHECKS:
 * 1. Token exists in the database
 * 2. Token has not expired
 * 3. Purchase status is "completed"
 * 4. Product is still configured and active
 *
 * @param token - The download token from the URL
 * @returns Download resolution with signed URL or error
 */
export async function validateAndResolveDownloadToken(
  token: string,
): Promise<DownloadResolution> {
  // 1. Look up the purchase by download token
  const purchase = await db.query.purchases.findFirst({
    where: eq(purchases.downloadToken, token),
    columns: {
      id: true,
      productId: true,
      status: true,
      downloadExpiresAt: true,
    },
  });

  if (!purchase) {
    return {
      success: false,
      error: "Invalid download token",
      statusCode: 404,
    };
  }

  // 2. Check expiry
  if (
    purchase.downloadExpiresAt &&
    new Date() > new Date(purchase.downloadExpiresAt)
  ) {
    return {
      success: false,
      error: "Download link has expired. Please request a new one.",
      statusCode: 410,
    };
  }

  // 3. Check purchase status
  if (purchase.status !== "completed") {
    return {
      success: false,
      error: "Purchase is no longer valid",
      statusCode: 403,
    };
  }

  // 4. Resolve the product config
  if (!purchase.productId) {
    return {
      success: false,
      error: "No product associated with this purchase",
      statusCode: 404,
    };
  }

  const product = getDigitalProduct(purchase.productId);
  if (!product) {
    return {
      success: false,
      error: "Product configuration not found",
      statusCode: 404,
    };
  }

  // 5. Generate signed download URL
  const downloadUrl = await getSignedDownloadUrl(product);
  if (!downloadUrl) {
    return {
      success: false,
      error: "Failed to generate download URL",
      statusCode: 500,
    };
  }

  return {
    success: true,
    downloadUrl,
    fileName: product.downloadFileName,
  };
}

// =============================================================================
// SIGNED URL GENERATION
// =============================================================================

/**
 * Generates a signed download URL for a digital product.
 *
 * - Supabase Storage: creates a 1-hour signed URL via the service role client
 * - External: returns the configured URL as-is
 *
 * @param product - The digital product config
 * @returns Signed download URL or null on failure
 */
async function getSignedDownloadUrl(
  product: DigitalProduct,
): Promise<string | null> {
  if (product.downloadStorageType === "external") {
    // External URL — return as-is
    return product.downloadStoragePath;
  }

  // Supabase Storage — generate a signed URL (1 hour TTL)
  try {
    const supabase = await createServiceRoleClient();
    // Path format: "bucket-name/path/to/file.zip"
    const [bucket, ...pathParts] = product.downloadStoragePath.split("/");
    const filePath = pathParts.join("/");

    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(filePath, 3600); // 1 hour in seconds

    if (error || !data?.signedUrl) {
      log.error(
        `[downloads] Failed to create signed URL for ${product.id}:`,
        error,
      );
      captureError(error, "download_signed_url_error");
      return null;
    }

    return data.signedUrl;
  } catch (error) {
    log.error(
      `[downloads] Error generating signed URL for ${product.id}:`,
      error,
    );
    captureError(error, "download_signed_url_unexpected");
    return null;
  }
}

// =============================================================================
// TOKEN REGENERATION
// =============================================================================

/**
 * Regenerates a download token for an existing purchase.
 * Used when the original token has expired and the buyer requests a new link.
 *
 * SECURITY: Requires the authenticated user's ID to match the purchase owner.
 *
 * @param purchaseId - The purchase record ID
 * @param userId - The authenticated user's ID (ownership check)
 * @returns New download token or null if unauthorized / not found
 */
export async function regenerateDownloadToken(
  purchaseId: string,
  userId: string,
): Promise<string | null> {
  // Verify ownership
  const purchase = await db.query.purchases.findFirst({
    where: eq(purchases.id, purchaseId),
    columns: {
      id: true,
      userId: true,
      productId: true,
      status: true,
    },
  });

  if (!purchase || purchase.userId !== userId) {
    return null;
  }

  if (purchase.status !== "completed") {
    return null;
  }

  if (!purchase.productId) {
    return null;
  }

  const product = getDigitalProduct(purchase.productId);
  if (!product) {
    return null;
  }

  return generateDownloadToken(purchaseId, product);
}
