/**
 * =============================================================================
 * APPLICATION CONFIGURATION
 * =============================================================================
 *
 * Central configuration file for the entire application.
 * Contains pricing tiers, feature flags, and app metadata.
 *
 * USAGE:
 * ```ts
 * import { config, getPricingTier, PRICING_TIERS } from '@/lib/config';
 *
 * // Get a specific tier
 * const proTier = getPricingTier('pro');
 *
 * // Access app config
 * console.log(config.app.name);
 * ```
 * =============================================================================
 */

// =============================================================================
// ADMIN IMPERSONATION
// =============================================================================

/** Maximum duration of an Super Admin impersonation session (1 hour in seconds) */
export const IMPERSONATION_MAX_AGE_SECONDS = 3600;

// =============================================================================
// APPLICATION CONFIG
// =============================================================================

/**
 * Global application configuration object.
 * Contains metadata, feature flags, and settings.
 */
export const config = {
  /** Application metadata */
  app: {
    /** Full application name */
    name: "AgentNative SaaS Starter",
    /** Short name for UI elements */
    shortName: "AgentNative",
    /** Application description for SEO */
    description:
      "The high-leverage Next.js boilerplate for founders & agencies. Ship your first SaaS and hit $10K/month fast.",
    /** Marketing tagline */
    tagline: "Ship your SaaS in days, not months.",
    /** Current version */
    version: "2.0",
    /** Base URL (keep as env var for deployment flexibility) */
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    /** Support email */
    supportEmail: "hi@scalewithalap.com",

    /** Author/Creator information */
    author: {
      name: "Scale with Alap",
      url: "https://scalewithalap.com",
      email: "hi@scalewithalap.com",
    },

    /** Social and external links */
    social: {
      github: "https://github.com/scalewithalap",
      linkedin: "https://linkedin.com/in/scalewithalap",
      discord: "",
      youtube: "https://youtube.com/scalewithalap",
      instagram: "https://instagram.com/scalewithalap",
      threads: "https://threads.com/scalewithalap",
      x: "https://x.com/scalewithalap",
      tiktok: "https://tiktok.com/scalewithalap",
      facebook: "https://facebook.com/scalewithalap",
      whatsapp: "https://wa.me/scalewithalap",
      telegram: "https://t.me/scalewithalap",
      snapchat: "https://snapchat.com/scalewithalap",
      pinterest: "https://pinterest.com/scalewithalap",
    },

    /** SEO configuration */
    seo: {
      ogImage: "/og-image.png",
      twitterHandle: "@scalewithalap",
      keywords: [
        "SaaS boilerplate",
        "Next.js starter",
        "indie hacker",
        "solo founder",
        "startup template",
      ] as string[],
    },

    /** Legal/Copyright information */
    legal: {
      companyName: "Scale with Alap",
      copyrightYear: new Date().getFullYear(),
    },
  },

  /** Feature flags */
  features: {
    /** Enable blog */
    blog: true,
    /** Enable AI support chat */
    aiChat: true,
    /** Enable waitlist */
    waitlist: true,
    /** Enable one-time lifetime purchases */
    lifetimePurchases: true,
    /** Enable organization / multi-tenancy features (sidebar, pages, actions) */
    organizations: true,
    /** Enable seat-based billing for organizations */
    seatBilling: true,
    /** Enable internationalization (i18n) — language switcher and translations */
    i18n: true,
  },

  /**
   * Internationalization (i18n) configuration.
   *
   * ADDING A NEW LOCALE:
   * 1. Add the ISO 639-1 code to the `locales` array
   * 2. Add the display name to `localeNames`
   * 3. Create `locales/frontend/{locale}.ts` (copy from en.ts)
   * 4. Create `locales/emails/{locale}.ts` (copy from emails/en.ts)
   * 5. Run `npm run build` to verify
   *
   * @see /i18n/routing.ts for routing configuration
   * @see /.agent/workflows/add-locale.md for full workflow
   */
  i18n: {
    /** Supported locales (ISO 639-1 codes) */
    locales: ["en", "es", "fr"] as const,
    /** Default locale — used when no cookie or preference is set */
    defaultLocale: "en" as const,
    /** Display names for the language switcher UI */
    localeNames: {
      en: "English",
      es: "Español",
      fr: "Français",
    } as Record<string, string>,
  },

  /** Billing configuration - toggle independently */
  billing: {
    /**
     * Enable subscription-based billing (monthly/yearly plans).
     * Set to false to disable recurring subscriptions entirely.
     */
    subscriptions: true,
    /**
     * Enable usage-based billing (pay-per-use, credits, metered).
     * Set to false to use subscriptions only.
     * When enabled, usage overages can be charged on top of subscriptions.
     */
    usageBased: true,
    /**
     * Credits included per tier (only used if usageBased is true).
     * Users are charged overage fees when they exceed their tier's credits.
     */
    creditsPerTier: {
      free: 100,
      starter: 1000,
      pro: 10000,
    } as Record<PricingTierId, number>,
    /**
     * Overage rate in cents per credit (only used if usageBased is true).
     * Example: 1 = $0.01 per credit over the limit.
     */
    overageRateInCents: 1,
    /**
     * Active payment provider (stripe, polar, lemon-squeezy, dodo, creem).
     * Defaults to Stripe if not set.
     */
    paymentProvider: process.env.PAYMENT_PROVIDER as
      | "stripe"
      | "polar"
      | "lemon-squeezy"
      | "dodo"
      | "creem",
    /**
     * Seat-based billing configuration.
     * When features.seatBilling is true, organizations can purchase additional seats.
     * seatCount on the organization overrides maxMembers from the tier.
     */
    seatBilling: {
      /** Price per additional seat in cents/month */
      pricePerSeatInCents: 1000, // $10/seat/month
      /** Default seats included with each org */
      defaultSeats: 1,
      /** Maximum seats an org can purchase (-1 for unlimited) */
      maxSeats: 100,
    },
  },

  /**
   * Analytics configuration (Universal Adapter).
   * Set NEXT_PUBLIC_ANALYTICS_PROVIDER to switch providers.
   *
   * @see lib/analytics/index.ts for the factory
   * @see lib/analytics/providers/ for individual adapters
   */
  analytics: {
    /** Active analytics provider */
    provider: process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER as
      | "datafast"
      | "google"
      | "mixpanel"
      | "posthog"
      | "plausible"
      | "pirsch"
      | "umami"
      | "vercel"
      | "vemetric",
    /** DataFast config */
    datafast: {
      websiteId: process.env.NEXT_PUBLIC_DATAFAST_WEBSITE_ID,
    },
    /** Google Analytics (GA4) config */
    google: {
      measurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
    },
    /** Mixpanel config */
    mixpanel: {
      token: process.env.NEXT_PUBLIC_MIXPANEL_TOKEN,
    },
    /** PostHog config */
    posthog: {
      key: process.env.NEXT_PUBLIC_POSTHOG_KEY,
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
    },
    /** Plausible config */
    plausible: {
      domain: process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN,
    },
    /** Pirsch config */
    pirsch: {
      code: process.env.NEXT_PUBLIC_PIRSCH_CODE,
    },
    /** Umami config */
    umami: {
      websiteId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID,
      host: process.env.NEXT_PUBLIC_UMAMI_HOST || "https://cloud.umami.is",
    },
    /** Vercel Analytics config (auto-detected, no env vars) */
    vercel: {},
    /** Vemetric config */
    vemetric: {
      token: process.env.NEXT_PUBLIC_VEMETRIC_TOKEN,
    },
  },

  /** Storage / upload configuration */
  storage: {
    /** Buckets that the upload API permits */
    allowedBuckets: ["post-images", "avatars"] as const,
    /** Maximum file size in bytes (default 50 MB) */
    maxFileSizeBytes: 50 * 1024 * 1024,
    /** Maximum avatar file size in bytes (default 5 MB) */
    maxAvatarSizeBytes: 5 * 1024 * 1024,
    /** MIME types allowed for image uploads */
    allowedImageTypes: [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ] as const,
    /** All MIME types allowed for general uploads */
    allowedFileTypes: [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "application/pdf",
    ] as const,
  },

  /** Email configuration */
  email: {
    /** Default from address */
    from: process.env.EMAIL_FROM || "noreply@example.com",
    /** Reply-to address */
    replyTo: process.env.EMAIL_REPLY_TO || "support@example.com",
  },

  /** Trial configuration */
  trial: {
    /** Trial period in days (0 to disable) */
    durationDays: 7,
    /** Tier to grant during trial */
    trialTier: "pro" as PricingTierId,
  },

  /**
   * Development mode configuration.
   * Uses NODE_ENV which is automatically set by Next.js.
   * When 'development', bypasses rate limiting, caching, and other production protections.
   */
  dev: {
    /** Whether development mode is enabled */
    isDevMode: process.env.NODE_ENV === "development",
  },
} as const;

