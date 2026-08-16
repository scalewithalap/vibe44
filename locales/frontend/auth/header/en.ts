/**
 * =============================================================================
 * FRONTEND LOCALE — Auth Page Head Titles (en)
 * =============================================================================
 *
 * HTML <title> and meta-description strings for authentication pages.
 * Consumed by `getTranslations("AuthHeader")` in each auth page's
 * `generateMetadata()` export.
 *
 * IMPORTANT: All 3 locale files (en, es, fr) MUST have 100% key parity.
 *
 * @module locales/frontend/auth/header/en
 * =============================================================================
 */

const messages = {
  AuthHeader: {
    loginTitle: "Log In",
    loginDesc: "Log in to your account",
    signupTitle: "Sign Up",
    signupDesc: "Create a new account",
    forgotPasswordTitle: "Forgot Password",
    forgotPasswordDesc: "Reset your password",
    resetPasswordTitle: "Reset Password",
    resetPasswordDesc: "Enter your new password",
  },
} as const;

export default messages;
