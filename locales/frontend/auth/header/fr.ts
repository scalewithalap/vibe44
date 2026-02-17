/**
 * =============================================================================
 * FRONTEND LOCALE — Auth Page Head Titles (fr)
 * =============================================================================
 *
 * HTML <title> and meta-description strings for authentication pages.
 * Consumed by `getTranslations("AuthHeader")` in each auth page's
 * `generateMetadata()` export.
 *
 * IMPORTANT: All 3 locale files (en, es, fr) MUST have 100% key parity.
 *
 * @module locales/frontend/auth/header/fr
 * =============================================================================
 */

const messages = {
  AuthHeader: {
    loginTitle: "Connexion",
    loginDesc: "Connectez-vous à votre compte",
    signupTitle: "Inscription",
    signupDesc: "Créez votre compte",
    forgotPasswordTitle: "Mot de passe oublié",
    forgotPasswordDesc: "Réinitialisez votre mot de passe",
    resetPasswordTitle: "Réinitialiser le mot de passe",
    resetPasswordDesc: "Entrez votre nouveau mot de passe",
  },
} as const;

export default messages;