// =============================================================================
// PRICING TIERS
// =============================================================================

/**
 * Available pricing tier IDs.
 */
export type PricingTierId = "free" | "starter" | "pro";

/**
 * Billing interval options.
 */
export type BillingInterval = "month" | "year" | "one_time";

/**
 * Pricing tier definition.
 */
export interface PricingTierConfig {
  /** Internal tier ID */
  id: PricingTierId;

  /** Display name */
  name: string;

  /** Short description */
  description: string;

  /** Monthly price in cents (0 for free) */
  monthlyPriceInCents: number;

  /** Yearly price in cents (0 for free) */
  yearlyPriceInCents: number;

  /** One-time lifetime price in cents (optional) */
  lifetimePriceInCents?: number;

  /** Stripe Price IDs */
  stripe?: {
    monthlyPriceId?: string;
    yearlyPriceId?: string;
    lifetimePriceId?: string;
  };

  /** Polar Product IDs */
  polar?: {
    monthlyProductId?: string;
    yearlyProductId?: string;
    lifetimeProductId?: string;
  };

  /** LemonSqueezy Variant IDs */
  lemonSqueezy?: {
    monthlyVariantId?: string;
    yearlyVariantId?: string;
    lifetimeVariantId?: string;
  };

  /** Dodo Payments Product IDs */
  dodo?: {
    monthlyProductId?: string;
    yearlyProductId?: string;
    lifetimeProductId?: string;
  };

