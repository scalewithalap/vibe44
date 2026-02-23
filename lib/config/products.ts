/**
 * =============================================================================
 * DIGITAL PRODUCTS CONFIGURATION
 * =============================================================================
 *
 * Config-driven catalog for one-time digital product purchases.
 * Follows the same pattern as pricing.ts — add your products here,
 * set the provider-specific price IDs, and the checkout/delivery
 * system will handle the rest.
 *
 * USAGE:
 * ```ts
 * import { DIGITAL_PRODUCTS, getDigitalProduct } from '@/lib/config';
 * const product = getDigitalProduct('blueprint-saas');
 * ```
 *
 * @see lib/downloads/index.ts for download token/URL generation
 * @see app/api/billing/product-checkout/route.ts for checkout flow
 * =============================================================================
 */

import type { PaymentProviderType } from "@/lib/payments/types";

// =============================================================================
// TYPES
// =============================================================================

/**
 * Digital product definition.
 *
 * Each product has provider-specific price IDs (same pattern as PRICING_TIERS)
 * and delivery configuration for secure file downloads.
 */
export interface DigitalProduct {
  /** Unique product identifier (URL-safe, e.g., "blueprint-saas") */
  id: string;

  /** Human-readable product name */
  name: string;

  /** Short product description */
  description: string;

  /** Price in cents (e.g., 19900 = $199.00) */
  priceInCents: number;

  /** ISO 4217 currency code */
  currency: string;

  // ---------------------------------------------------------------------------
  // PROVIDER-SPECIFIC PRICE/PRODUCT IDS
  // ---------------------------------------------------------------------------

  /** Stripe one-time Price ID */
  stripe?: { priceId?: string };

  /** Polar one-time Product ID */
  polar?: { productId?: string };

  /** Lemon Squeezy one-time Variant ID */
  lemonSqueezy?: { variantId?: string };

  /** Dodo Payments one-time Product ID */
  dodo?: { productId?: string };

  /** Creem one-time Product ID */
  creem?: { productId?: string };

  // ---------------------------------------------------------------------------
  // DELIVERY CONFIGURATION
  // ---------------------------------------------------------------------------

  /** Display file name shown to the buyer (e.g., "ai-saas-blueprint-v2.zip") */
  downloadFileName: string;

  /**
   * Storage path for the downloadable file.
   * - For Supabase Storage: bucket path (e.g., "digital-products/blueprint-v2.zip")
   * - For external: full URL (e.g., "https://cdn.example.com/files/blueprint.zip")
   */
  downloadStoragePath: string;

  /**
   * Where the file is hosted.
   * - "supabase": generates signed URLs with expiry from Supabase Storage
   * - "external": uses the downloadStoragePath as-is (assumed pre-secured)
   */
  downloadStorageType: "supabase" | "external";

  /**
   * Download link expiry in hours.
   * Each download request generates a new signed URL valid for this duration.
   * @default 72 (3 days — Gumroad/LemonSqueezy standard)
   */
  downloadExpiryHours?: number;

  // ---------------------------------------------------------------------------
  // METADATA
  // ---------------------------------------------------------------------------

  /** Whether this product is currently for sale */
  isActive: boolean;

  /** Custom thank-you message shown on the success page (optional) */
  thankYouMessage?: string;

  /** What the buyer gets — shown on the purchase page */
  highlights?: string[];
}

// =============================================================================
// PRODUCT CATALOG
// =============================================================================

/**
 * All digital products available for purchase.
 *
 * HOW TO ADD A NEW PRODUCT:
 * 1. Add a product entry below with a unique URL-safe ID
 * 2. Create the product/price in your active payment provider's dashboard
 * 3. Set the provider-specific env var:
 *      STRIPE_PRODUCT_{PRODUCT_KEY}_PRICE_ID=price_xxx
 *      POLAR_PRODUCT_{PRODUCT_KEY}_ID=prod_xxx
 *      LEMONSQUEEZY_PRODUCT_{PRODUCT_KEY}_VARIANT_ID=12345
 *      DODO_PRODUCT_{PRODUCT_KEY}_ID=prod_xxx
 *      CREEM_PRODUCT_{PRODUCT_KEY}_ID=prod_xxx
 * 4. Upload the file to Supabase Storage OR set an external CDN URL
 * 5. Set isActive: true when ready to sell
 *
 * TIP: You only need to set the price ID for your ACTIVE payment provider.
 *      Other providers can be left as undefined.
 *
 * @example Two products — one uses Supabase Storage, one uses an external CDN:
 *
 * "my-ebook":     downloadStorageType: "supabase"  → signed URL from Storage
 * "my-template":  downloadStorageType: "external"  → CDN link returned as-is
 */
