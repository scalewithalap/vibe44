/**
 * =============================================================================
 * FRONTEND LOCALE — Common (en)
 * =============================================================================
 *
 * This module contains shared UI labels and generic strings used across
 * the entire application (buttons, common actions, states).
 *
 * @module locales/frontend/common/en
 * =============================================================================
 */

const messages = {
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
  serverErrors: {
    unauthorized: "Unauthorized",
    forbidden: "Forbidden: Access denied",
    invalidInput: "Invalid input",
    notFound: "Not found",
    generic: "An unexpected error occurred",
    rateLimit: "Too many requests. Please try again later.",
  },
} as const;

export default messages;