  /** Creem Product IDs */
  creem?: {
    monthlyProductId?: string;
    yearlyProductId?: string;
    lifetimeProductId?: string;
  };

  /** Features included in this tier */
  features: string[];

  /** Feature limits */
  limits: {
    /** Max projects (-1 for unlimited) */
    projects: number;
    /** Max team members (-1 for unlimited) */
    teamMembers: number;
    /** Max API requests per day (-1 for unlimited) */
    apiRequestsPerDay: number;
    /** Max storage in MB (-1 for unlimited) */
    storageMB: number;
  };

  /** Is this the most popular/recommended tier? */
  isPopular?: boolean;

  /** Is this tier available for purchase? */
  isAvailable: boolean;
}

/**
 * All pricing tiers.
 * Update the provider-specific IDs when you create products/prices.
 */
export const PRICING_TIERS: Record<PricingTierId, PricingTierConfig> = {
  free: {
    id: "free",
    name: "Free",
    description: "Perfect for getting started",
    monthlyPriceInCents: 0,
    yearlyPriceInCents: 0,
    features: [
      "Up to 3 projects",
      "Basic analytics",
      "Community support",
      "1GB storage",
    ],
    limits: {
      projects: 3,
      teamMembers: 1,
      apiRequestsPerDay: 100,
      storageMB: 1024,
    },
    isAvailable: true,
  },

  starter: {
    id: "starter",
    name: "Starter",
    description: "For indie hackers and solo founders.",
    monthlyPriceInCents: 2900, // $29/month
    yearlyPriceInCents: 29000, // $290/year (save ~17%)
    lifetimePriceInCents: 49900, // $499 lifetime
    stripe: {
      monthlyPriceId: process.env.STRIPE_STARTER_MONTHLY_PRICE_ID,
      yearlyPriceId: process.env.STRIPE_STARTER_YEARLY_PRICE_ID,
      lifetimePriceId: process.env.STRIPE_STARTER_LIFETIME_PRICE_ID,
    },
    polar: {
      monthlyProductId: process.env.POLAR_STARTER_MONTHLY_PRODUCT_ID,
      yearlyProductId: process.env.POLAR_STARTER_YEARLY_PRODUCT_ID,
      lifetimeProductId: process.env.POLAR_STARTER_LIFETIME_PRODUCT_ID,
    },
    lemonSqueezy: {
      monthlyVariantId: process.env.LEMONSQUEEZY_STARTER_MONTHLY_VARIANT_ID,
      yearlyVariantId: process.env.LEMONSQUEEZY_STARTER_YEARLY_VARIANT_ID,
      lifetimeVariantId: process.env.LEMONSQUEEZY_STARTER_LIFETIME_VARIANT_ID,
    },
    dodo: {
      monthlyProductId: process.env.DODO_STARTER_MONTHLY_PRODUCT_ID,
      yearlyProductId: process.env.DODO_STARTER_YEARLY_PRODUCT_ID,
      lifetimeProductId: process.env.DODO_STARTER_LIFETIME_PRODUCT_ID,
    },
    creem: {
      monthlyProductId: process.env.CREEM_STARTER_MONTHLY_PRODUCT_ID,
      yearlyProductId: process.env.CREEM_STARTER_YEARLY_PRODUCT_ID,
      lifetimeProductId: process.env.CREEM_STARTER_LIFETIME_PRODUCT_ID,
    },
    features: [
      "Up to 10 projects",
      "Advanced analytics",
      "Email support",
      "5GB storage",
      "Custom domains",
    ],
    limits: {
      projects: 10,
      teamMembers: 1,
      apiRequestsPerDay: 1000,
      storageMB: 5120,
    },
    isPopular: true,
    isAvailable: true,
  },

  pro: {
    id: "pro",
    name: "Pro",
    description: "For small agencies and teams",
    monthlyPriceInCents: 4900, // $49/month
    yearlyPriceInCents: 49000, // $490/year (save ~17%)
    lifetimePriceInCents: 99900, // $999 lifetime
    stripe: {
      monthlyPriceId: process.env.STRIPE_PRO_MONTHLY_PRICE_ID,
      yearlyPriceId: process.env.STRIPE_PRO_YEARLY_PRICE_ID,
      lifetimePriceId: process.env.STRIPE_PRO_LIFETIME_PRICE_ID,
    },
    polar: {
      monthlyProductId: process.env.POLAR_PRO_MONTHLY_PRODUCT_ID,
      yearlyProductId: process.env.POLAR_PRO_YEARLY_PRODUCT_ID,
      lifetimeProductId: process.env.POLAR_PRO_LIFETIME_PRODUCT_ID,
    },
    lemonSqueezy: {
      monthlyVariantId: process.env.LEMONSQUEEZY_PRO_MONTHLY_VARIANT_ID,
      yearlyVariantId: process.env.LEMONSQUEEZY_PRO_YEARLY_VARIANT_ID,
      lifetimeVariantId: process.env.LEMONSQUEEZY_PRO_LIFETIME_VARIANT_ID,
    },
    dodo: {
      monthlyProductId: process.env.DODO_PRO_MONTHLY_PRODUCT_ID,
      yearlyProductId: process.env.DODO_PRO_YEARLY_PRODUCT_ID,
      lifetimeProductId: process.env.DODO_PRO_LIFETIME_PRODUCT_ID,
    },
    creem: {
      monthlyProductId: process.env.CREEM_PRO_MONTHLY_PRODUCT_ID,
      yearlyProductId: process.env.CREEM_PRO_YEARLY_PRODUCT_ID,
      lifetimeProductId: process.env.CREEM_PRO_LIFETIME_PRODUCT_ID,
    },
    features: [
      "Unlimited projects",
      "Advanced analytics",
      "Priority email support",
      "25GB storage",
      "Custom domains",
      "API access",
      "Team collaboration (up to 5)",
    ],
    limits: {
      projects: -1,
      teamMembers: 5,
      apiRequestsPerDay: 10000,
      storageMB: 25600,
    },
    isAvailable: true,
  },
};

