/**
 * =============================================================================
 * FRONTEND LOCALE — Auth Page Head Titles (es)
 * =============================================================================
 *
 * HTML <title> and meta-description strings for authentication pages.
 * Consumed by `getTranslations("AuthHeader")` in each auth page's
 * `generateMetadata()` export.
 *
 * IMPORTANT: All 3 locale files (en, es, fr) MUST have 100% key parity.
 *
 * @module locales/frontend/auth/header/es
 * =============================================================================
 */

const messages = {
  AuthHeader: {
    loginTitle: "Iniciar sesión",
    loginDesc: "Inicie sesión en su cuenta",
    signupTitle: "Registrarse",
    signupDesc: "Cree una nueva cuenta",
    forgotPasswordTitle: "Olvidé mi contraseña",
    forgotPasswordDesc: "Restablezca su contraseña",
    resetPasswordTitle: "Restablecer Contraseña",
    resetPasswordDesc: "Ingrese su nueva contraseña",
  },
} as const;

export default messages;