export const DIGITAL_PRODUCTS: Record<string, DigitalProduct> = {
  // ---------------------------------------------------------------------------
  // PRODUCT 1 — Supabase Storage download (generates signed URLs)
  // ---------------------------------------------------------------------------
  "example-product": {
    id: "example-product",
    name: "Example Digital Product",
    description:
      "Replace this with your actual digital product. This is a placeholder to show the catalog structure.",
    priceInCents: 19900, // $199.00
    currency: "usd",

    // Provider-specific price IDs — only your active provider is required
    stripe: {
      priceId: process.env.STRIPE_PRODUCT_EXAMPLE_PRICE_ID,
    },
    polar: {
      productId: process.env.POLAR_PRODUCT_EXAMPLE_ID,
    },
    lemonSqueezy: {
      variantId: process.env.LEMONSQUEEZY_PRODUCT_EXAMPLE_VARIANT_ID,
    },
    dodo: {
      productId: process.env.DODO_PRODUCT_EXAMPLE_ID,
    },
    creem: {
      productId: process.env.CREEM_PRODUCT_EXAMPLE_ID,
    },

    // Delivery — Supabase Storage (generates time-limited signed URLs)
    downloadFileName: "example-product-v1.zip",
    downloadStoragePath: "digital-products/example-product-v1.zip",
    downloadStorageType: "supabase",
    downloadExpiryHours: 72,

    // Metadata
    isActive: false, // Set to true when you're ready to sell
    thankYouMessage:
      "Thank you for your purchase! Your download is ready below.",
    highlights: [
      "Instant digital delivery",
      "Lifetime access to updates",
      "Priority email support",
    ],
  },

  // ---------------------------------------------------------------------------
  // PRODUCT 2 — External URL download (CDN / Gumroad / Google Drive etc.)
  // Uncomment and configure when you have a second product.
  // ---------------------------------------------------------------------------
  // "premium-template-kit": {
  //   id: "premium-template-kit",
  //   name: "Premium Template Kit",
  //   description: "50+ production-ready templates for your next project.",
  //   priceInCents: 4900, // $49.00
  //   currency: "usd",
  //
  //   stripe: {
  //     priceId: process.env.STRIPE_PRODUCT_TEMPLATE_KIT_PRICE_ID,
  //   },
  //   polar: {
  //     productId: process.env.POLAR_PRODUCT_TEMPLATE_KIT_ID,
  //   },
  //   lemonSqueezy: {
  //     variantId: process.env.LEMONSQUEEZY_PRODUCT_TEMPLATE_KIT_VARIANT_ID,
  //   },
  //   dodo: {
  //     productId: process.env.DODO_PRODUCT_TEMPLATE_KIT_ID,
  //   },
  //   creem: {
  //     productId: process.env.CREEM_PRODUCT_TEMPLATE_KIT_ID,
  //   },
  //
  //   // Delivery — External URL (returned as-is, no signed URL generation)
  //   downloadFileName: "premium-template-kit-v3.zip",
  //   downloadStoragePath: "https://cdn.example.com/files/premium-template-kit-v3.zip",
  //   downloadStorageType: "external",
  //   downloadExpiryHours: 72,
  //
  //   // Metadata
  //   isActive: false,
  //   thankYouMessage: "Thank you! Your template kit is ready to download.",
  //   highlights: [
  //     "50+ production-ready templates",
  //     "Figma source files included",
  //     "Free updates for life",
  //   ],
  // },
};

// =============================================================================
// DEFAULT DOWNLOAD EXPIRY
// =============================================================================

/** Default download link expiry in hours if not set per-product */
export const DEFAULT_DOWNLOAD_EXPIRY_HOURS = 72;

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get a digital product by ID.
 *
 * @param id - Product ID (e.g., "blueprint-saas")
 * @returns The product config or undefined if not found
 */
export function getDigitalProduct(id: string): DigitalProduct | undefined {
  return DIGITAL_PRODUCTS[id];
}

/**
 * Get all active digital products.
 *
 * @returns Array of active products
 */
export function getActiveProducts(): DigitalProduct[] {
  return Object.values(DIGITAL_PRODUCTS).filter((p) => p.isActive);
}

/**
 * Get the provider-specific price/product ID for a digital product.
 *
 * @param product - The digital product config
 * @param provider - The active payment provider type
 * @returns Provider-specific price ID or undefined
 */
export function getProductPriceId(
  product: DigitalProduct,
  provider: PaymentProviderType,
): string | undefined {
  switch (provider) {
    case "stripe":
      return product.stripe?.priceId;
    case "polar":
      return product.polar?.productId;
    case "lemon-squeezy":
      return product.lemonSqueezy?.variantId;
    case "dodo":
      return product.dodo?.productId;
    case "creem":
      return product.creem?.productId;
    default:
      return undefined;
  }
}