/**
 * Get a pricing tier by ID.
 */
export function getPricingTier(id: PricingTierId): PricingTierConfig {
  return PRICING_TIERS[id];
}

/**
 * Get all available pricing tiers.
 */
export function getAvailableTiers(): PricingTierConfig[] {
  return Object.values(PRICING_TIERS).filter((tier) => tier.isAvailable);
}

/**
 * Get the price ID for a tier based on the current payment provider.
 */
export function getPriceId(
  tierId: PricingTierId,
  interval: BillingInterval,
  provider: "stripe" | "polar" | "lemon-squeezy" | "dodo" | "creem",
): string | undefined {
  const tier = PRICING_TIERS[tierId];
  if (!tier) return undefined;

  switch (provider) {
    case "stripe":
      if (interval === "month") return tier.stripe?.monthlyPriceId;
      if (interval === "year") return tier.stripe?.yearlyPriceId;
      if (interval === "one_time") return tier.stripe?.lifetimePriceId;
      break;
    case "polar":
      if (interval === "month") return tier.polar?.monthlyProductId;
      if (interval === "year") return tier.polar?.yearlyProductId;
      if (interval === "one_time") return tier.polar?.lifetimeProductId;
      break;
    case "lemon-squeezy":
      if (interval === "month") return tier.lemonSqueezy?.monthlyVariantId;
      if (interval === "year") return tier.lemonSqueezy?.yearlyVariantId;
      if (interval === "one_time") return tier.lemonSqueezy?.lifetimeVariantId;
      break;
    case "dodo":
      if (interval === "month") return tier.dodo?.monthlyProductId;
      if (interval === "year") return tier.dodo?.yearlyProductId;
      if (interval === "one_time") return tier.dodo?.lifetimeProductId;
      break;
    case "creem":
      if (interval === "month") return tier.creem?.monthlyProductId;
      if (interval === "year") return tier.creem?.yearlyProductId;
      if (interval === "one_time") return tier.creem?.lifetimeProductId;
      break;
  }
  return undefined;
}

