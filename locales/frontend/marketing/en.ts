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
    bentoTitle: "Everything you need",
    bentoDescription: "A complete toolkit for modern SaaS applications.",
    BentoItems: {
      analyticsTitle: "Analytics Dashboard",
      analyticsDesc: "Real-time insights into user behavior and revenue.",
      edgeTitle: "Global Edge Network",
      edgeDesc: "Deploy your app to 100+ regions with a single click.",
      authTitle: "Secure Authentication",
      authDesc: "Enterprise-grade security with SSO and MFA support.",
      dbTitle: "Database Management",
      dbDesc: "Type-safe ORM with automated migrations and backups.",
      apiTitle: "Instant API",
      apiDesc: "Auto-generated API endpoints for all your data models.",
      cmsTitle: "Content Management",
      cmsDesc: "Built-in blog and documentation system using MDX.",
      scheduleTitle: "Smart Scheduling",
      scheduleDesc: "Effortlessly integrate calendars and bookings.",
    },

    /** Problem/pain-point section */
    problemTitle: "Stop Reinventing the Wheel",
    problemDescription:
      "You're building the same 10 features for every project. Enough.",
    painIntegration: "Integration Hell",
    painIntegrationDesc:
      "Weeks fighting Stripe webhooks, Supabase auth, and email providers instead of building your product.",
    painDesign: "Design Fatigue",
    painDesignDesc:
      "Hours tweaking CSS variables and dark mode configs only to end up with a mediocre-looking site.",
    painSecurity: "Security Anxiety",
    painSecurityDesc:
      "Worrying about RLS policies, API route protection, and database backups while trying to ship.",

    /** Developer experience section */
    devTitle: "Developers Love It",
    devDescription:
      "Clean, type-safe code that's a joy to work with. No hidden abstractions.",
    devTypeSafe: "Type-Safe Database",
    devTypeSafeDesc:
      "We use Drizzle ORM for full type safety from the database to the frontend.",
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
    ctaTitle: "Ready to Launch?",
    ctaDescription:
      "Get lifetime access to the configured template and start building today.",
    ctaCta: "Get Started Now",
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
    hoursLabel: "Hours Saved (per project)",
    hoursDesc: "Estimate how much time the template saves you.",
    rateLabel: "Hourly Rate ($)",
    rateDesc: "Your average billing rate.",
    totalLabel: "Total Value",
    totalSavedDesc: "saved per project",
  },
  Comparison: {
    featureHeader: "Feature",
  },
  FAQ: {
    title: "Frequently Asked Questions",
    description: "Everything you need to know about billing and subscriptions.",
    items: {
      "0": {
        question: "Can I cancel anytime?",
        answer:
          "Yes, you can cancel your subscription at any time. We'll even refund your last payment if you're not satisfied within 14 days.",
      },
      "1": {
        question: "Do you offer a free trial?",
        answer:
          "Yes, we offer a {days}-day free trial for the Pro plan. No credit card required to get started.",
      },
      "2": {
        question: "What payment methods do you accept?",
        answer:
          "We accept all major credit cards, PayPal, and Apple Pay through Stripe.",
      },
      "3": {
        question: "Can I upgrade my plan later?",
        answer:
          "Absolutely! You can upgrade or downgrade your plan at any time from your dashboard.",
      },
      "4": {
        question: "Do you offer lifetime deals?",
        answer:
          "Yes! We offer one-time lifetime purchase options for select plans. Check the pricing cards for availability.",
      },
      "5": {
        question: "What's included in the starter stack?",
        answer:
          "You get a fully configured Next.js 16 app with Auth (Supabase), Database (Drizzle), Payments (Stripe/Lemon Squeezy), Email Marketing, and a full Marketing/Dashboard UI library.",
      },
      "6": {
        question: "Do I need to know TypeScript?",
        answer:
          "Yes, the entire project is written in TypeScript for type safety and better developer experience. If you know React, picking up TS with this stack is very intuitive.",
      },
      "7": {
        question: "Can I use this for unlimited projects?",
        answer:
          "Yes! Once you purchase the template, you can use it for as many personal or commercial projects as you like. There are no recurring fees to us.",
      },
      "8": {
        question: "How do I deploy this?",
        answer:
          "We recommend Vercel for the frontend/edge functions and Supabase for the database. The stack comes with a deployment guide to go live in under 5 minutes.",
      },
      "9": {
        question: "Is this regularly updated?",
        answer:
          "Yes, you get lifetime updates. When we release new features or update to newer versions of Next.js, you'll have access to the changelog and migration guides.",
      },
    },
  },
} as const;

export default messages;
