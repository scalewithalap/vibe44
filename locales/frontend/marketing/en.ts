/**
 * =============================================================================
 * FRONTEND LOCALE — Marketing (en)
 * =============================================================================
 *
 * This module contains translations for marketing site components including:
 * - Hero Sections (Hero)
 * - Landing Page Elements (LandingPage)
 * - Feature Lists (Features)
 * - Pricing Tables (Pricing)
 * - ROI Calculator (Roi)
 * - Comparisons (Comparison)
 * - FAQs (FAQ)
 *
 * @module locales/frontend/marketing/en
 * =============================================================================
 */

const messages = {
  Hero: {
    pill: "Welcome to {company}",
    title: "The enterprise-grade platform for",
    titleHighlight: "Building AI Agent SaaS.",
    description:
      "Stop fighting integrations. {company} gives you pre-built auth, payments, and UI to ship AI agents at full speed.",
    primaryCta: "Start Building",
    trustedBy: "Trusted by 500+ Founders",
    altUser: "User",
  },
  LandingPage: {
    /** Bento grid section heading */
    bentoPill: "Why choose {company}?",
    bentoTitle: "Ship 10x Faster with AI-Agent Native Infrastructure.",
    bentoDescription:
      "Everything you need to build, scale, and secure your AI SaaS. Stop assembling components and start dominating your market.",
    BentoItems: {
      analyticsTitle: "Built-In Affiliate Engine",
      analyticsDesc:
        "Referral click tracking, conversion attribution, and payout management.",
      analyticsSub0: "Rewardful & Tolt ready",
      analyticsSub1: "Auto-added tracking scripts",
      analyticsSub2: "Conversion attributions",
      edgeTitle: "Universal Payment Adapter",
      edgeDesc:
        "Swap between Stripe, Polar, Lemon Squeezy, Dodo, and Creem instantly.",
      edgeSub0: "5+ Providers Supported",
      edgeSub1: "Checkout & Portal UIs",
      edgeSub2: "Automated webhook handling",
      authTitle: "Enterprise Security",
      authDesc:
        "RLS, Zod validation, rate limiting, and circuit breakers out of the box.",
      authSub0: "Supabase authentication",
      authSub1: "Server-side Zod validation",
      authSub2: "Upstash rate limiting",
      dbTitle: "Multi-Tenancy & RBAC",
      dbDesc:
        "Secure B2B organizational roles and permissions baked into the database.",
      dbSub0: "Team invitations",
      dbSub1: "Role-Based Access Control",
      dbSub2: "Row Level Security (RLS)",
      apiTitle: "Glassmorphism 2.0 UI",
      apiDesc:
        "Premium crystal surfaces, spring physics, and OKLCH color tokens.",
      apiSub0: "50+ shadcn/ui components",
      apiSub1: "Framer Motion physics",
      apiSub2: "Dark/Light mode native",
      emailAdapterTitle: "Universal Email Adapter",
      emailAdapterDesc:
        "Hot-swap between Postmark and Resend with beautifully responsive React Email templates.",
      emailAdapterSub0: "Resend & Postmark support",
      emailAdapterSub1: "React Email templates",
      emailAdapterSub2: "Auto-rendered plain text",
      analyticsAdapterTitle: "9+ Analytics Providers",
      analyticsAdapterDesc:
        "Plug in DataFast, PostHog, Plausible, GA4, or Vercel Analytics instantly via env vars.",
      analyticsAdapterSub0: "9 providers built-in",
      analyticsAdapterSub1: "One config flip to swap",
      analyticsAdapterSub2: "Event tracking ready",
      voiceAiTitle: "ElevenLabs Voice AI",
      voiceAiDesc:
        "Two-way voice conversations with TTS/STT and real-time Web Audio API streaming.",
      voiceAiSub0: "ElevenLabs TTS/STT",
      voiceAiSub1: "Web Audio API streaming",
      voiceAiSub2: "Guest access limits",
      developerApiTitle: "Developer API & Webhooks",
      developerApiDesc:
        "API key management, usage tracking, and OpenAPI 3.0 docs powered by Scalar.",
      developerApiSub0: "Scalar OpenAPI Docs",
      developerApiSub1: "Unkey API key mgmt",
      developerApiSub2: "Endpoint rate limits",
      backgroundJobsTitle: "Serverless Background Jobs",
      backgroundJobsDesc:
        "At-least-once delivery, retries, and scheduling powered by Upstash QStash.",
      backgroundJobsSub0: "Upstash QStash queues",
      backgroundJobsSub1: "Automatic retries",
      backgroundJobsSub2: "Serverless execution",
      localizationTitle: "Built-in i18n (3 Languages)",
      localizationDesc:
        "Localized marketing, auth, and emails in English, Spanish, and French out of the box.",
      localizationSub0: "3 Languages built-in",
      localizationSub1: "next-intl middleware",
      localizationSub2: "SEO localized routing",
      cmsTitle: "Content Management",
      cmsDesc: "Built-in blog (SEO ready) and documentation system using MDX.",
      cmsSub0: "MDX compilation",
      cmsSub1: "SEO meta generation",
      cmsSub2: "Category filtering",
      scheduleTitle: "Smart Scheduling",
      scheduleDesc: "Effortlessly integrate calendars and bookings.",
      scheduleSub0: "Cal.com integration",
      scheduleSub1: "Booking webhooks",
      scheduleSub2: "Timezone support",
      builtInChatTitle: "Built-in AI Chat",
      builtInChatDesc:
        "Gemini-powered chat with RAG knowledge base & voice integration.",
      builtInChatSub0: "Gemini 2.0 streaming",
      builtInChatSub1: "RAG vector embeddings",
      builtInChatSub2: "Markdown UI rendering",
      agentArchitectureTitle: "Agent-Native Architecture",
      agentArchitectureDesc:
        "Built for AI coding agents with complete SKILL.md & workflow docs.",
      agentArchitectureSub0: "Comprehensive SKILL.md",
      agentArchitectureSub1: "Pre-written workflows",
      agentArchitectureSub2: "Cursor & Windsurf ready",
      aiLegalTitle: "AI Legal Generator",
      aiLegalDesc: "Generate localized Privacy Policies and Terms in seconds.",
      aiLegalSub0: "Instant policy generation",
      aiLegalSub1: "LLM data clause included",
      aiLegalSub2: "Auto-translated to EN/ES/FR",
    },

    /** Problem/pain-point section */
    problemPill: "What problems does {company} solve?",
    problemTitle:
      "The only Next.js boilerplate engineered specifically for AI.",
    problemDescription:
      "You spend 80% of your time building the same core infrastructure for every project. It's time to break the cycle and focus on what matters.",
    painHallucination: "AI Agent Hallucinations",
    painHallucinationDesc:
      "AI coding agents (Cursor, Windsurf, Google Antigravity, GitHub Copilot, etc.) fail and hallucinate because they lack architectural context of your monolithic codebase.",
    painChat: "Complex RAG & Chat Infra",
    painChatDesc:
      "Building multi-turn memory, vector embeddings, streaming UI, and two-way voice from scratch takes 4+ weeks minimum.",
    painVendor: "Payment Vendor Lock-In",
    painVendorDesc:
      "Migrating off Stripe to Lemon Squeezy or Polar takes 40+ engineering hours and risks breaking your entire billing flow.",
    painSecurity: "Retrofitting Security",
    painSecurityDesc:
      "43% of attacks target startups. Retrofitting RLS, rate limiting, and organization-level RBAC later is 6x more expensive.",
    painLegal: "Expensive Legal Templates",
    painLegalDesc:
      "Lawyers charge $2,000+ for SaaS policies, and cheap static templates don't cover specific LLM and AI data usage rights.",
    painUi: "Generic & Dated UIs",
    painUiDesc:
      "Users judge your AI wrapper in 50ms. A standard Bootstrap UI signals 'cheap side project' instead of a 'premium AI tool'.",
    painEmail: "Email Deliverability Hell",
    painEmailDesc:
      "Wasting weeks battling spam filters and building responsive HTML emails from scratch instead of using guaranteed delivery adapters.",
    painJobs: "Unreliable Background Jobs",
    painJobsDesc:
      "AI inference timeouts, failing cron jobs, and missing webhooks because you didn't set up a proper serverless queueing architecture.",
    painAnalytics: "Data & BI Blindspots",
    painAnalyticsDesc:
      "Launching blindly and losing your competitive edge because you forgot to wire up event tracking and user telemetry.",
    problemHoverHint: "Hover over problems to reveal server trauma logs.",
    problemTerminalLog: "fatal_error_log",

    /** Developer experience section */
    devPill: "Why developers love {company}?",
    devTitle: "Engineered for 10x Developers",
    devDescription:
      "{company} provides an elite, production-ready architecture. No black boxes, no lock-in. Just scalable, type-safe Next.js code.",
    devFeature1Title: "End-to-End Type Safety",
    devFeature1Desc:
      "Experience mathematically proven correctness with strict TypeScript and Drizzle ORM. We banish 'any' types, ensuring your database schema flawlessly syncs with your frontend components. Catch errors at compile-time, not in production, and refactor with absolute confidence.",
    devFeature2Title: "Universal Adapters",
    devFeature2Desc:
      "Never get locked into a single ecosystem. Our Universal Adapter architecture lets you instantly hot-swap between Stripe, Lemon Squeezy, Polar, Dodo Payments, and Creem with a single environment variable change. Future-proof your revenue streams without touching core business logic.",
    devFeature3Title: "Agentic Infrastructure",
    devFeature3Desc:
      "Deploy deeply integrated AI capabilities on day one. We provide production-ready RAG pipelines, sophisticated memory systems, and native Google Gemini integration. Stop wrestling with fundamental AI boilerplate and start building autonomous, intelligent workflows that deliver real value.",
    devFeature4Title: "Enterprise RBAC & Multi-Tenancy",
    devFeature4Desc:
      "Built for B2B scale. Launch with secure organizations, team invitations, and granular Role-Based Access Control (RBAC). Supabase Row Level Security (RLS) guarantees absolute data isolation between tenants, so your enterprise customers never worry about compliance.",
    devFeature5Title: "Edge Defenses & Rate Limiting",
    devFeature5Desc:
      "Sleep soundly while edge-native middlewares block attacks before they hit your server. Upstash Redis powers our sliding-window rate limiters, auto-banning IPs after repeated violations. Complete protection against DDoS, credential stuffing, and brute force vectors.",
    devFeature6Title: "Built-in Affiliate Engine",
    devFeature6Desc:
      "Turn your users into your growth engine. Launch with a fully-integrated affiliate system tracking unique codes, conversion attribution, and payout management out-of-the-box. Grow your MRR organically without paying for expensive third-party referral software.",
    waitlistCta: "Join the Waitlist",

    /** ROI calculator promo */
    roiTitle: "Calculate Your ROI",
    roiDescription:
      "Find out how much time and money you save by starting with a template.",

    /** Feature comparison table */
    comparisonTitle: "Don't Start from Scratch",
    comparisonDescription:
      "Why build it yourself when you can start at the finish line?",
    comparisonCompetitor: "From Scratch",

    /** Testimonials carousel */
    testimonialsPill: "Testimonials",
    testimonialsTitle: "Loved by Founders",
    testimonialsDescription: "Here's what people are saying about the stack.",
    items: {
      "0": {
        body: "This platform completely transformed how we handle our workflows. The efficiency gains were immediate and undeniable.",
        author: "Sarah Chen",
        role: "Product Lead at TechFlow",
      },
      "1": {
        body: "The design system is just world-class. It allowed us to launch our MVP in record time without compromising quality.",
        author: "Michael Ross",
        role: "Founder, Designify",
      },
      "2": {
        body: "Scalability was our biggest concern, but this stack handled our 10x growth without a single hiccup. Highly recommended.",
        author: "Elena Rodriguez",
        role: "CTO, ScaleUp Inc.",
      },
      "3": {
        body: "Every component is pixel‑perfect. We saved months of development by starting with this solid foundation.",
        author: "Jack Wilson",
        role: "Senior Engineering Manager, Vercel",
      },
      "4": {
        body: "Documentation is crystal clear and community support is outstanding. It's rare to find a starter kit this polished.",
        author: "Jill Dave",
        role: "Frontend Architect, Stripe",
      },
      "5": {
        body: "From authentication to payments, everything is pre-configured perfectly. It's the gold standard for modern web development.",
        author: "Alap Putatunda",
        role: "Full Stack Developer, Independent",
      },
      "6": {
        body: "I was skeptical at first, but the performance metrics speak for themselves. Our lighthouse scores are consistently 100/100.",
        author: "Jane Smith",
        role: "Lead Developer, Shopify",
      },
      "7": {
        body: "The integration with AI services is seamless. We built a sophisticated agent in days, not weeks.",
        author: "Jenny Wilson",
        role: "AI Researcher, OpenAI",
      },
      "8": {
        body: "It's not just code; it's an education in best practices. I've learned so much just by studying how this stack is put together.",
        author: "James Kim",
        role: "Software Engineer, Google",
      },
    },

    /** Bottom CTA strip */
    ctaPill: "Get Started Today",
    ctaTitle: "Ready to build your next AI agent?",
    ctaDescription:
      "Join thousands of developers building the future of AI. Launch your app in minutes, not months.",
    ctaCta: "Start building for free",
    noCreditCard: "No credit card required.",
  },
  Waitlist: {
    success: "You have been added to the waitlist!",
    alreadyJoined: "You are already on the waitlist.",
    error: "Failed to join waitlist. Please try again.",
    invalidEmail: "Invalid email address",
    emailPlaceholder: "Enter your email address",
    join: "Join Waitlist",
    subscribers: "{count} people waiting",
  },
  Features: {
    nextjs: "Next.js 16 + React 19",
    auth: "Pre-built Authentication",
    payments: "Stripe/Polar Integration",
    database: "Database Schema (Drizzle)",
    marketing: "Marketing Components",
    updates: "Lifetime Updates",
  },
  Contact: {
    metaTitle: "Contact Us",
    metaDescription:
      "Get in touch with our team for support, sales, or general inquiries.",
    phone: "+19876543210",
  },
  Pricing: {
    metaTitle: "Pricing",
    metaDescription:
      "Simple, transparent pricing. Start free and scale as you grow.",
    title: "Simple, transparent pricing",
    description: "Choose the plan that fits your needs. No hidden fees.",
    monthly: "Monthly",
    yearly: "Yearly",
    lifetime: "Lifetime",
    perMonth: "/month",
    perYear: "/year",
    oneTime: "one-time payment",
    free: "Free",
    popular: "Most Popular",
    getStarted: "Get Started",
    currentPlan: "Current Plan",
    upgrade: "Upgrade",
    savePercent: "Save {percent}%",
    errorCheckout: "Failed to start checkout",
    errorGeneric: "Something went wrong. Please try again.",
    ariaMonthly: "Switch to monthly billing",
    ariaYearly: "Switch to yearly billing",
    Section: {
      monthly: "Monthly",
      yearly: "Yearly",
      mostPopular: "Most Popular",
      lifetime: "Get the lifetime deal for just {price}.",
      ctaFree: "Start Free",
      ctaPaid: "Get Started",
      processing: "Processing...",
      savePercent: "Save {percent}%",
      unavailable: "Not available",
      buyLifetime: "Buy Lifetime",
      lifetimeAccess: "✦ One-time payment · Lifetime access",
      discountBadge: "-{percent}%",
    },
    /** Pricing tier definitions — IDs must match config.ts tier IDs */
    Tiers: {
      free: {
        name: "Free",
        description: "Perfect for getting started",
        features: {
          "0": "Up to 3 projects",
          "1": "Basic analytics",
          "2": "Community support",
          "3": "1GB storage",
        },
      },
      starter: {
        name: "Starter",
        description: "For indie hackers and solo founders.",
        features: {
          "0": "Up to 10 projects",
          "1": "Advanced analytics",
          "2": "Email support",
          "3": "5GB storage",
          "4": "Custom domains",
        },
      },
      pro: {
        name: "Pro",
        description: "For small agencies and teams",
        features: {
          "0": "Unlimited projects",
          "1": "Advanced analytics",
          "2": "Priority email support",
          "3": "25GB storage",
          "4": "Custom domains",
          "5": "API access",
          "6": "Team collaboration (up to 5)",
        },
      },
    },
  },
  Roi: {
    calculatorPill: "ROI Calculator",
    // Tabs
    tabDeveloper: "Developer / Solo",
    tabAgency: "Agency / Freelancer",
    // Inputs — Developer tab
    rateLabel: "Your Hourly Rate",
    rateDesc: "Your average effective hourly cost including overheads.",
    devLabel: "Team Size",
    devSingular: "developer",
    devPlural: "developers",
    devDesc: "Number of developers who'll work in this codebase.",
    featuresLabel: "Features you'd build from scratch",
    featuresDesc:
      "Toggle off any features you already have. Hours are based on realistic industry estimates.",
    // Feature toggle labels
    feature_auth: "Auth & RBAC",
    feature_payments: "Universal Payments",
    feature_ai: "AI Chat + RAG",
    feature_ui: "Design System",
    feature_security: "Security Features",
    feature_admin: "Admin Dashboard",
    feature_affiliate: "Affiliate Engine",
    feature_i18n: "i18n (3 Languages)",
    feature_legal: "AI Legal Generator",
    // Inputs — Agency tab
    projectsLabel: "Client Projects / Year",
    projectSingular: "project",
    projectPlural: "projects",
    projectsDesc: "How many client SaaS builds do you deliver annually?",
    projectRateLabel: "Revenue per Project",
    projectRateDesc: "Your average billing per complete SaaS delivery.",
    agencyContextTitle: "Why the Agency math works",
    agencyContext0:
      "Unlimited deployed projects — one license covers all clients.",
    agencyContext1:
      "3 weeks saved per project × your day rate = pure profit margin.",
    agencyContext2:
      "Rebrand in 5 min via lib/config.ts. Ship for next client immediately.",
    // Results
    roiLabel: "Your Net ROI",
    roiSavedDesc: "estimated value returned on your investment",
    roiMultiple: "return on investment",
    // Breakdown cards
    hoursLabel: "Hours Saved",
    hoursSubLabel: "development time recovered",
    costPerHourLabel: "Cost per Hour",
    costPerHourSubLabel: "of AgentNative vs. building in-house",
    devValueLabel: "Dev Value",
    devValueSubLabel: "hours × team × rate",
    legalLabel: "Legal Costs",
    legalSubLabel: "vs. $2k–$5k lawyer fees (click to toggle)",
    revenueLabel: "Total Revenue",
    revenueSubLabel: "from client projects",
    licenceCostLabel: "License Cost",
    licenceCostSubLabel: "one-time, no subs",
    disclaimer:
      "Estimates are illustrative. Actual results may vary with project complexity.",
  },
  Comparison: {
    pill: "Feature Comparison",
    featureHeader: "Feature",
    legendFull: "Full support",
    legendPartial: "Partial / limited",
    legendNone: "Not available",
    dataNote:
      "Data sourced from official competitor websites. Verified Feb 2026. ⊖ = partial or limited support.",
    // Categories
    categoryPayments: "Payments & Billing",
    categoryAI: "AI & Intelligence",
    categorySecurity: "Auth & Security",
    categoryDX: "Developer Experience",
    categoryLicensing: "Licensing",
    // Payment features
    feature_paymentProviders: "Multi-provider support (5 providers)",
    note_paymentProviders:
      "{company}: Stripe, Polar, Lemon Squeezy, Dodo, Creem. ShipFast: Stripe + LS. MakerKit: primarily Stripe.",
    feature_swapViaEnvVar: "1-line provider swap via env var",
    feature_webhookSecurity: "HMAC-SHA256 webhook verification",
    feature_guestCheckout: "Guest checkout (no account required)",
    // AI features
    feature_aiChat: "Built-in AI Chat (LLM streaming)",
    note_aiChat:
      "{company}: Gemini 2.5 Flash Lite, streaming. ShipFast: none. Supastarter/MakerKit: basic AI SDK integration.",
    feature_ragPipeline: "RAG knowledge base (vector search)",
    feature_voiceChat: "Voice chat (TTS/STT, ElevenLabs)",
    note_voiceChat:
      "{company} uses ElevenLabs + Web Audio API. No competitor includes this built-in.",
    feature_aiLegal: "AI legal doc generator (Privacy, ToS)",
    feature_agentArchitecture: "AI-Agents native codebase (SKILL.md docs)",
    note_agentArchitecture:
      "MakerKit has an MCP server. {company} has full SKILL.md + 13 workflow playbooks.",
    // Security features
    feature_multiTenancy: "Multi-tenancy & Organizations (RBAC)",
    feature_rls: "Row Level Security on all tables",
    feature_rateLimiting: "Edge rate limiting + circuit breaker",
    note_rateLimiting:
      "{company} uses Upstash Redis at middleware. Supastarter has basic rate limiting.",
    feature_securityAudit: "Published security audit (OWASP)",
    // DX features
    feature_e2eTests: "E2E tests (Playwright)",
    feature_i18n: "Internationalization (3+ languages)",
    feature_adminPanel: "Full admin panel (users, orgs, content)",
    feature_affiliateSystem: "Built-in affiliate & referral system",
    feature_analyticsAdapter: "Multi-provider analytics adapter (9 providers)",
    note_analyticsAdapter:
      "{company}: 9 providers via 1 env var. Others: typically 1-2 providers.",
    // Licensing features
    feature_oneTimePurchase: "One-time purchase (no subscription)",
    feature_unlimitedProjects: "Unlimited deployed projects",
    // Legacy fallback
    notePaymentProviders:
      "{company}: 5 providers, any swappable via 1 env var.",
    noteAiChat:
      "Supastarter & MakerKit: basic AI SDK — no RAG or streaming built-in.",
    noteVoiceChat: "Only {company} includes ElevenLabs TTS/STT built-in.",
    noteRateLimiting:
      "Only {company} has Upstash Redis edge rate limiting with circuit breaker.",
    noteAgentArchitecture:
      "MakerKit shipped an MCP Server. {company} has SKILL.md + 13 proven workflow playbooks.",
    noteAnalyticsAdapter:
      "9 providers (DataFast, GA4, PostHog, Plausible, Pirsch, Umami, Mixpanel, Vercel, Vemetric) — swappable via env var.",
  },
  FAQ: {
    title: "Frequently Asked Questions",
    description:
      "Everything you need to know about the product before purchasing.",
    items: {
      "0": {
        question: "Is this a subscription or a one-time payment?",
        answer:
          "AgentNative is a strictly one-time purchase. There are no recurring monthly fees, no hidden SaaS taxes, and you own the full source code forever.",
      },
      "1": {
        question: "What payment providers are supported out of the box?",
        answer:
          "We include a Universal Payment Adapter natively wired to Stripe, Polar, Lemon Squeezy, Dodo Payments, and Creem. You can swap between them instantly by changing a single environment variable.",
      },
      "2": {
        question: "Does it include AI integrations?",
        answer:
          "Yes, a massive amount. It includes Gemini 2.5 Flash Lite for multi-turn chat, a pgvector-powered RAG pipeline for knowledge bases, and built-in ElevenLabs real-time TTS/STT voice chat.",
      },
      "3": {
        question: "Is the codebase optimized for AI coding assistants?",
        answer:
          "It's designed from the ground up to be 'Agent-Native' with a 100/100 machine readability score. You get authoritative SKILL.md docs and 13 proven step-by-step workflow playbooks for Cursor, Trae, Copilot, etc., to read and execute without hallucinating.",
      },
      "4": {
        question: "How many developers can use the license?",
        answer:
          "Our licensing is seat-based for developers (1 for Starter, 5 for Growth, 12 for Agency). A 'developer seat' is only required for someone actively reading/editing the raw source code. Your end-user count is absolutely unlimited.",
      },
      "5": {
        question: "Can I use this for client work or multiple SaaS products?",
        answer:
          "Yes! The Commercial Source Code License explicitly allows you to build and deploy an unlimited number of commercial products forever. The only restriction is you cannot resell the boilerplate source code itself.",
      },
      "6": {
        question: "What is the core technology stack?",
        answer:
          "AgentNative runs on Next.js 16 (App Router), Supabase (PostgreSQL 15), Drizzle ORM, Tailwind v4, shadcn/ui, Upstash Redis, and framer-motion.",
      },
      "7": {
        question: "Do you provide updates?",
        answer:
          "Yes. With your one-time purchase, you receive lifetime updates. We continuously release feature additions, stack upgrades, and detailed migration guides.",
      },
      "8": {
        question: "Is it secure and production-ready?",
        answer:
          "Absolutely. It passed a full OWASP security audit with zero vulnerabilities. We enforce Row Level Security (RLS) on all 28 tables, use Edge Rate Limiting with strict circuit breakers, Content Security Policy headers, and HMAC-SHA256 authenticated webhooks.",
      },
      "9": {
        question: "Do I need to know TypeScript?",
        answer:
          "Yes, the codebase strictly enforces TypeScript 5 for absolute absolute type safety. If you know React/JavaScript, transitioning to TS with this well-structured stack is highly intuitive.",
      },
    },
  },
} as const;

export default messages;
