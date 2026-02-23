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

import type { PricingTierId } from "./pricing";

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
    /** Enable one-time lifetime purchases */
    lifetimePurchases: true,
    /** Enable organization / multi-tenancy features (sidebar, pages, actions) */
    organizations: true,
    /** Enable seat-based billing for organizations */
    seatBilling: true,
    /** Enable internationalization (i18n) — language switcher and translations */
    i18n: true,
    /** Enable digital product one-time purchases (download delivery) */
    digitalProducts: true,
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
} as const;
