/**
 * =============================================================================
 * FRONTEND LOCALE — Pages (en)
 * =============================================================================
 *
 * This module contains translations for standalone pages including:
 * - 404 Not Found (NotFound)
 * - Documentation (Docs, ApiDocs)
 * - System Status (SystemStatus)
 * - Public Pages (Contact, Waitlist, Blog, Invite, Error)
 *
 * @module locales/frontend/pages/en
 * =============================================================================
 */

const messages = {
  NotFound: {
    title: "Page Not Found",
    description: "The page you're looking for doesn't exist or has been moved.",
    code: "404",
    goHome: "Go Home",
    goBack: "Go Back",
    dashboard: "Dashboard",
  },
  Docs: {
    searchPlaceholder: "Search documentation...",
    tocTitle: "On This Page",
    editLink: "Edit this page",
    feedback: "Question? Give us feedback →",
    lastUpdated: "Last updated on",
  },
  ApiDocs: {
    title: "API Documentation",
    description: "Interactive documentation for the {company} API.",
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
    mainTitle: "System Status",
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
      security: "Security",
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
    metaTitle: "Contact Us | {company}",
    metaDescription: "Get in touch with our team for support or inquiries.",
    description: "Have a question or feedback? We'd love to hear from you.",
    emailTitle: "Email Us",
    emailDesc: "Our friendly team is here to help.",
    visitTitle: "Visit Us",
    visitDesc: "Come say hello at our office.",
    visitAddress: "100 Smith Street<br />Collingwood VIC 3066 AU",
    callTitle: "Call Us",
    callDesc: "Mon-Fri from 8am to 5pm.",
    nameLabel: "Your name",
    namePlaceholder: "John Doe",
    emailLabel: "Email",
    emailPlaceholder: "you@example.com",
    subjectLabel: "Subject",
    subjectPlaceholder: "What's this about?",
    messagePlaceholder: "Tell us what you're thinking...",
    submit: "Send Message",
    success: "Message sent!",
    successDesc: "Thanks for reaching out. We'll get back to you soon.",
    error: "Failed to send message. Please try again.",
    errorGeneric: "An unexpected error occurred. Please try again.",
    sendTitle: "Send us a message",
    sendDesc: "Have a question or proposal? Fill in the form below.",
    sending: "Sending...",
    submitting: "Submitting...",
    placeholders: {
      name: "John Doe",
      firstName: "John",
      lastName: "Doe",
      email: "john@example.com",
      phone: "+1 (555) 000-0000",
      subject: "What is this about?",
      message: "Tell us what you're thinking or need to know...",
    },
    messageLabel: "Message",
    labels: {
      name: "Name",
      firstName: "First Name",
      lastName: "Last Name",
      email: "Email",
      phone: "Phone Number",
      subject: "Subject",
      message: "Message",
    },
    agreeToTermsLabel: "I agree with",
    termsAndConditions: "Terms and Conditions",
    agreeToTermsRequired: "You must agree to the Terms and Conditions",
    contactUsVia: "Contact Us Via",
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
    emailPlaceholder: "Enter your email",
    join: "Join the Waitlist",
    joining: "Joining...",
    success: "You're on the list!",
    successDesc: "We'll notify you as soon as we launch.",
    addAnother: "Add another email",
    errorJoin: "Failed to join waitlist",
    errorGeneric: "An unexpected error occurred. Please try again.",
  },
  Blog: {
    title: "Blog",
    description: "Insights, tutorials, and updates from the {company} team.",
    noPosts: "No posts found. Check back soon!",
    readMore: "Read More",
    back: "Back to Blog",
    metaTitle: "Blog | {company}",
    metaDescription:
      "Insights, tutorials, and updates from the {company} team.",
    postNotFound: "Post not found",
    backToBlog: "Back to Blog",
    pill: "Blog",
    heroTitle: "Insight and Updates",
    heroDescription:
      "A collection of hand-picked articles for freelancers, by freelancers. Deep dives, insights, and honest advice to navigate the freelance landscape.",
    allArticles: "All Articles",
    allArticlesDesc:
      "Find or list tools that will help designers build to last. Simplify design with our comprehensive and carefully vetted library from the start.",
    spotlight: "Spotlight",
    productUpdates: "Product Updates",
    company: "Company",
    productivity: "Productivity",
    searchPlaceholder: "Search articles...",
    noPostsFound: "No articles found matching your search.",
  },
  Error: {
    title: "Something went wrong",
    description:
      "We encountered an unexpected error. Don't worry, our team has been notified.",
    errorId: "Error ID: {digest}",
    tryAgain: "Try Again",
    home: "Home",
    report: "Report",
    message:
      "Try refreshing the page or going back home. If the problem persists, contact support.",
  },
} as const;

export default messages;
