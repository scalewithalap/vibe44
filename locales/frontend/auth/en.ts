/**
 * =============================================================================
 * FRONTEND LOCALE — Authentication (en)
 * =============================================================================
 *
 * This module contains all authentication-related translations including:
 * - Login / Signup / Reset Password
 * - OAuth Providers
 * - MFA & Passkeys
 * - Auth Branding & Testimonials
 *
 * @module locales/frontend/auth/en
 * =============================================================================
 */

const messages = {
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
    logoAlt: "{app_name} Logo",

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
    signupButton: "Create one now",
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
    signInEmail: "Sign-in with Email & Password",
    signInMagic: "Sign-in with Magic Link",
    signInPasskey: "Sign-in with Passkey",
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
    signUpWithProvider: "Sign up with {provider}",
    loginWithProvider: "Sign in with {provider}",
    signUpWith: "Sign up with",
    loginWith: "Log in with",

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
  serverActions: {
    notAuthenticated: "Not authenticated",
    mfaEnrollError: "Failed to start MFA enrollment",
    mfaVerifyError: "Failed to verify MFA code",
    mfaStatusError: "Failed to check MFA status",
    mfaListError: "Failed to list MFA factors",
    mfaUnenrollError: "Failed to disable MFA",
    passkeyNameLength: "Name must be 1-100 characters",
    passkeyNotFound: "Passkey not found",
    passkeyRenameError: "Failed to rename passkey",
    passkeyDeleteError: "Failed to delete passkey",
    fetchUserError: "Failed to fetch user data",
    unauthorized: "Unauthorized",
    invalidInput: "Invalid input",
    invalidFields: "Invalid fields",
    updateProfileError: "Failed to update profile",
    deleteAccountError: "Failed to delete account. Please contact support.",
    deleteConfirmation: 'Please type "DELETE MY ACCOUNT" to confirm.',
    onboardingUpdateError: "Failed to update onboarding step",
    onboardingCompleteError: "Failed to complete onboarding",
    onboardingSkipError: "Failed to skip onboarding",
    preferencesSaveError: "Failed to save preferences",
    invalidResetLink: "Invalid or expired reset link",
    resetPasswordFailed: "Failed to reset password",
    invalidPhase: "Invalid phase",
    invalidClientData: "Invalid client data",
    challengeExpired: "Challenge expired or not found",
    authVerificationFailed: "Authentication verification failed",
    regVerificationFailed: "Registration verification failed",
    sessionCreateError: "Failed to create session",
    tokenCreateError: "Failed to create session token",
    internalServerError: "Internal server error",
  },
} as const;

export default messages;
