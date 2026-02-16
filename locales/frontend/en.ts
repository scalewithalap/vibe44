/**
 * =============================================================================
 * FRONTEND LOCALE — English (en) — SOURCE OF TRUTH
 * =============================================================================
 *
 * This is the canonical locale file for the AgentNative frontend.
 * All other locale files (es.ts, fr.ts) must mirror this structure exactly.
 * Loaded by next-intl via lib/i18n/request.ts.
 *
 * TOP-LEVEL SECTIONS:
 * - Common:          Reusable UI labels (buttons, loading states, etc.)
 * - Sidebar:         Dashboard sidebar navigation and user menu
 * - Nav:             Main navigation bar links (marketing + dashboard)
 * - NotFound:        404 page content
 * - Validations:     Form validation error messages
 * - Error:           Global error boundary page
 * - Footer:          Site-wide footer (links, newsletter, legal)
 * - ApiDocs:         Interactive API documentation page
 * - SystemStatus:    Public system status / uptime page
 * - Hero:            Landing page hero section
 * - LandingPage:     Marketing landing page (bento, testimonials, CTA, etc.)
 * - Impersonation:   Admin user-impersonation UI
 * - Features:        Feature list badges on marketing pages
 * - Auth:            All authentication flows (login, signup, reset, MFA, OAuth)
 * - Invite:          Organization invite error states
 * - Contact:         Contact form page
 * - Waitlist:        Pre-launch waitlist page
 * - Blog:            Blog listing and detail pages
 * - Legal:           Legal document pages (privacy, terms, cookies)
 * - Pricing:         Pricing page (tiers, toggle, CTA)
 * - Roi:             ROI calculator component
 * - Comparison:      Feature comparison table
 * - FAQ:             Frequently asked questions
 * - Metadata:        Page-level <title> and <meta> tags
 * - Organization:    Organization invite email content
 * - Pagination:      Shared pagination control labels
 * - CommandPalette:  Cmd+K command palette
 * - SuperAdmin:      Admin dashboard (users, orgs, posts, analytics, etc.)
 * - Support:         User-facing support ticket system
 *
 * VARIABLE PLACEHOLDERS:
 * - {company}:  App name (interpolated by next-intl)
 * - {year}:     Current year
 * - {author}:   Author name
 * - {email}:    User email
 * - {count}:    Numeric count
 * - {digest}:   Error digest ID
 * - {days}:     Trial days
 * - {percent}:  Discount percentage
 * - {price}:    Formatted price string
 * - {time}:     Formatted time string
 *
 * @module locales/frontend/en
 * =============================================================================
 */

