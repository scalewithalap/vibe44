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
  AuthHeader: {
    forgotPasswordTitle: "Forgot password?",
    forgotPasswordDesc: "Enter your email to receive a password reset link.",
    loginTitle: "Welcome back",
    loginDesc: "Enter your credentials to access your account.",
    resetPasswordTitle: "Reset password",
    resetPasswordDesc: "Enter your new password below.",
    signupTitle: "Create your account",
    signupDesc: "Get started with your free account.",
  },
  Auth: {
    /** Page titles */
    loginTitle: "Welcome back",
    signupTitle: "Create your account",
    forgotPasswordTitle: "Forgot password",
    resetPasswordTitle: "Reset password",
    emailPlaceholder: "you@example.com",
    passwordLabel: "Password",
    nameLabel: "Full name",

    /** Form actions */
    rememberMe: "Remember me",
    forgotPassword: "Forgot password?",
    noAccount: "Don't have an account?",
    hasAccount: "Already have an account?",
    notOnWaitlist: "Didn't apply to join the waitlist?",
    applyNow: "Apply now",
    signupButton: "Create one now",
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
    twoPasswordsNotMatch: "Two passwords are not matching!",
    acceptTerms: "⚠️ You must accept the terms & privacy policy.",

    /** Login form */
    welcomeBack: "Welcome back to {app_name}",
    welcomeBackUser: "Welcome back, {name}!",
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
    emailAlreadyInUse:
      "This email is already registered. Please try logging in or use a different email.",
    logInHere: "Log in here",
    claimAccess: "Claim your access",
    getStartedFree:
      "Get started with your free account. No credit card required.",
    yourFullName: "Your Full Name",
    yourEmail: "Your Email",
    createPassword: "Create a Password",
    confirmYourPassword: "Confirm Your Password",
    bySigningUp: "By signing up, you agree to our",
    and: "and",
    verifiedTitle: "Email Verified",
    verifiedDesc:
      "Your email has been successfully verified. Welcome to our platform!",
    verifiedRedirecting: "Redirecting to login...",

    /** Confirm email intermediate page */
    confirmTitle: "Confirm Your Email",
    confirmDesc: "Click the button below to verify your email address.",
    confirmButton: "Confirm Email",
    confirmVerifying: "Verifying...",
    confirmSuccess: "Email Verified!",
    confirmExpired: "This verification link has expired or is invalid. Please sign up again.",
    confirmResend: "Back to Sign Up",

    /** Forgot / reset password */
    backToLogin: "Back to login",
    enterVerifiedEmail:
      "Enter your verified email to receive a secure recovery link.",
    sendResetLink: "Send Reset Link",
    emailSent: "Email has been sent!",
    resetLinkSent: "Email with the password reset link has been sent!",
    setNewPassword: "Set New Password",
    chooseStrongPassword: "Choose a strong password to protect your account.",
    newPassword: "New Password",
    confirmPassword: "Confirm Password",
    updatePassword: "Update Password",
    passwordUpdated: "Password updated successfully",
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
    signUpWith: "Sign up with",
    loginWith: "Log in with",

    /** Passkey */
    passkeyFailed: "Passkey sign in failed",
    failedConnect: "Failed to connect with {provider}.",

    /** MFA (two-factor authentication) */
    mfaTitle: "Two-Step Verification",
    mfaDesc:
      "Enter the 6-digit code from your authenticator app to complete sign in.",
    mfaVerify: "Verify & Enter",
    mfaVerifying: "Verifying TOTP...",
    mfaSuccess: "Verification successful!",
    mfaInvalid: "Invalid code! Please try again.",
    mfaLocked:
      "Too many failed attempts. Your session has been locked for security. Please log in again.",
    mfaUseDifferent: "Use a different method to login",

    /** Password strength indicator */
    strengthTitle: "Password strength",
    strengthWeak: "Weak",
    strengthFair: "Fair",
    strengthGood: "Good",
    strengthStrong: "Strong",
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
        author: "David Kim",
        role: "Founder at ScaleAI",
        body: "The payment adapter pattern is brilliant. We switched from Stripe to LemonSqueezy in minutes without changing any of our core business logic.",
      },
      "3": {
        author: "Emma Watson",
        role: "CTO at DevScale",
        body: "Finally, a Next.js template that gets internationalization right. The i18n setup handles everything from routing to server components perfectly.",
      },
      "4": {
        author: "Alex Rivera",
        role: "Indie Hacker",
        body: "I shipped my AI tool in a weekend. The built-in voice models and RAG pipeline are exactly what I needed to get to market fast.",
      },
      "5": {
        author: "James Wilson",
        role: "Senior Dev at EnterpriseInc",
        body: "The architecture is incredibly clean. The separation of concerns between domains, the strongly typed database schema, and the security defaults are top tier.",
      },
    },

    /** Server-side action error messages */
    serverActions: {
      notAuthenticated: "Not authenticated",
      unauthorized: "Unauthorized",
      invalidInput: "Invalid input",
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
      samePassword:
        "New password must be different from your current password.",
      resetFailed: "Failed to send reset email",
      invalidPhase: "Invalid phase",
      invalidClientData: "Invalid client data",
      challengeExpired: "Challenge expired or not found",
      authVerificationFailed: "Authentication verification failed",
      regVerificationFailed: "Registration verification failed",
      sessionCreateError: "Failed to create session",
      tokenCreateError: "Failed to create session token",
      internalServerError: "Internal server error",
      noActiveSession: "No active session",
      fetchAuthUserError: "Failed to fetch authenticated user",
      fetchProfileError: "Failed to fetch profile",
      tooManyAttempts: "Too many attempts. Please try again later.",
      incorrectPassword: "Incorrect password",
    },

    /** Callback error messages (shown as banner on /login after redirect) */
    callbackErrors: {
      otp_expired:
        "Your verification link has expired! Please request a new one.",
      access_denied: "Access was denied! Please try logging in again.",
      auth_code_error: "Authentication failed! Please try logging in again.",
      email_not_verified:
        "Your email is not verified. Please check your inbox and confirm your email.",
      waitlist_not_approved:
        "You're on the waitlist! We'll notify once you're approved.",
    },

    /** Client-side error for Auth page */
    error: "Authentication error! Please try again.",
  },
} as const;

export default messages;