// =============================================================================
// DEVELOPMENT MODE HELPERS
// =============================================================================

/**
 * Check if the application is running in development mode.
 * Development mode disables rate limiting, caching, and other production protections.
 *
 * @returns True if NODE_ENV=development
 *
 * @example
 * ```ts
 * if (isDevMode()) {
 *   console.log('Development mode - skipping rate limit');
 *   return;
 * }
 * ```
 */
export function isDevMode(): boolean {
  return process.env.NODE_ENV === "development";
}

/**
 * Check if rate limiting should be enforced.
 * Disabled in dev mode OR when Upstash credentials are missing.
 */
export function shouldEnforceRateLimit(): boolean {
  if (isDevMode()) return false;
  return !!(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );
}

/**
 * Check if caching should be enabled.
 * Disabled in dev mode.
 */
export function shouldEnableCache(): boolean {
  return !isDevMode();
}

// =============================================================================
// SPAM PREVENTION CHECKLIST
// =============================================================================

/**
 * Email deliverability checklist for production.
 *
 * Before going live, ensure:
 *
 * 1. SPF Record - Add to your DNS:
 *    `v=spf1 include:_spf.postmarkapp.com ~all`
 *
 * 2. DKIM - Configure in your email provider dashboard
 *
 * 3. DMARC Record - Add to your DNS:
 *    `v=DMARC1; p=none; rua=mailto:dmarc@yourdomain.com`
 *
 * 4. Dedicated IP (optional) - For high volume, request from provider
 *
 * 5. Warm-up - Start with low volume and gradually increase
 *
 * 6. Unsubscribe Link - Required for marketing emails
 *
 * 7. Test with Mail-Tester.com before sending campaigns
 */
export const EMAIL_DELIVERABILITY_CHECKLIST = [
  "Configure SPF record in DNS",
  "Configure DKIM in email provider",
  "Add DMARC record in DNS",
  "Verify sending domain in email provider",
  "Test with mail-tester.com",
  "Include unsubscribe link in marketing emails",
  "Start with warm-up period for new domains",
];