const messages = {
  // ---------------------------------------------------------------------------
  // Common — Shared UI labels reused across the entire app
  // ---------------------------------------------------------------------------
  Common: {
    getStarted: "Get Started",
    learnMore: "Learn More",
    signUp: "Sign Up",
    logIn: "Log In",
    logOut: "Log Out",
    submit: "Submit",
    cancel: "Cancel",
    save: "Save",
    delete: "Delete",
    edit: "Edit",
    close: "Close",
    back: "Back",
    next: "Next",
    copyCode: "Copy code",
    loading: "Loading...",
    error: "Something went wrong",
    success: "Success!",
    tryAgain: "Try Again",
    viewAll: "View All",
    readMore: "Read More",
    comingSoon: "Coming Soon",
    or: "or",
    logoAlt: "AgentNative Logo",
  },

  // ---------------------------------------------------------------------------
  // Sidebar — Dashboard left sidebar (navigation, upgrade prompt, user menu)
  // ---------------------------------------------------------------------------
  Sidebar: {
    backToDashboard: "Back to Dashboard",
    adminPanel: "Admin Panel",
    proAccess: "Pro Access",
    unlockFeatures: "Unlock advanced features and unlimited usage.",
    upgrade: "Upgrade Now",
    viewProject: "View Project",
    shareProject: "Share Project",
    deleteProject: "Delete Project",
    upgradeToPro: "Upgrade to Pro",
    account: "Account",
    billing: "Billing",
    notifications: "Notifications",
    logout: "Log out",
  },

  // ---------------------------------------------------------------------------
  // Nav — Top navigation bar (marketing site + authenticated dashboard)
  // ---------------------------------------------------------------------------
  Nav: {
    home: "Home",
    features: "Features",
    pricing: "Pricing",
    blog: "Blog",
    docs: "Docs",
    contact: "Contact",
    apiDocs: "API Docs",
    systemStatus: "System Status",
    dashboard: "Dashboard",
    settings: "Settings",
    billing: "Billing",
    admin: "Admin",
    testimonials: "Testimonials",
    faq: "FAQ",
    createAccount: "Create New Account",
    logIn: "Log In",
    getStarted: "Get Started",
    logoAlt: "{company} Logo",
    projects: "Projects",
    analytics: "Analytics",
    affiliates: "Affiliates",
    organization: "Organization",
    helpSupport: "Help & Support",
    overview: "Overview",
    transactions: "Transactions",
    goToDashboard: "Go to Dashboard",
  },

  // ---------------------------------------------------------------------------
  // Docs — Documentation UI (Nextra)
  // ---------------------------------------------------------------------------
  Docs: {
    searchPlaceholder: "Search documentation...",
    tocTitle: "On This Page",
    editLink: "Edit this page",
    feedback: "Question? Give us feedback →",
    lastUpdated: "Last updated on",
  },

  // ---------------------------------------------------------------------------
  // NotFound — 404 error page
  // ---------------------------------------------------------------------------
  NotFound: {
    title: "Page Not Found",
    description: "The page you're looking for doesn't exist or has been moved.",
    code: "404",
    goHome: "Go Home",
    goBack: "Go Back",
    dashboard: "Dashboard",
  },

  // ---------------------------------------------------------------------------
  // Validations — Form validation error messages (used by Zod schema factories)
  // ---------------------------------------------------------------------------
  Validations: {
    // Generic / shared
    required: "This field is required!",
    emailInvalid: "Invalid email address!",

    // User schemas (getUserSchemas)
    nameMin: "Name must be at least 2 characters",
    nameTooLong: "Name is too long",
    nameRequired: "Name is required",

    // User profile (getUserProfileSchema)
    profileNameMin: "Name must be at least 3 characters",

    // Project schemas (getProjectSchemas)
    titleRequired: "Title is required",
    titleTooLong: "Title is too long",

    // Ticket schemas (getTicketSchemas)
    subjectTooShort: "Subject is too short",
    provideMoreDetail: "Please provide more detail",

    // Contact schemas (getContactSchemas)
    phoneTooLong: "Phone number is too long",
    subjectMin: "Subject must be at least 2 characters",
    subjectTooLong: "Subject is too long",
    messageMin: "Message must be at least 10 characters",
    messageTooLong: "Message is too long",

    // Legacy keys (used by client-side contact form)
    firstNameMin: "First Name is required!",
    firstNameMax: "First Name is too long!",
    lastNameMin: "Last Name is required!",
    lastNameMax: "Last Name is too long!",
    subjectMax: "Subject is too long!",
    messageMax: "Message is too long!",

    // Settings / Profile
    usernameMin: "Username must be at least 2 characters",
    usernameMax: "Username must not be longer than 30 characters",
    bioMin: "Bio must be at least 4 characters",
    bioMax: "Bio must not be longer than 160 characters",
    urlInvalid: "Please enter a valid URL",
  },

  // ---------------------------------------------------------------------------
  // Error — Global error boundary (error.tsx)
  // ---------------------------------------------------------------------------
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

  // ---------------------------------------------------------------------------
  // Footer — Site-wide footer (columns, newsletter, legal links)
  // ---------------------------------------------------------------------------
  Footer: {
    copyright: "© {year} {company}. All rights reserved.",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    cookies: "Cookie Policy",
    product: "Product",
    company: "Company",
    resources: "Resources",
    legal: "Legal",
    madeWith: "Made with ❤️ by {author}",
    about: "About",
    careers: "Careers",
    changelog: "Changelog",
    features: "Features",
    pricing: "Pricing",
    docs: "Docs",
    blog: "Blog",
    contact: "Contact",
    newsletterTitle: "Stay Updated",
    newsletterDesc:
      "Join our newsletter for the latest updates and exclusive tips.",
    emailPlaceholder: "Enter your email",
    join: "Join",
    description:
      "The ultimate SaaS stack for modern developers. Build faster, scale better, and look good doing it.",
  },

  // ---------------------------------------------------------------------------
  // ApiDocs — Scalar-powered interactive API documentation page
  // ---------------------------------------------------------------------------
  ApiDocs: {
    title: "API Documentation",
    description: "Interactive documentation for the {company} API.",
  },

  // ---------------------------------------------------------------------------
  // SystemStatus — Public status page (services, incidents, uptime)
  // ---------------------------------------------------------------------------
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

  // ---------------------------------------------------------------------------
  // Hero — Landing page hero section (above the fold)
  // ---------------------------------------------------------------------------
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

  // ---------------------------------------------------------------------------
  // LandingPage — Marketing landing page sections
  // Includes: Bento grid, problem/pain points, dev experience,
  //           testimonials, ROI calculator, comparison table, CTA
  // ---------------------------------------------------------------------------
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

  // ---------------------------------------------------------------------------
  // Impersonation — Admin feature to view dashboard as another user
  // ---------------------------------------------------------------------------
  Impersonation: {
    banner: "⚠️ Impersonating: {email}",
    stop: "Stop Impersonating",
    tableAction: "Impersonate user",
    dialogTitle: "Start Impersonation?",
    dialogDesc:
      "You will see the dashboard as {email}. This session is logged and expires in 1 hour.",
    confirm: "Impersonate",
    cancel: "Cancel",
    errorSelf: "You cannot impersonate yourself.",
    errorAdmin: "You cannot impersonate another super-admin.",
    stopSuccess: "Impersonation stopped",
    stopError: "Failed to stop impersonation",
  },

  // ---------------------------------------------------------------------------
  // Features — Feature badge chips on marketing pages
  // ---------------------------------------------------------------------------
  Features: {
    nextjs: "Next.js 16 + React 19",
    auth: "Pre-built Authentication",
    payments: "Stripe/Polar Integration",
    database: "Database Schema (Drizzle)",
    marketing: "Marketing Components",
    updates: "Lifetime Updates",
  },

  // ---------------------------------------------------------------------------
  // Auth — Authentication flows (login, signup, forgot/reset password,
  //         MFA, OAuth, passkey, branding panels, testimonials)
  // ---------------------------------------------------------------------------
  Auth: {
    /** Page titles */
    loginTitle: "Welcome back",
    loginDescription: "Sign in to your account",
    signupTitle: "Create your account",
    signupDescription: "Start your journey today",
    forgotPasswordTitle: "Forgot password",
    forgotPasswordDescription: "We'll send you a reset link",
    resetPasswordTitle: "Reset password",
    resetPasswordDescription: "Enter your new password",

    /** Form labels and placeholders */
    emailLabel: "Email",
    emailPlaceholder: "you@example.com",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    confirmPasswordLabel: "Confirm password",
    confirmPasswordPlaceholder: "Confirm your password",
    nameLabel: "Full name",
    namePlaceholder: "John Doe",

    /** Form actions */
    rememberMe: "Remember me",
    forgotPassword: "Forgot password?",
    noAccount: "Don't have an account?",
    hasAccount: "Already have an account?",
    loginButton: "Sign In",
    signupButton: "Sign Up",
    resetButton: "Send Reset Link",
    newPasswordButton: "Set New Password",
    orContinueWith: "Or continue with",

    /** OAuth provider names */
    google: "Google",
    github: "GitHub",
    discord: "Discord",

    /** Validation messages */
    nameLength: "Name must be at least 2 characters.",
    sessionExpired:
      "Your session has expired. Please request a new reset link.",
    validEmail: "Please enter a valid email address.",
    passwordLength: "Password must be at least 8 characters.",
    passwordsNoMatch: "Passwords do not match",
    acceptTerms: "You must accept the terms and conditions.",

    /** Login form */
    welcomeBack: "Welcome back",
    enterCredentials: "Enter your credentials to access your workspace.",
    signInEmail: "Sign In with Email & Password",
    signInMagic: "Sign In with Magic Link",
    signInPasskey: "Sign In with Passkey",
    checkEmailMagic: "Check your email for the magic link!",
    magicLinkError: "Please enter a valid email for magic link sign in.",

    /** Signup form */
    createAccount: "Create Account",
    creatingAccount: "Creating Account...",
    checkEmailConfirm: "Check your email to confirm your account!",
    logInHere: "Log in here",
    claimAccess: "Claim your access",
    getStartedFree:
      "Get started with your free account. No credit card required.",
    yourFullName: "Your Full Name",
    yourEmail: "Your Email",
    createPassword: "Create a Password",
    confirmYourPassword: "Confirm Your Password",
    bySigningUp: "By signing up, you agree to our",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    and: "and",

    /** Forgot / reset password */
    backToLogin: "Back to login",
    enterVerifiedEmail:
      "Enter your verified email to receive a secure recovery link.",
    sendResetLink: "Send Reset Link",
    emailSent: "Email Sent",
    resetLinkSent: "Reset Link Sent",
    checkEmailReset:
      "Check your email for instructions on how to reset your password.",
    setNewPassword: "Set New Password",
    chooseStrongPassword: "Choose a strong password to protect your account.",
    newPassword: "New Password",
    confirmPassword: "Confirm Password",
    updatePassword: "Update Password",
    passwordUpdated: "Password updated successfully",
    allSet: "You're all set!",
    passwordUpdatedDesc:
      "Your password has been updated. Redirecting you to the login page...",
    goToLogin: "Go to Login",
    secureWorkspace: "Secure your",
    workspace: "workspace.",
    secureDesc:
      "Set a robust password to better protect your data, agents, and API keys.",
    verifying: "Verifying reset link...",
    invalidLink: "Invalid Reset Link",
    requestNewLink: "Request New Reset Link",

    /** Auth branding panel (split-screen right side) */
    shipNextSaaS: "Ship your next SaaS",
    minutesWithAI: "in minutes with AI.",
    joinHighGrowth:
      "Join high-growth developers building the next generation of intelligent apps. Your stack is ready.",
    launchBigIdea: "Launch your next",
    ideaToday: "big idea today.",
    shipFaster:
      "Everything you need to ship AI-powered apps in days, not months. Join the top 1% of devs who ship faster.",
    dontWorry: "Don't worry,",
    gotYou: "we got you.",
    verifyIdentity:
      "It happens to the best of us. We'll verify your identity and get you back to building in seconds.",

    /** OAuth buttons */
    signUpWith: "Sign up with",
    loginWith: "Sign in with",

    /** Passkey */
    passkeyFailed: "Passkey sign in failed",
    failedConnect: "Failed to connect with {provider}.",

    /** MFA (two-factor authentication) */
    mfaTitle: "Two-Step Verification",
    mfaDesc:
      "Enter the 6-digit code from your authenticator app to complete sign in.",
    mfaVerify: "Verify",
    mfaVerifying: "Verifying...",
    mfaSuccess: "Verification successful!",
    mfaInvalid: "Invalid code. Please try again.",
    mfaUseDifferent: "Use a different sign in method",

    /** Password strength indicator */
    strengthTitle: "Password strength",
    strengthWeak: "Weak",
    strengthFair: "Fair",
    strengthGood: "Good",
    strengthStrong: "Strong",

    /** Branding panel (forgot-password variant) */
    brandingTitle: "Don't worry,",
    brandingHighlight: "we got you.",
    brandingDesc:
      "It happens to the best of us. We'll verify your identity and get you back to building in seconds.",
    passkeyOptionsFailed: "Failed to get authentication options",
    passkeyVerifyFailed: "Authentication verification failed",

    /** Auth page testimonials (shown on split-screen) */
    Testimonials: {
      "0": {
        author: "Sarah Chen",
        role: "Product Lead at TechFlow",
        body: "This starter kit saved us weeks of development time. The auth layouts and dashboard components are production-ready out of the box.",
      },
      "1": {
        author: "Michael Ross",
        role: "Frontend Lead at Designify",
        body: "The attention to detail in the UI is incredible. The glassmorphism effects and animations make our app feel instantly premium.",
      },
      "2": {
        author: "Jessica Wu",
        role: "Founder at ScaleAI",
        body: "Finally, a Next.js starter that actually includes everything you need. The auth and payment integrations are flawless.",
      },
      "3": {
        author: "David Park",
        role: "CTO at DevScale",
        body: "The API integration was seamless. We migrated our entire user base in under 4 hours. It's rare to see this level of code quality.",
      },
      "4": {
        author: "Elena Rodriguez",
        role: "Indie Hacker",
        body: "Best investment for my SaaS. The styling system alone is worth the price. I launched two projects in a single weekend.",
      },
      "5": {
        author: "James Wilson",
        role: "Senior Dev at EnterpriseInc",
        body: "Code quality is top-notch. Fully typed, clean architecture, and easy to extend. It's now our in-house standard starter.",
      },
    },
  },

  // ---------------------------------------------------------------------------
  // Invite — Organization invite link error page
  // ---------------------------------------------------------------------------
  Invite: {
    title: "Invalid Invitation",
    description: "This invitation link is invalid or has expired.",
  },

  // ---------------------------------------------------------------------------
  // Contact — Public contact form page
  // ---------------------------------------------------------------------------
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

  // ---------------------------------------------------------------------------
  // Waitlist — Pre-launch email collection page
  // ---------------------------------------------------------------------------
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

  // ---------------------------------------------------------------------------
  // Blog — Blog listing and single post pages
  // ---------------------------------------------------------------------------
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

  // ---------------------------------------------------------------------------
  // Legal — Dynamic legal document pages (privacy, terms, cookies)
  // ---------------------------------------------------------------------------
  Legal: {
    Cookies: {
      title: "Cookie Policy",
      description: "Learn how we use cookies to improve your experience.",
    },
    Privacy: {
      title: "Privacy Policy",
      description:
        "Read our Privacy Policy to understand how we collect and use your data.",
    },
    Terms: {
      title: "Terms of Service",
      description:
        "Read our Terms of Service to understand the rules for using our site.",
    },
    lastUpdated: "Last updated: ",
    notPublished: "The {doc} has not been published yet.",
    checkBack: "Please check back later or contact support.",
  },

  // ---------------------------------------------------------------------------
  // Pricing — Pricing page (tier cards, billing toggle, checkout)
  // ---------------------------------------------------------------------------
  Pricing: {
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

  // ---------------------------------------------------------------------------
  // Roi — ROI calculator component on the landing page
  // ---------------------------------------------------------------------------
  Roi: {
    hoursLabel: "Hours Saved (per project)",
    hoursDesc: "Estimate how much time the template saves you.",
    rateLabel: "Hourly Rate ($)",
    rateDesc: "Your average billing rate.",
    totalLabel: "Total Value",
    totalSavedDesc: "saved per project",
  },

  // ---------------------------------------------------------------------------
  // Comparison — Feature comparison table (us vs. competition)
  // ---------------------------------------------------------------------------
  Comparison: {
    featureHeader: "Feature",
  },

  // ---------------------------------------------------------------------------
  // FAQ — Frequently asked questions (accordion)
  // ---------------------------------------------------------------------------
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
          "You get a fully configured Next.js 14 app with Auth (Supabase), Database (Drizzle), Payments (Stripe/Lemon Squeezy), Email Marketing, and a full Marketing/Dashboard UI library.",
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

  // ---------------------------------------------------------------------------
  // Metadata — <title> and <meta> tags for SEO
  // ---------------------------------------------------------------------------
  Metadata: {
    homeTitle: "The enterprise-grade platform for building AI Agent SaaS",
    pricingTitle: "Pricing",
    blogTitle: "Blog",
    contactTitle: "Contact Us",
    loginTitle: "Log In",
    loginDesc: "Sign in to your account",
    signupTitle: "Sign Up",
    signupDesc: "Create a new account",
    forgotPasswordTitle: "Forgot Password",
    forgotPasswordDesc: "Reset your password",
    resetPasswordTitle: "Reset Password",
    resetPasswordDesc: "Enter your new password",
  },

  // ---------------------------------------------------------------------------
  // Organization — Org invite email content (rendered server-side)
  // ---------------------------------------------------------------------------
  Organization: {
    switcher: {
      label: "Switch Organization",
      placeholder: "Search team...",
      empty: "No organization found.",
      personal: "Personal Account",
      teams: "Teams",
      switched: "Switched organization",
      switchedPersonal: "Switched to personal account",
      switchFailed: "Failed to switch organization",
      create: "Create Organization",
    },
    members: {
      roles: {
        owner: "Owner",
        admin: "Admin",
        member: "Member",
      },
      toasts: {
        roleUpdated: "Role updated to {role}",
        roleUpdateFailed: "Failed to update role",
        memberRemoved: "{name} has been removed",
        removeFailed: "Failed to remove member",
      },
      you: "(you)",
      actions: "Actions",
      makeAdmin: "Make Admin",
      makeMember: "Make Member",
      removeFromTeam: "Remove from team",
      empty: "No team members yet. Invite someone to get started.",
      title: "Team Members",
      description: "Manage your team members and their roles.",
      invite: "Invite Member",
    },
    invite: {
      title: "Invite Member",
      description: "Invite a new member to your organization.",
      emailLabel: "Email",
      emailPlaceholder: "colleague@example.com",
      roleLabel: "Role",
      rolePlaceholder: "Select a role",
      roleMember: "Member",
      roleAdmin: "Admin",
      adminDescription: "Admins can manage billing and team members.",
      cancel: "Cancel",
      submit: "Send Invitation",
      validEmail: "Please enter a valid email address",
      configError: "Invite handler not configured",
      inviteFailed: "Failed to send invitation",
      invited: "Invitation sent successfully",
    },
    create: {
      title: "Create Organization",
      description:
        "Add a new organization to manage projects and team members.",
      nameLabel: "Organization Name",
      namePlaceholder: "Acme Corp.",
      slugLabel: "URL Slug",
      slugPlaceholder: "acme-corp",
      uploadLogo: "Upload Logo",
      logoHelp: "Recommended size 256x256px.",
      submit: "Create Organization",
      submitting: "Creating...",
      created: "Organization created!",
      createFailed: "Failed to create organization",
      genericError: "An unexpected error occurred. Please try again.",
      validation: {
        nameMin: "Organization name must be at least 2 characters.",
        slugMin: "Slug must be at least 2 characters.",
        slugRegex:
          "Slug can only contain lowercase letters, numbers, and hyphens.",
      },
    },
    dashboard: {
      title: "Organization",
      description: "Manage your team members and permissions.",
      invite: "Invite Member",
      membersTitle: "Team Members",
      membersDescription:
        "{count, plural, =0 {No members} one {1 member} other {# members}} in your organization",
      membersEmpty: "No members yet",
      membersEmptyDesc: "Invite team members to get started",
      searchPlaceholder: "Search members...",
      invitesTitle: "Pending Invites",
      invitesDescription:
        "Invitations sent to users that haven't been accepted yet.",
      revoke: "Revoke",
      invitesEmpty: "No pending invitations.",
      invitedTime: "Invited {time}",
      toasts: {
        impersonateConfirmDesc: "You are about to sign in as {email}. Proceed?",
        ownerRoleError: "Cannot assign owner role. Transfer ownership instead.",
        roleUpdateFailed: "Failed to update role",
        roleUpdated: "Role updated successfully",
        removeFailed: "Failed to remove member",
        memberRemoved: "Member removed",
        revokeFailed: "Failed to revoke invitation",
        revoked: "Invitation revoked",
        inviteFailed: "Failed to send invitation",
        invited: "Invitation sent to {email}",
      },
      relativeTime: {
        today: "today",
        yesterday: "yesterday",
        daysAgo: "{days} days ago",
      },
    },
    settings: {
      tabs: {
        general: "General",
        members: "Members",
        billing: "Billing",
      },
      general: {
        identityTitle: "Organization Identity",
        identityDescription: "Manage your organization's logo and name.",
        nameLabel: "Organization Name",
        slugLabel: "URL Slug",
        slugHelp: "Slug cannot be changed after creation.",
        save: "Save Changes",
        saving: "Saving...",
        dangerZone: "Danger Zone",
        deleteWarning:
          "Deleting this organization is irreversible. All projects and data will be lost.",
        delete: "Delete Organization",
        deleteConfirmTitle: 'Delete "{name}"?',
        deleteConfirmDescription:
          "This action cannot be undone. This will permanently delete your organization, all members will lose access, and all associated data will be removed from our servers.",
        deleteConfirm: "Yes, delete organization",
        deleting: "Deleting...",
        cancel: "Cancel",
        toasts: {
          updated: "Organization updated successfully",
          updateFailed: "Failed to update organization",
          deleted: "Organization deleted",
          deleteFailed: "Failed to delete organization",
        },
      },
      members: {
        title: "Team Members",
        description:
          "Manage who has access to this organization. ({count} members)",
        empty: "No members found.",
        makeAdmin: "Make Admin",
        makeMember: "Make Member",
        remove: "Remove",
        you: "You",
        roles: {
          owner: "Owner",
          admin: "Admin",
          member: "Member",
        },
        toasts: {
          removed: "Member removed",
          removeFailed: "Failed to remove member",
          roleUpdated: "Role updated",
          roleFailed: "Failed to update role",
        },
      },
      billing: {
        title: "Subscription & Billing",
        description: "Manage your plan, payment methods, and view invoices.",
        portalTitle: "Billing Portal",
        portalDescription:
          "Update payment method, view invoices, and manage your subscription.",
        openPortal: "Open Billing Portal",
        opening: "Opening...",
        footer:
          "The billing portal is powered by Stripe. You can securely update your payment method, download invoices, and cancel your subscription at any time.",
        toasts: {
          openFailed: "Failed to open billing portal",
        },
      },
    },
    inviteSubject: "You've been invited to join {orgName}",
    inviteTitle: "You've Been Invited!",
    inviteBody:
      "<strong>{inviterName}</strong> has invited you to join <strong>{orgName}</strong>.",
    defaultInviter: "A team member",
    inviteClick: "Click the button below to accept the invitation:",
    acceptInvite: "Accept Invitation",
    inviteExpiry: "This invitation expires in 7 days.",
    createAccountHint:
      "If you don't have an account, you'll be able to create one.",
  },

  // ---------------------------------------------------------------------------
  // Pagination — Shared pagination controls
  // ---------------------------------------------------------------------------
  Pagination: {
    previous: "Previous",
    next: "Next",
    morePages: "More pages",
    previousLabel: "Go to previous page",
    nextLabel: "Go to next page",
  },

  // ---------------------------------------------------------------------------
  // CommandPalette — Cmd+K global command palette
  // ---------------------------------------------------------------------------
  CommandPalette: {
    title: "Command Palette",
    description: "Search for a command to run...",
  },

  // ---------------------------------------------------------------------------
  // SuperAdmin — Admin dashboard panels
  // Includes: nav, users, organizations, conversations, knowledge base,
  //           contacts, affiliates, posts, legal, analytics, system, tickets,
  //           waitlist, webhooks
  // ---------------------------------------------------------------------------
  SuperAdmin: {
    dashboard: {
      title: "Admin Dashboard",
      description: "Welcome to the admin area.",
    },
    nav: {
      menu: "Admin Menu",
      posts: "Blog Posts",
      blogCategories: "Blog Categories",
      affiliates: "Affiliates",
      conversations: "AI Conversations",
      tickets: "Support Tickets",
      analytics: "Analytics",
      system: "System Status",
      legal: "Legal Documents",
      knowledgeBase: "Knowledge Base",
      waitlist: "Waitlist",
      contacts: "Contact Submissions",
      users: "Users",
      organizations: "Organizations",
      webhooks: "Webhooks",
    },

    /** Blog category management */
    blogCategories: {
      title: "Blog Categories",
      description: "Organize your blog posts with categories.",
      create: "New Category",
      table: {
        icon: "Icon",
        name: "Name",
        slug: "Slug",
        date: "Created",
        actions: "Actions",
        empty: "No categories yet. Create your first one.",
        edit: "Edit category",
        delete: "Delete category",
        deleteConfirm: 'Are you sure you want to delete "{name}"?',
        deleteSuccess: "Category deleted",
        deleteError: "Failed to delete category",
      },
      dialog: {
        createTitle: "Create Category",
        editTitle: "Edit Category",
        createDescription: "Add a new category to organize your blog posts.",
        editDescription: "Update the category details.",
        nameLabel: "Name",
        namePlaceholder: "e.g. Technology",
        slugLabel: "Slug",
        slugPlaceholder: "e.g. technology",
        iconLabel: "Icon (emoji)",
        iconPlaceholder: "e.g. 🚀",
        iconPreview: "Preview",
        cancel: "Cancel",
        createBtn: "Create",
        update: "Update",
        validationError: "Name and slug are required.",
        createSuccess: "Category created!",
        updateSuccess: "Category updated!",
        saveError: "Failed to save category",
      },
    },

    /** AI conversation monitoring panel */
    conversations: {
      title: "AI Conversations",
      description:
        "Monitor and manage user conversations with the AI support assistant",
      stats: {
        total: "Total Conversations",
        fromSupport: "From support tickets",
        active: "Active",
        live: "Live",
        resolved: "Resolved",
        done: "Done",
        escalated: "Escalated",
        actionReq: "Action Req",
      },
      panel: {
        selectTitle: "Select a Conversation",
        selectDesc: "Choose a conversation from the list to view details",
        unknownUser: "Unknown User",
        aiConversation: "AI Conversation",
        justNow: "Just now",
        loadError: "Failed to load conversation",
        sendError: "Failed to send message",
        inputPlaceholder: "Type your message...",
        noSelection: "Select a conversation to view",
        online: "Online",
      },
    },

    /** RAG knowledge base management */
    knowledgeBase: {
      title: "Knowledge Base",
      description:
        "Manage AI knowledge. Documents uploaded here are automatically embedded and used for RAG responses.",
      metaTitle: "Knowledge Base | Admin",
      metaDescription: "Manage RAG documents for the AI support agent.",
      searchPlaceholder: "Search documents...",
      deleteSuccess: "Document deleted",
      deleteError: "Failed to delete document",
      statusSuccess: "Status updated",
      statusError: "Failed to update status",
      editor: {
        titleLabel: "Title",
        titlePlaceholder: "e.g. How to create an account",
        contentLabel: "Content",
        categoryLabel: "Category",
        activeLabel: "Active",
        createSuccess: "Document created successfully",
        updateSuccess: "Document updated successfully",
        saveError: "Failed to save document",
        cancel: "Cancel",
        create: "Create",
        update: "Update",
        save: "Save",
        createTitle: "New Document",
        editTitle: "Edit Document",
        createDescription: "Create a new entry for the knowledge base.",
        editDescription: "Update document content and settings.",
        write: "Write",
        preview: "Preview",
        noContent: "No content to preview",
        aiHint:
          "The AI will use this content to answer user questions. Be detailed and accurate.",
      },
      empty: {
        title: "No documents found",
        searchDescription: "Try adjusting your search terms",
        createDescription: "Get started by adding a new document",
        action: "Create your first document",
      },
    },

    /** Contact form submissions management */
    contacts: {
      title: "Contact Submissions",
      description: "Manage incoming inquiries ({count} total)",
      metaTitle: "Contact Submissions | Admin",
      metaDescription: "Manage incoming contact form messages",
      table: {
        status: "Status",
        sender: "Sender",
        subject: "Subject",
        date: "Date",
        actions: "Actions",
        copyAll: "Copy All Emails",
        empty: {
          title: "No messages yet",
          description:
            "New contact form submissions will appear here. Check back later!",
        },
        viewDetails: "View Details",
        delete: "Delete",
        copySuccess: "Email copied!",
        copyAllSuccess: "Copied {count} emails",
        deleteConfirm: "Are you sure you want to delete this submission?",
        deleteSuccess: "Submission deleted",
        deleteError: "Failed to delete",
      },
      sheet: {
        replyViaEmail: "Reply via Email",
        sender: "Sender",
        message: "Message",
        adminControls: "Admin Controls",
        status: "Status",
        internalNotes: "Internal Notes",
        notesPlaceholder: "Add private notes here...",
        cancel: "Cancel",
        save: "Save Changes",
        updateSuccess: "Submission updated",
        updateError: "Failed to update",
        statuses: {
          new: "New",
          read: "Read",
          replied: "Replied",
          archived: "Archived",
        },
      },
    },

    /** Affiliate management (applications, payouts, list) */
    affiliates: {
      title: "Affiliate Management",
      description: "Manage affiliate applications and payouts",
      stats: {
        total: "Total Affiliates",
        pendingApps: "Pending Applications",
        pendingPayouts: "Pending Payouts",
      },
      tabs: {
        applications: "Applications",
        payouts: "Payouts",
        all: "All Affiliates",
      },
      applications: {
        title: "Affiliate Applications",
        description: "Review and approve new affiliate requests.",
        empty: "No pending applications found.",
        table: {
          user: "User",
          code: "Code",
          note: "Note",
          date: "Date",
          actions: "Actions",
        },
        toast: {
          approved: "Affiliate approved successfully",
          rejected: "Affiliate rejected",
          error: "Failed to update application",
        },
      },
      payouts: {
        title: "Payout Requests",
        description: "Process pending payout requests.",
        empty: "No pending payouts found.",
        table: {
          affiliate: "Affiliate",
          amount: "Amount",
          method: "Method",
          details: "Details",
          date: "Requested",
          action: "Action",
          process: "Process",
        },
        toast: {
          processed: "Payout processed successfully",
          error: "Failed to process payout",
        },
      },
      all: {
        title: "All Affiliates",
        description: "View all registered affiliates and their status.",
        table: {
          user: "User",
          code: "Code",
          status: "Status",
          created: "Joined",
        },
      },
      modals: {
        approve: {
          title: "Approve Affiliate",
          description: "Set the commission rate for this affiliate.",
          rateLabel: "Commission Rate (%)",
          cancel: "Cancel",
          confirm: "Approve",
        },
        reject: {
          title: "Reject Application",
          description: "Are you sure you want to reject this application?",
          reasonLabel: "Reason (Optional)",
          placeholder: "Why is this being rejected?",
          cancel: "Cancel",
          confirm: "Reject",
        },
        payout: {
          title: "Process Payout",
          description:
            "Enter transaction details to mark this payout as complete.",
          txLabel: "Transaction ID (Optional)",
          placeholder: "e.g. tx_123456789",
          cancel: "Cancel",
          confirm: "Mark Paid",
        },
      },
      errors: {
        generic: "Something went wrong. Please try again.",
      },
    },

    /** Blog post management (CRUD, editor) */
    posts: {
      title: "Blog Posts",
      description: "Manage your blog content.",
      create: "Create Post",
      table: {
        title: "Title",
        slug: "Slug",
        status: "Status",
        date: "Date",
        actions: "Actions",
        empty: "No posts found.",
        published: "Published",
        draft: "Draft",
        deleteConfirm: 'Are you sure you want to delete "{title}"?',
        deleteSuccess: "Post deleted",
        deleteError: "Failed to delete post",
      },
      editor: {
        createTitle: "Create New Post",
        editTitle: "Edit Post",
        description: "Write and publish content for your blog.",
        back: "Back to Posts",
        titleLabel: "Post Title",
        titlePlaceholder: "Enter post title",
        slugLabel: "Slug",
        excerptLabel: "Excerpt",
        excerptPlaceholder: "Brief summary for SEO and previews",
        coverImageLabel: "Cover Image URL",
        contentPlaceholder:
          "Start writing your amazing content here (Markdown supported)...",
        published: "Published",
        draft: "Draft",
        saveDraft: "Save Draft",
        updatePublish: "Update & Publish",
        publish: "Publish",
        validationError: "Please fill in title, slug, and content",
        publishSuccess: "Post published successfully!",
        draftSuccess: "Draft saved successfully!",
        saveError: "Failed to save post",
      },
    },

    /** AI-powered legal document generator */
    legal: {
      title: "Legal Generator",
      description: "Generate and manage legal documents using Gemini AI.",
      tabs: {
        privacy: "Privacy Policy",
        terms: "Terms of Service",
        cookie: "Cookie Policy",
        refund: "Refund Policy",
      },
      toasts: {
        saveSuccess: "Document saved successfully",
        saveError: "Failed to save document",
        generateSuccess: "Document Generated",
        generateDesc: "New version of {doc} created with AI.",
        generateError: "Generation Failed",
        generateErrorDesc: "Failed to generate document. Please try again.",
        publishSuccess: "Document Published",
        publishDesc: "{title} is now live.",
        publishError: "Publish Failed",
        publishErrorDesc: "Failed to publish document.",
      },
      editor: {
        lastUpdated: "Version {version} • Last updated {date}",
        noDoc: "No document generated yet",
        published: "Published",
        draft: "Draft",
        generate: "Generate with Gemini",
        publish: "Publish Now",
        viewApi: "View JSON API",
        editorLabel: "Editor",
        autoSave: "Changes are saved automatically on blur.",
        previewLabel: "Preview",
        empty:
          "No document generated yet. Click the generate button to create one using AI.",
      },
    },

    /** API analytics dashboard */
    analytics: {
      title: "Analytics Dashboard",
      description: "Real-time API usage and performance metrics.",
      live: "Live",
      charts: {
        requests: "Total Requests",
        count: "Count",
        requestsOverTime: "Requests Over Time",
        topEndpoints: "Top Endpoints",
        noData: "No data available for this period",
      },
      stats: {
        totalRequests: "Total Requests",
        allTime: "All time",
        successRate: "Success Rate",
        healthy: "Healthy",
        needsAttention: "Needs Attention",
        issues: "Issues Detected",
        avgResponseTime: "Avg Response Time",
        fast: "Fast",
        slow: "Slow",
        good: "Good",
        degraded: "Degraded",
        errors: "Error Count",
        failedRequests: "Failed requests",
      },
      table: {
        topUsers: "Top Users",
        rank: "Rank",
        userId: "User ID",
        requests: "Requests",
        noData: "No users found",
        loadError: "Failed to load analytics data",
      },
    },

    /** System health monitoring */
    system: {
      title: "System Status",
      description: "Monitor critical system dependencies",
      refresh: "Refresh",
      overallHealth: "Overall Health",
      lastChecked: "Last checked",
      uptime: "Uptime",
      error: "Error:",
      dependencies: {
        database: "Database",
        redis: "Redis Cache",
        paymentProvider: "Payment Provider",
        backgroundJobs: "Background Jobs",
      },
      maintenance: {
        title: "Maintenance Actions",
        resetUsage: "Reset Credit Usage",
        resetUsageDesc: "Manually trigger credit reset for all users.",
        triggerReset: "Trigger Reset",
      },
      systemInfo: {
        title: "System Information",
        version: "Version",
        environment: "Environment",
      },
      failedFetch: "Failed to fetch system health",
    },

    /** Support ticket management (admin view) */
    tickets: {
      title: "Support Tickets",
      description: "Manage and respond to user support requests.",
    },

    organizations: {
      title: "Organizations",
      description: "Manage all organizations on the platform.",
      descriptionWithCount:
        "Manage platform organizations and teams ({count} total)",
      searchPlaceholder: "Search organizations...",
      table: {
        organization: "Organization",
        owner: "Owner",
        subscription: "Subscription",
        members: "Members",
        created: "Created",
        actions: "Actions",
        empty: "No organizations found.",
        seats: "seats",
        copyId: "Copy ID",
        viewDetails: "View Details",
        delete: "Delete Organization",
        deleteConfirmTitle: "Are you absolutely sure?",
        deleteConfirmDesc:
          "This action cannot be undone. This will permanently delete the organization and all associated data, members, and invites.",
        cancel: "Cancel",
        deleting: "Deleting...",
        deleteSuccess: "Organization deleted successfully",
        deleteError: "Failed to delete organization",
        idCopied: "ID copied to clipboard",
        unknown: "Unknown",
        na: "N/A",
      },
      sheet: {
        title: "Organization Members",
        description: "View all members belonging to this organization.",
        membersList: "Members ({count})",
        empty: "No members found in this organization.",
        fetchError: "Failed to fetch members",
        loadError: "Failed to load organization details",
        unknownUser: "Unknown User",
      },
    },

    users: {
      title: "Users",
      description: "Manage platform users and permissions.",
      searchPlaceholder: "Search users...",
      table: {
        user: "User",
        subscription: "Subscription",
        joined: "Joined",
        actions: "Actions",
        empty: "No users found.",
        copyId: "Copy User ID",
        copyIdSuccess: "User ID copied to clipboard",
        impersonate: "Impersonate User",
        impersonateConfirmTitle: "Impersonate User",
        impersonateConfirmDesc: "You are about to sign in as {email}. Proceed?",
        impersonateSuccess: "Impersonation started",
        impersonateError: "Failed to impersonate user",
        cancel: "Cancel",
        confirm: "Confirm",
      },
    },
  },

  // ---------------------------------------------------------------------------
  // Support — User-facing support ticket system
  // ---------------------------------------------------------------------------
  Support: {
    title: "Support",
    tickets: {
      title: "Support Tickets",
      description: "View and manage your support tickets",
      trackDescription: "Track and manage your support requests.",
      create: {
        button: "New Ticket",
        title: "Create Support Ticket",
        description:
          "Describe your issue and we'll get back to you as soon as possible.",
        subject: "Subject",
        subjectPlaceholder: "Brief summary of the issue",
        category: "Category",
        priority: "Priority",
        descriptionLabel: "Description",
        descriptionPlaceholder: "Please provide details about your issue...",
        cancel: "Cancel",
        submit: "Submit Ticket",
        success: "Ticket created successfully",
        error: "Failed to create ticket",
        validation: {
          subject: "Please enter a subject",
          description: "Please describe your issue",
        },
        categories: {
          general: "General",
          billing: "Billing",
          technical: "Technical",
          feature_request: "Feature Request",
          bug: "Bug Report",
        },
        priorities: {
          low: "Low",
          normal: "Normal",
          high: "High",
          urgent: "Urgent",
        },
      },
      table: {
        id: "ID",
        subject: "Subject",
        status: "Status",
        priority: "Priority",
        lastUpdated: "Last Updated",
        statusValues: {
          open: "Open",
          closed: "Closed",
          unknown: "Unknown",
        },
        priorityValues: {
          normal: "Normal",
        },
      },
    },

    Chat: {
      welcomeGuest:
        "Hey there! 👋 I'm your AI assistant. How can I help you today?",
      welcomeUser:
        "Hey, {name}. I'm your AI assistant. How can I help you today? 👋",
      welcomeUserGeneric:
        "Hey, user. I'm your AI assistant. How can I help you today? 👋",
      inputPlaceholder: "Type a message...",
      listening: "Listening...",
      transcribing: "Transcribing...",
      startChat: "Chat with AI Agent",
      startChatDesc: "Start a new conversation",
      searchHelp: "Search Help Center",
      searchHelpDesc: "Find answers on your own",
      recentConversations: "Recent Conversations",
      poweredBy: "Powered by",
      startConversation: "Start a Conversation",
      startConversationDesc:
        "Send us a message and we'll get back to you as soon as possible.",
      aiAssistant: "AI Assistant",
      supportTeam: "Support Team",
      read: "Read",
      today: "Today",
      active: "Active",
      resolved: "Resolved",
      pending: "Pending",
      justNow: "Just now",
      yesterday: "Yesterday",
      startRecording: "Start recording",
      stopRecording: "Stop recording",
      sendMessage: "Send message",
      stopSpeaking: "Stop speaking",
      readAloud: "Read aloud",
    },
    Errors: {
      recordingNotSupported:
        "Voice recording is not supported in this browser or requires HTTPS.",
      micAccessDenied:
        "Microphone access denied. Please allow microphone permissions in your browser settings.",
      noMicFound:
        "No microphone found. Please connect a microphone and try again.",
      httpsRequired:
        "Voice recording requires HTTPS. Please access the site via HTTPS.",
      transcriptionFailed: "Transcription failed",
      sendFailed: "Failed to send message",
      loadFailed: "Failed to load conversation. Please try again.",
      connectFailed: "Failed to connect. Please try again.",
      startRecordingFailed: "Failed to start recording",
    },
  },
  Checkout: {
    guest: {
      title: "Complete your purchase",
      description:
        "Enter your details to create an account and proceed to checkout.",
      labels: {
        name: "Full Name",
        email: "Email",
      },
      placeholders: {
        name: "John Doe",
        email: "john@example.com",
      },
      disclaimer:
        "We'll create a secure account for you. You'll receive an email to set your password after checkout.",
      submit: "Proceed to Payment",
      processing: "Processing...",
      loginLink: "Already have an account? Log in",
      errors: {
        exists: "Account already exists. Please log in.",
      },
    },
    success: {
      title: "Welcome to {planName}!",
      description:
        "Your payment was successful and your account has been upgraded. You now have full access to all {planName} features.",
      guest: {
        title: "Check your email",
        description:
          "We've sent a password reset link to your email. Please set your password to access your account dashboard securely.",
      },
      actions: {
        dashboard: "Go to Dashboard",
        receipt: "View Receipt",
      },
    },
  },
  Billing: {
    actions: {
      cancel: "Cancel Subscription",
    },
    cancelModal: {
      title: "Are you sure?",
      description:
        "Your subscription will remain active until the end of your current billing period. After that, you'll be downgraded to the Free plan.",
      confirm: "Yes, Cancel",
      cancel: "Keep Subscription",
    },
    status: {
      canceling: "Canceling",
      expiringBanner:
        "Your subscription ends on {date}. You'll be downgraded to the Free plan after this date.",
    },
    toasts: {
      cancelSuccess: "Subscription cancelled successfully",
    },
  },

  Dashboard: {
    Projects: {
      title: "Projects",
      description: "Manage and organize your projects.",
      newProject: "New Project",
      createTitle: "Create Project",
      createDesc: "Add a new project to your workspace.",
      editTitle: "Edit Project",
      editDesc: "Update project details.",
      placeholders: {
        name: "Project Name",
        desc: "Project Description",
        search: "Search projects...",
      },
      buttons: {
        create: "Create Project",
        save: "Save Changes",
        edit: "Edit",
        delete: "Delete",
        cancel: "Cancel",
      },
      toasts: {
        created: "Project created successfully",
        deleted: "Project deleted",
        updated: "Project updated",
        titleRequired: "Title is required",
        createFailed: "Failed to create project",
        deleteFailed: "Failed to delete project",
        updateFailed: "Failed to update project",
        genericError: "Something went wrong",
      },
      empty: "No projects found",
      emptySearch: "No projects match your search",
      openMenu: "Open menu",
      created: "Created {date}",
      updated: "Updated {date}",
      time: {
        justNow: "Just now",
        minutesAgo: "{count}m ago",
        hoursAgo: "{count}h ago",
        daysAgo: "{count}d ago",
        unknown: "Unknown",
      },
    },
    RecentSales: {
      title: "Best Selling Products",
      description: "You made {count} sales this month.",
      viewAll: "View All",
      noSalesTitle: "No recent sales",
      noSalesDescription:
        "You haven't made any sales yet. Transactions will appear here once they occur.",
      headers: {
        product: "Product",
        category: "Category",
        stock: "Stock",
        trend: "Trend",
        price: "Price",
        date: "Date",
      },
      stockStatus: {
        inStock: "In Stock",
        lowStock: "Low Stock",
        outOfStock: "Out of Stock",
        unknown: "Unknown",
      },
      categoryFallback: "General",
      altAvatar: "Avatar",
    },
    Settings: {
      deleteAccount: {
        title: "Delete Account",
        description:
          "This action cannot be undone. This will permanently delete your account and remove your data from our servers.",
        button: "Delete Account",
        confirmPlaceholder: 'Type "{email}" to confirm',
        dangerZoneTitle: "Danger Zone",
        dangerZoneDesc: "Permanent Actions",
      },
      profile: {
        title: "Profile",
        desc: "Publically Available Information",
        fullName: "Full Name",
        bio: "Bio",
        bioDesc: "Tell us a little about yourself.",
        save: "Save Changes",
        saving: "Saving...",
        placeholders: {
          username: "vibecoder",
          bio: "I code things.",
        },
      },
      otherInfo: {
        title: "Other Info",
        desc: "Unchangeable Information",
        email: "Email",
        emailDesc: "Email cannot be changed manually.",
        signedInVia: "Signed in via",
        preferences: "Your Preferences",
        experience: "Experience",
        usage: "Usage",
        goals: "Goals",
      },
      toasts: {
        profileUpdated: "Profile updated successfully",
        updateFailed: "Failed to update profile",
        genericError: "Something went wrong",
        emailMismatch: "Email confirmation does not match",
        accountDeleted: "Account deleted. Redirecting...",
        deleteFailed: "Failed to delete account",
      },
    },
    ApiKeys: {
      cardTitle: "API Keys",
      cardDesc: "Developer Access",
      title: "API Key Created",
      yourKey: "Your API Key",
      createTitle: "Create API Key",
      createDesc: "Give your key a descriptive name.",
      placeholder: "e.g., Production Backend",
      copyKeyDesc: "Copy your key now. You won't see it again!",
      empty: {
        title: "No API keys yet",
        desc: "Create one to get started",
      },
      buttons: {
        createNew: "Create New Key",
        done: "Done",
        cancel: "Cancel",
        create: "Create Key",
      },
      toasts: {
        copied: "Copied to clipboard",
        revoked: "API key revoked",
        created: "API key created!",
      },
    },

    Affiliate: {
      referralLink: "Your Referral Link",
      referralDesc: "Share this link to earn commissions on referrals",
      copyToast: "Link copied to clipboard!",
      payoutHistory: "Payout History",
      payoutDesc: "Your commission payment history",
      payoutEmpty: "No payouts yet. Start referring to earn commissions!",
      table: {
        date: "Date",
        amount: "Amount",
        status: "Status",
      },
      application: {
        underReview: "Application Under Review",
        programTitle: "Affiliate Program",
        reviewDesc:
          "We're reviewing your application. We'll get back to you shortly.",
        rejectedDesc: "Your application was not approved.",
        programDesc:
          "Organizations are better with friends. Refer details and earn 20% commission.",
        benefits: {
          commission: "20% Recurring Commission",
          payouts: "Reliable Monthly Payouts",
          analytics: "Real-time Analytics",
        },
        buttons: {
          reapply: "Re-apply",
          join: "Join Affiliate Program",
        },
        toasts: {
          submitted: "Application submitted successfully!",
        },
      },
    },
    Components: {
      datePicker: {
        pickDate: "Pick a date",
      },
      chart: {
        loading: "Loading chart...",
      },
    },
  },
} as const;

export default messages;
