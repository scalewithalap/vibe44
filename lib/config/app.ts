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
    name: "Vibe44 Next.js Boilerplate",
    /** Short name for UI elements */
    shortName: process.env.NEXT_PUBLIC_APP_NAME || "Vibe44",
    /** Application description for SEO */
    description:
      "The ultimate Next.js starter kit to launch your AI SaaS or Startup or any other web app, and hit your first revenue milestone really faster. Just build, ship & monetize.",
    /** Marketing tagline */
    tagline: "Ship your AI SaaS in days, not months.",
    /** Current version */
    version: "1.0.0",
    /** Base URL (keep as env var for deployment flexibility) */
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    /** Support email */
    supportEmail: process.env.PUBLIC_SUPPORT_EMAIL || "demo@vibe44.com",

    /** Author/Creator information */
    author: {
      name: "Scale with Alap",
      url: "https://scalewithalap.com",
      email: "alap@vibe44.com",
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
      ogImage: "/opengraph.webp",
      twitterHandle: "@scalewithalap",
      keywords: [
        "Next.js 16 boilerplate",
        "React 19 SaaS starter",
        "AI SaaS boilerplate",
        "Supabase Auth starter",
        "Drizzle ORM template",
        "Universal Payment Adapter",
        "Stripe Lemon Squeezy Polar Dodo",
        "AI agents native starter kit",
        "Glassmorphism 2.0 UI",
        "full stack SaaS template",
        "indie hacker boilerplate",
        "solo founder startup template",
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
    /** Enable new-user onboarding flow (profile, role, goals, usage steps) */
    onboarding: true,
    /** Enable blog */
    blog: true,
    /** Enable AI support chat */
    aiChat: true,
    /** Enable voice-related features (ElevenLabs/Murf AI) */
    voice: true,
    /** Enable waitlist */
    waitlist: false,
    /** Enable internationalization (i18n) — language switcher and translations */
    i18n: true,
    /**
     * Enable project management (dashboard, CRUD, API routes).
     * Independent of organizations — can be toggled without affecting orgs.
     *
     * FUTURE SCOPE: An optional `org_id` FK on the projects table can be
     * added as an additive layer to enable "team projects" when both
     * features are enabled. This does not exist today by design —
     * projects are purely user-scoped via `user_id`.
     */
    projects: true,
    /**
     * Enable organization/multi-tenancy features (sidebar, pages, actions).
     * Independent of projects — can be toggled without affecting projects.
     */
    organizations: true,
    /** Enable affiliate/referral program (dashboard + admin panel) */
    affiliates: true,
    /** Enable support ticket system (dashboard + admin panel) */
    supportTickets: true,
    /** Enable documentation site (/docs) */
    docs: true,
    /** Enable API reference page (/api-references) */
    apiReference: true,
  },

  /** Affiliate/referral program configuration. */
  affiliate: {
    /** Minimum pending commission balance required before a payout request. */
    minimumPayoutThresholdInCents: 10000, // 10000 = $100.00
    /** Supported affiliate payout account providers. */
    payoutMethods: ["wise", "paypal", "payoneer"] as const,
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
   * @see /.agents/workflows/add-locale.md for full workflow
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
   * GUIDE:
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
     * DEPENDENCY: Requires `features.organizations` to be `true`.
     * When organizations is disabled, `isSeatsEnabled()` returns `false`
     * regardless of this toggle, because seats are per-organization.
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
   * Trial configuration.
   *
   * Trials are PER-PLAN: when a user clicks "Start Trial" on Starter,
   * they get Starter access; on Pro, they get Pro access. The checkout
   * route passes `trialDays` to the payment provider, and the webhook
   * sets the user's tier based on the subscribed plan — no global
   * "trialTier" is needed.
   */
  trial: {
    /** Trial period in days (0 to disable) */
    durationDays: 0,
  },

  /**
   * Analytics configuration (Universal Adapter).
   * Set NEXT_EXTERNAL_ANALYTICS_PROVIDER to switch providers.
   *
   * @see lib/analytics/index.ts for the factory
   * @see lib/analytics/providers/ for individual adapters
   */
  analytics: {
    /** Master toggle — set to false to disable all analytics tracking. */
    enabled: true,
    /** Active analytics provider */
    provider: process.env.NEXT_EXTERNAL_ANALYTICS_PROVIDER as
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
      domain: process.env.NEXT_PUBLIC_DATAFAST_DOMAIN,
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
    /** Master toggle — set to false to disable all file uploads (presigned URLs). */
    enabled: true,
    /** Buckets that the upload API permits */
    allowedBuckets: ["post-images", "avatars", "support-attachments"] as const,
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
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "application/vnd.ms-powerpoint",
      "text/plain",
      "application/zip",
    ] as const,
  },

  /** Email configuration */
  email: {
    /** Master toggle — set to false to disable all outbound emails. */
    enabled: true,
    /** Default from address */
    from: process.env.EMAIL_FROM,
    /** Reply-to address */
    replyTo: process.env.EMAIL_REPLY_TO,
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
 * DEPENDENCY: Seat billing REQUIRES organizations to be enabled.
 * Seats are per-organization — without orgs, there is no entity
 * to attach seats to. This function auto-returns `false` when
 * `features.organizations` is disabled, regardless of `seats.enabled`.
 *
 * When this returns false, seat management UI is hidden and
 * `updateSeatCount` calls are skipped. The seat-related payment
 * provider methods remain available but are not invoked.
 */
export function isSeatsEnabled(): boolean {
  return config.billing.seats.enabled && config.features.organizations;
}

/**
 * Check if subscription-based billing (monthly/yearly recurring plans) is enabled.
 *
 * When this returns false, the checkout route rejects subscription-mode requests,
 * and the pricing UI hides recurring plan intervals. One-time / lifetime purchases
 * remain independently controlled by their own toggles.
 */
export function isSubscriptionsEnabled(): boolean {
  return config.billing.subscriptions;
}

/**
 * Check if one-time lifetime purchases are enabled.
 *
 * When this returns false, the pricing toggle hides the "Lifetime" tab,
 * and the checkout route rejects `one_time` interval requests for tier plans.
 * Digital product one-time purchases are independently controlled by
 * `isDigitalProductsEnabled()`.
 */
export function isLifetimePurchasesEnabled(): boolean {
  return config.billing.lifetimePurchases;
}

/**
 * Check if digital product one-time purchases are enabled.
 *
 * When this returns false, the product-checkout, product-purchase-status,
 * and download token routes return 403. The digital products section is
 * hidden from the pricing page.
 */
export function isDigitalProductsEnabled(): boolean {
  return config.billing.digitalProducts;
}

/**
 * Check if the trial system is enabled.
 *
 * Returns true when `config.trial.durationDays` is greater than 0.
 * When enabled, the checkout route passes `trialDays` to the payment
 * provider so new subscribers start on a trial period.
 */
export function isTrialEnabled(): boolean {
  return config.trial.durationDays > 0;
}

// =============================================================================
// FEATURE FLAG HELPERS
// =============================================================================

/**
 * Check if the onboarding flow is enabled.
 *
 * When this returns false, new users skip the multi-step onboarding
 * entirely and are taken straight to the dashboard. The `profiles`
 * row is still created (onboarding_completed set to true by default),
 * but no onboarding steps are shown. Existing onboarding server
 * actions and API routes return early with a "feature disabled" state.
 */
export function isOnboardingEnabled(): boolean {
  return config.features.onboarding;
}

/**
 * Check if the project management system is enabled.
 *
 * When this returns false, all project CRUD actions return early with
 * a "feature disabled" error, project routes redirect to the dashboard,
 * and the Projects sidebar link is hidden. The `projects` DB table
 * remains inert — no migration needed.
 */
export function isProjectsEnabled(): boolean {
  return config.features.projects;
}

/**
 * Check if the organization/multi-tenancy system is enabled.
 *
 * When this returns false, all org actions return early, org routes
 * redirect to the dashboard, and the Organization sidebar link is hidden.
 * The `organizations`, `org_members`, and `org_invitations` tables remain
 * inert. The `profiles.active_org_id` column stays null — no migration needed.
 */
export function isOrganizationsEnabled(): boolean {
  return config.features.organizations;
}

/**
 * Check if the blog system is enabled.
 *
 * When this returns false, blog admin API routes (posts, categories)
 * return 404, blog pages redirect to the home page, and blog posts
 * are excluded from the sitemap. The `posts` and `blog_categories`
 * DB tables remain inert — no migration needed.
 */
export function isBlogEnabled(): boolean {
  return config.features.blog;
}

/**
 * Check if AI support chat is enabled.
 *
 * When this returns false, the floating chat widget is not rendered
 * and chat-related API routes return 404. The `support_conversations`
 * and `support_messages` DB tables remain inert — no migration needed.
 */
export function isAiChatEnabled(): boolean {
  return config.features.aiChat;
}

/**
 * Check if the waitlist system is enabled.
 *
 * When this returns false, the waitlist API route and server actions
 * return a "feature disabled" error, and the waitlist signup form is
 * hidden from the marketing page. The `waitlist_subscribers` DB table
 * remains inert — no migration needed.
 */
export function isWaitlistEnabled(): boolean {
  return config.features.waitlist;
}

/**
 * Check if internationalization (i18n) is enabled.
 *
 * When this returns false, the language switcher is hidden from the
 * header and the app serves only the default locale. The locale files
 * remain on disk — no migration needed.
 */
export function isI18nEnabled(): boolean {
  return config.features.i18n;
}

/**
 * Check if the affiliate/referral program is enabled.
 *
 * When this returns false, the affiliate dashboard page and admin affiliates
 * page redirect to their respective dashboards, the sidebar links are hidden,
 * and affiliate API routes return 404.
 */
export function isAffiliatesEnabled(): boolean {
  return config.features.affiliates;
}

/**
 * Check if the support ticket system is enabled.
 *
 * When this returns false, the ticket pages redirect to the dashboard,
 * ticket sidebar links are hidden, support ticket server actions return
 * early, and admin ticket API routes return 404.
 */
export function isSupportTicketsEnabled(): boolean {
  return config.features.supportTickets;
}

/**
 * Check if the documentation site is enabled.
 *
 * When this returns false, the /docs route returns 404,
 * and "Docs" links are hidden from the header, footer, and sidebar.
 */
export function isDocsEnabled(): boolean {
  return config.features.docs;
}

/**
 * Check if the API reference page is enabled.
 *
 * When this returns false, /api-references redirects to the home page.
 * Requires `docs` to also be enabled for the parent route to work.
 */
export function isApiReferenceEnabled(): boolean {
  return config.features.apiReference && config.features.docs;
}

/**
 * Check if voice-related features are enabled.
 *
 * When this returns false, voice-related buttons (Mic, Read Aloud) are hidden
 * from the support system UI.
 */
export function isVoiceEnabled(): boolean {
  return (
    config.features.voice &&
    (!!process.env.ELEVENLABS_API_KEY || !!process.env.MURFAI_API_KEY)
  );
}

/**
 * Check if Speech-to-Text (STT) features are enabled.
 *
 * When this returns false, the microphone button is hidden.
 * STT requires ElevenLabs specifically.
 */
export function isSTTEnabled(): boolean {
  return config.features.voice && !!process.env.ELEVENLABS_API_KEY;
}

// =============================================================================
// INFRASTRUCTURE HELPERS
// =============================================================================

/**
 * Check if the analytics tracking system is enabled.
 *
 * When this returns false, the analytics provider script tags are not
 * rendered, and all `trackEvent()` / `identifyUser()` calls become
 * no-ops. The analytics adapter factory still works (for type safety)
 * but emits nothing.
 */
export function isAnalyticsEnabled(): boolean {
  return config.analytics.enabled;
}

/**
 * Check if file uploads (presigned URLs) are enabled.
 *
 * When this returns false, the upload API and avatar API routes
 * return 403. The storage configuration (buckets, sizes, MIME
 * types) remains available for type derivation but uploads are
 * blocked at the route level.
 */
export function isStorageEnabled(): boolean {
  return config.storage.enabled;
}

/**
 * Check if the outbound email system is enabled.
 *
 * When this returns false, all `sendEmail()` / `sendBatchEmails()`
 * calls return `{ success: false, error: "Email disabled" }`
 * without attempting provider initialisation. Useful for local
 * development without spamming real inboxes.
 */
export function isEmailEnabled(): boolean {
  return config.email.enabled;
}
