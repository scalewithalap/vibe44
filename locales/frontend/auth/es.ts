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
    loginDescription: "Introduce tu correo para acceder a tu cuenta",
    signupTitle: "Crear una cuenta",
    signupDescription: "Introduce tus datos para comenzar",
    emailLabel: "Correo Electrónico",
    passwordLabel: "Contraseña",
    emailPlaceholder: "nombre@ejemplo.com",
    passwordPlaceholder: "••••••••",
    forgotPasswordTitle: "¿Olvidaste tu contraseña?",
    forgotPasswordDescription: "Te enviaremos un enlace de recuperación",
    forgotPassword: "¿Olvidaste tu contraseña?",
    loginButton: "Iniciar Sesión",
    orContinueWith: "O continuar con",

    google: "Google",
    github: "GitHub",
    discord: "Discord",

    noAccount: "¿No tienes cuenta?",
    hasAccount: "¿Ya tienes cuenta?",
    resetPasswordTitle: "Restablecer Contraseña",
    resetPasswordDescription: "Introduce tu nueva contraseña",
    logoAlt: "Logotipo de {app_name}",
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

    validEmail: "Correo electrónico inválido",
    passwordMinLength: "La contraseña debe tener al menos 8 caracteres",
    passwordsDoNotMatch: "Las contraseñas no coinciden",

    // Auth failures
    signInFailed:
      "Error al iniciar sesión. Por favor verifica tus credenciales.",
    signUpFailed: "Error al registrarse. Por favor intenta de nuevo.",
    generic: "Ocurrió un error inesperado",
    sessionExpired:
      "Tu sesión ha expirado. Por favor solicita un nuevo enlace.",

    welcomeBack: "Bienvenido de nuevo",
    enterCredentials:
      "Introduce tus credenciales para acceder a tu espacio de trabajo.",
    signInEmail: "Iniciar sesión con Email y Contraseña",
    signInMagic: "Iniciar sesión con Magic Link",
    signInPasskey: "Iniciar sesión con Passkey",
    checkEmailMagic: "¡Revisa tu correo para el enlace mágico!",
    magicLinkError:
      "Por favor introduce un correo válido para el inicio de sesión con enlace mágico.",
    createAccount: "Crear Cuenta",
    creatingAccount: "Creando Cuenta...",
    checkEmailConfirm: "¡Revisa tu correo para confirmar tu cuenta!",
    logInHere: "Inicia sesión aquí",
    claimAccess: "Reclama tu acceso",
    getStartedFree:
      "Comienza con tu cuenta gratuita. No se requiere tarjeta de crédito.",
    yourFullName: "Tu Nombre Completo",
    yourEmail: "Tu Email",
    createPassword: "Crear una Contraseña",
    confirmYourPassword: "Confirma tu Contraseña",
    bySigningUp: "Al registrarte, aceptas nuestros",
    terms: "Términos de Servicio",
    privacy: "Política de Privacidad",
    and: "y",
    nameLength: "El nombre debe tener al menos 2 caracteres.",
    acceptTerms: "Debes aceptar los términos y condiciones.",
    passwordLength: "La contraseña debe tener al menos 8 caracteres.",
    passwordsNoMatch: "Las contraseñas no coinciden",
    rememberMe: "Recuérdame",
    signupButton: "Registrarse",

    /** Auth Branding */
    shipNextSaaS: "Lanza tu próximo SaaS",
    minutesWithAI: "en minutos con IA.",
    joinHighGrowth:
      "Únete a desarrolladores de alto crecimiento construyendo la próxima generación de apps inteligentes.",
    launchBigIdea: "Lanza tu próxima",
    ideaToday: "gran idea hoy.",
    shipFaster:
      "Todo lo que necesitas para lanzar apps con IA en días, no meses.",
    dontWorry: "No te preocupes,",
    gotYou: "te cubrimos.",
    verifyIdentity:
      "Nos pasa a los mejores. Verificaremos tu identidad y volverás a construir en segundos.",

    /** OAuth */
    signUpWith: "Registrarse con",
    loginWith: "Iniciar sesión con",

    /** MFA */
    mfaTitle: "Verificación en dos pasos",
    mfaDesc:
      "Introduce el código de 6 dígitos de tu aplicación de autenticación.",
    mfaVerify: "Verificar",
    mfaVerifying: "Verificando...",
    mfaSuccess: "¡Verificación exitosa!",
    mfaInvalid: "Código inválido. Inténtalo de nuevo.",
    mfaUseDifferent: "Usar otro método de inicio de sesión",

    /** Password Strength */
    strengthTitle: "Fortaleza de contraseña",
    strengthWeak: "Débil",
    strengthFair: "Normal",
    strengthGood: "Buena",
    strengthStrong: "Fuerte",

    /** Branding Panel 2 */
    brandingTitle: "No te preocupes,",
    brandingHighlight: "te cubrimos.",
    brandingDesc:
      "Nos pasa a los mejores. Verificaremos tu identidad y volverás a construir en segundos.",

    passkeyFailed: "Falló el inicio de sesión con llave de acceso",
    failedConnect: "Error al conectar con {provider}.",
    passkeyOptionsFailed: "Error al obtener opciones de autenticación",
    passkeyVerifyFailed: "Error de verificación de autenticación",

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
    invalidResetLink: "Enlace de restablecimiento inválido o caducado",
    resetPasswordFailed: "Error al restablecer contraseña",
    invalidPhase: "Fase inválida",
    invalidClientData: "Datos de cliente inválidos",
    challengeExpired: "Desafío caducado o no encontrado",
    authVerificationFailed: "Error en verificación de autenticación",
    regVerificationFailed: "Error en verificación de registro",
    sessionCreateError: "Error al crear sesión",
    tokenCreateError: "Error al crear token de sesión",
    internalServerError: "Error interno del servidor",
  },
} as const;

export default messages;
