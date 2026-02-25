/**
 * =============================================================================
 * APPLICATION CONFIGURATION
 * =============================================================================
 *
 * Central configuration object — app metadata, feature flags, billing,
 * analytics, storage, email, trial, and i18n settings.
 *
 * =============================================================================
 */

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
    version: "1.0.0",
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
    /** Enable organization / multi-tenancy features (sidebar, pages, actions) */
    organizations: true,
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
      en: "EN",
      es: "ES",
      fr: "FR",
    } as Record<string, string>,
  },

  /**
   * Billing configuration.
   *
   * Credits and seats are INDEPENDENT systems. Each has its own `enabled`
   * toggle. Disabling one has zero effect on the other.
   *
   * BUYER GUIDE:
   * - Credits only: `credits.enabled: true, seats.enabled: false`
   * - Seats only:   `credits.enabled: false, seats.enabled: true`
   * - Both:         `credits.enabled: true, seats.enabled: true`
   * - Neither:      Pure subscription billing (flat-rate plans)
   */
  billing: {
    /**
     * Enable subscription-based billing (monthly/yearly/lifetime plans).
     * Set to false to disable recurring subscriptions entirely.
     */
    subscriptions: true,

    /**
     * Credit/usage-based billing system.
     *
     * When enabled, each tier gets a credit allowance (defined in PRICING_TIERS).
     * Users consume credits per action (API calls, generations, etc.).
     * Overage fees apply when the allowance is exceeded.
     *
     * EXTENDING: Override `deductCredits()` in `lib/billing/usage.ts` to
     * customize deduction logic per action type.
     */
    credits: {
      /** Master toggle — set to false to disable the entire credit system. */
      enabled: true,
      /**
       * Overage rate in cents per credit over the tier limit.
       * Example: 1 = $0.01 per credit over the limit.
       */
      overageRateInCents: 1,
    },

    /**
     * Seat-based billing system.
     *
     * When enabled, organizations can purchase additional seats.
     * The `seatCount` on the organization overrides `maxMembers` from the tier.
     * Seat quantity is passed to the payment provider during checkout.
     *
     * EXTENDING: Customize seat pricing per tier by adding `seatPriceInCents`
     * to each tier in PRICING_TIERS (pricing.ts).
     */
    seats: {
      /** Master toggle — set to false to disable seat-based billing. */
      enabled: true,
      /** Price per additional seat in cents/month. */
      pricePerSeatInCents: 1000,
      /** Default seats included with each org. */
      defaultSeats: 1,
      /** Maximum seats an org can purchase (-1 for unlimited). */
      maxSeats: 100,
    },

    /** Enable one-time lifetime purchases (lifetime deals on pricing page). */
    lifetimePurchases: true,

    /** Enable digital product one-time purchases (download delivery). */
    digitalProducts: true,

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
    from: process.env.EMAIL_FROM,
    /** Reply-to address */
    replyTo: process.env.EMAIL_REPLY_TO,
  },

  /** Trial configuration */
  trial: {
    /** Trial period in days (0 to disable) */
    durationDays: 7,
    /** Tier to grant during trial */
    trialTier: "pro",
  },
} as const;

// =============================================================================
// BILLING SYSTEM HELPERS
// =============================================================================

/**
 * Check if the credit/usage-based billing system is enabled.
 *
 * When this returns false, all credit-related logic (deduction, usage stats,
 * reset handlers, usage UI) is bypassed. The `creditsUsed` DB column remains
 * inert — no migration needed.
 */
export function isCreditsEnabled(): boolean {
  return config.billing.credits.enabled;
}

/**
 * Check if seat-based billing is enabled.
 *
 * When this returns false, seat management UI is hidden and
 * `updateSeatCount` calls are skipped. The seat-related payment
 * provider methods remain available but are not invoked.
 */
export function isSeatsEnabled(): boolean {
  return config.billing.seats.enabled;
}
