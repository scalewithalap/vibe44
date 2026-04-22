/**
 * =============================================================================
 * FRONTEND LOCALE — Pages (en)
 * =============================================================================
 *
 * This module contains translations for standalone pages including:
 * - 404 Not Found (NotFound)
 * - Documentation (Docs)
 * - System Status (SystemStatus)
 * - Public Pages (Contact, Waitlist, Blog, Invite, Error)
 *
 * @module locales/frontend/pages/en
 * =============================================================================
 */

const messages = {
  Settings: {
    title: "Settings",
    description: "Manage your account, security, and notification preferences.",
    tabs: {
      profile: "Profile",
      notifications: "Notifications",
      security: "Security",
      developer: "Developer",
      activity: "Activity",
    },
  },
  NotFound: {
    title: "Page Not Found",
    description: "The page you're looking for doesn't exist or has been moved.",
    code: "404",
    goHome: "Go Home",
    goBack: "Go Back",
  },
  Docs: {
    searchPlaceholder: "Search documentation...",
    tocTitle: "On This Page",
    feedback: "Question? Give us feedback →",
    lastUpdated: "Last updated on",
  },
  SystemStatus: {
    title: "System Status | {company}",
    metaDescription:
      "Real-time operational status for all {company} services and dependencies.",
    metaTitle: "System Status | {company}",
    currentStatus: "Current Status",
    checking: "Checking Systems...",
    operational: "All systems operational",
    degraded: "Partial system outage",
    critical: "Critical system failure",
    description:
      "Real-time performance metrics and operational transparency for all core services.",
    refresh: "Refresh Status",
    updating: "Updating...",
    lastCheck: "Last checked: {time}",
    services: {
      api: "API Gateway",
      apiDesc: "Global Edge Network",
      db: "Primary Database",
      dbDesc: "PostgreSQL (Supabase)",
      cache: "Cache Layer",
      cacheDesc: "Redis (Upstash)",
      payments: "Payments",
      paymentsDesc: "Transaction processing",
      queue: "Job Queue",
      queueDesc: "Background workers",
      security: "Security Gateway",
      securityDesc: "Rate limiting & WAF",
      app: "Application Server",
      appDesc: "Next.js Runtime",
    },
    incidents: {
      criticalTitle: "Critical System Failure",
      criticalDesc:
        "One or more core services are experiencing downtime. Our team has been alerted.",
      degradedTitle: "Performance Degradation Detected",
      degradedDesc:
        "Some services are experiencing elevated latency. Investigating.",
      healthyTitle: "No incidents reported",
      healthyDesc:
        "All systems operating normally. No downtime recorded in the past 24 hours.",
      recent: "Recent Incidents",
    },
    metrics: {
      daysAgo: "90 days ago",
      up: "{hours}h up",
    },
  },
  Invite: {
    title: "Invalid Invitation",
    description: "This invitation link is invalid or has expired.",
  },
  Contact: {
    title: "Get in Touch",
    metaTitle: "Contact Us",
    metaDescription: "Get in touch with our team for support or inquiries.",
    phone: "+19876543210",
    description: "Have a question or feedback? We'd love to hear from you.",
    errorGeneric: "Something went wrong. Please try again.",
    emailTitle: "Email Us",
    emailDesc: "Our friendly team is here to help.",
    visitTitle: "Visit Us",
    visitDesc: "Come say hello at our office.",
    visitAddress: "Office Address",
    callTitle: "Call Us",
    callDesc: "Mon-Fri from 8am to 5pm.",
    nameLabel: "Your name",
    messagePlaceholder: "Tell us what you're thinking...",
    success: "Message sent!",
    successDesc: "Thanks for reaching out. We'll get back to you soon.",
    error: "Failed to send message. Please try again.",
    sendTitle: "Send us a message",
    sendDesc: "Have a question or proposal? Fill in the form below.",
    sending: "Sending...",
    submitting: "Submitting...",
    placeholders: {
      firstName: "John",
      lastName: "Doe",
      phone: "+1 (555) 000-0000",
      subject: "What is this about?",
      message: "Tell us what you're thinking or need to know...",
    },
    labels: {
      firstName: "First Name",
      lastName: "Last Name",
      phone: "Phone Number",
      subject: "Subject",
      message: "Message",
    },
    agreeToTermsLabel: "I agree with",
    termsAndConditions: "Terms of Service",
    privacyPolicy: "Privacy Policy",
    agreeToTermsRequired:
      "You must agree to the Terms of Service & Privacy Policy.",
    servicesTitle: "With our services you can",
    services: {
      "0": "Improve usability of your product",
      "1": "Engage users at a higher level and outperform your competition",
      "2": "Reduce the onboarding time and improve sales",
      "3": "Balance user needs with your business goal",
    },
    addresses: {
      usa: {
        country: "USA",
        line1: "280 W, 17th street",
        line2: "4th floor, Flat no: 407",
        line3: "New York, NY 10011",
      },
      india: {
        country: "India",
        line1: "508, 5th floor, B-wing",
        line2: "Lodha I-think Techno Campus",
        line3: "Kolshet Road, Thane West",
      },
    },
  },
  Waitlist: {
    title: "Join the Waitlist",
    description: "Be the first to know when we launch.",
    email: "Email Address",
    emailPlaceholder: "Enter your email address",
    join: "Join the Waitlist",
    joining: "Joining...",
    success: "You're on the list!",
    successDesc: "We'll notify you as soon as we launch.",
    addAnother: "Add another email",
    errorJoin: "Failed to join waitlist",
    errorGeneric: "Something went wrong. Please try again.",
    joinSuccess: "You've been added to the waitlist!",
    waitlistSignupTitle: "Claim Early Access",
    waitlistHighlight: "Join the Waitlist",
    waitlistSignupDesc:
      "We're currently in closed beta. Join the waitlist and we'll let you know as soon as a spot opens up.",
    joinHeading: "Join the Waitlist",
    joinDescription: "Enter your details below to secure your spot.",
    namePlaceholder: "Your Full Name",
    joinButton: "Join Waitlist",
    alreadyApproved: "Already approved?",
    successHeading: "You're on the list!",
    successDescription:
      "Thanks for your interest. We'll send you an email as soon as your account is approved.",
    backToHome: "Back to Home",
  },
  Blog: {
    title: "Blog",
    postNotFound: "Post not found",
    description: "Insights, tutorials, and updates from the {company} team.",

    metaTitle: "Blog | {company}",
    metaDescription:
      "Insights, tutorials, and updates from the {company} team.",

    backToBlog: "Back to Blog",
    pill: "Blog",
    heroTitle: "Insight and Updates",
    heroDescription:
      "A collection of hand-picked articles for freelancers, by freelancers. Deep dives, insights, and honest advice to navigate the freelance landscape.",
    searchPlaceholder: "Search articles...",
    searchLabel: "Search",
    contentsTitle: "Contents",
    newsletterTitle: "Sign up to our newsletter",
    newsletterDesc: "Get the latest insights delivered to your inbox.",
    allArticles: "All Articles",
    noPostsFound: "No articles found matching your search.",
    tocIntro: "Introduction",
    newsletterBadge: "Join 2k+ readers",
    tagsTitle: "Tags",
    copyLink: "Copy Link",
    recommendedTitle: "Recommended for you",
    recommendedDesc: "Discover more insights and stories from our team.",
    shareX: "Share on X",
    shareLinkedIn: "Share on LinkedIn",
    backToTop: "Back to top",
    copiedLink: "Link copied to clipboard",
  },

  Pagination: {
    pagination: "Pagination",
  },
  Hero: {
    altMockup: "Product mockup",
  },
  Legal: {
    title: "Legal",
    description: "Review our legal policies and terms.",
  },
} as const;

export default messages;
