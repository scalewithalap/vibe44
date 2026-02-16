/**
 * =============================================================================
 * FRONTEND LOCALE — Auth (es)
 * =============================================================================
 *
 * This module contains translations for authentication flows:
 * - Login/Register/Forgot Password (Auth)
 * - User Impersonation actions (Impersonation)
 *
 * @module locales/frontend/auth/es
 * =============================================================================
 */

const messages = {
  Auth: {
    loginTitle: "Bienvenido de nuevo",
    loginDesc: "Introduce tu correo para acceder a tu cuenta",
    registerTitle: "Crear una cuenta",
    registerDesc: "Introduce tus datos para comenzar",
    emailLabel: "Correo Electrónico",
    passwordLabel: "Contraseña",
    emailPlaceholder: "nombre@ejemplo.com",
    passwordPlaceholder: "••••••••",
    forgotPassword: "¿Olvidaste tu contraseña?",
    signIn: "Iniciar Sesión",
    signUp: "Registrarse",
    orContinueWith: "O continuar con",
    impersonationTitle: "Suplantar Usuario",
    impersonationDesc: "Ingresa el correo del usuario a suplantar",
    stopImpersonation: "Detener Suplantación",
    impersonating: "Suplantando a",
    signInWithGoogle: "Google",
    signInWithGithub: "GitHub",
    dontHaveAccount: "¿No tienes cuenta?",
    haveAccount: "¿Ya tienes cuenta?",
    resetPassword: "Restablecer Contraseña",
    resetPasswordDesc:
      "Introduce tu correo y te enviaremos un enlace para restablecer tu contraseña",
    sendResetLink: "Enviar enlace",
    backToLogin: "Volver a Iniciar Sesión",
    checkEmail: "Revisa tu correo",
    checkEmailDesc:
      "Si existe una cuenta con ese correo, te hemos enviado instrucciones para restablecer tu contraseña.",
    newPassword: "Nueva Contraseña",
    confirmPassword: "Confirmar Contraseña",
    updatePassword: "Actualizar Contraseña",
    passwordUpdated: "Contraseña actualizada",
    passwordUpdateFailed: "Error al actualizar contraseña",
    signOut: "Cerrar Sesión",
    verifyEmail: "Verificar Correo",
    verifyEmailDesc: "Hemos enviado un enlace de verificación a {email}",
    resendVerification: "Reenviar correo de verificación",
    verificationSent: "Correo de verificación enviado",
    magicLinkSent: "Enlace mágico enviado a tu correo",
    errors: {
      invalidEmail: "Correo electrónico inválido",
      passwordMinLength: "La contraseña debe tener al menos 8 caracteres",
      passwordsDoNotMatch: "Las contraseñas no coinciden",
      signInFailed:
        "Error al iniciar sesión. Por favor verifica tus credenciales.",
      signUpFailed: "Error al registrarse. Por favor intenta de nuevo.",
      generic: "Ocurrió un error inesperado",
    },
  },
  Impersonation: {
    banner: "Actualmente estás suplantando a {email}",
    stop: "Detener Suplantación",
  },
  serverActions: {
    notAuthenticated: "No autenticado",
    mfaEnrollError: "Error al iniciar inscripción MFA",
    mfaVerifyError: "Error al verificar código MFA",
    mfaStatusError: "Error al comprobar estado MFA",
    mfaListError: "Error al listar factores MFA",
    mfaUnenrollError: "Error al deshabilitar MFA",
    passkeyNameLength: "El nombre debe tener entre 1 y 100 caracteres",
    passkeyNotFound: "Passkey no encontrada",
    passkeyRenameError: "Error al renombrar passkey",
    passkeyDeleteError: "Error al eliminar passkey",
    fetchUserError: "Error al obtener datos del usuario",
    unauthorized: "No autorizado",
    invalidInput: "Entrada inválida",
    invalidFields: "Campos inválidos",
    updateProfileError: "Error al actualizar perfil",
    deleteAccountError: "Error al eliminar cuenta. Por favor contacta soporte.",
    deleteConfirmation: 'Por favor escribe "DELETE MY ACCOUNT" para confirmar.',
    onboardingUpdateError: "Error al actualizar paso de integración",
    onboardingCompleteError: "Error al completar integración",
    onboardingSkipError: "Error al omitir integración",
    preferencesSaveError: "Error al guardar preferencias",
  },
} as const;

export default messages;
