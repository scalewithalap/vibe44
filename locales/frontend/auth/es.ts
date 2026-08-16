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
  AuthHeader: {
    forgotPasswordTitle: "¿Olvidaste tu contraseña?",
    forgotPasswordDesc:
      "Introduce tu correo para recibir un enlace de recuperación.",
    loginTitle: "Bienvenido de nuevo",
    loginDesc: "Introduce tus credenciales para acceder a tu cuenta.",
    resetPasswordTitle: "Restablecer contraseña",
    resetPasswordDesc: "Introduce tu nueva contraseña a continuación.",
    signupTitle: "Crea tu cuenta",
    signupDesc: "Comienza con tu cuenta gratuita.",
  },
  Auth: {
    loginTitle: "Bienvenido de nuevo",
    signupTitle: "Crear una cuenta",
    forgotPasswordTitle: "¿Olvidaste tu contraseña?",
    resetPasswordTitle: "Restablecer Contraseña",
    emailPlaceholder: "nombre@ejemplo.com",
    passwordLabel: "Contraseña",
    nameLabel: "Nombre completo",

    rememberMe: "Recuérdame",
    forgotPassword: "¿Olvidaste tu contraseña?",
    orContinueWith: "O continuar con",

    google: "Google",
    github: "GitHub",
    discord: "Discord",

    noAccount: "¿No tienes cuenta?",
    hasAccount: "¿Ya tienes cuenta?",
    notOnWaitlist: "¿No te has unido a la lista de espera?",
    applyNow: "Solicitar ahora",
    sendResetLink: "Enviar enlace",
    emailSent: "¡El correo electrónico ha sido enviado!",
    resetLinkSent:
      "¡El correo electrónico con el enlace de restablecimiento de contraseña ha sido enviado!",
    backToLogin: "Volver a Iniciar Sesión",
    enterVerifiedEmail:
      "Ingresa tu correo verificado para recibir un enlace de recuperación seguro.",
    setNewPassword: "Establecer Nueva Contraseña",
    chooseStrongPassword:
      "Elige una contraseña fuerte para proteger tu cuenta.",
    newPassword: "Nueva Contraseña",
    confirmPassword: "Confirmar Contraseña",
    updatePassword: "Actualizar Contraseña",
    passwordUpdated: "Contraseña actualizada",
    passwordUpdatedDesc:
      "Tu contraseña ha sido actualizada. Redirigiéndote a la página de inicio de sesión...",
    goToLogin: "Ir a Iniciar Sesión",
    secureWorkspace: "Asegura tu",
    workspace: "espacio de trabajo.",
    secureDesc:
      "Establece una contraseña robusta para proteger mejor tus datos, agentes y claves API.",
    verifying: "Verificando el enlace de recuperación...",
    invalidLink: "Enlace de Recuperación Inválido",
    requestNewLink: "Solicitar Nuevo Enlace de Recuperación",

    validEmail: "Correo electrónico inválido",

    // Auth failures
    sessionExpired:
      "Tu sesión ha expirado. Por favor solicita un nuevo enlace.",

    welcomeBack: "Bienvenido de nuevo a {app_name}",
    welcomeBackUser: "¡Bienvenido de nuevo, {name}!",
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
    emailAlreadyInUse:
      "Este correo electrónico ya está registrado. Intenta iniciar sesión o usa otro correo.",
    logInHere: "Inicia sesión aquí",
    claimAccess: "Reclama tu acceso",
    getStartedFree:
      "Comienza con tu cuenta gratuita. No se requiere tarjeta de crédito.",
    yourFullName: "Tu Nombre Completo",
    yourEmail: "Tu Email",
    createPassword: "Crear una Contraseña",
    confirmYourPassword: "Confirma tu Contraseña",
    bySigningUp: "Al registrarte, aceptas nuestros",
    and: "y",
    verifiedTitle: "Correo Verificado",
    verifiedDesc:
      "Tu correo ha sido verificado exitosamente. ¡Bienvenido a nuestra plataforma!",
    verifiedRedirecting: "Redirigiendo a inicio de sesión...",

    /** Confirm email intermediate page */
    confirmTitle: "Confirma tu Correo",
    confirmDesc: "Haz clic en el botón de abajo para verificar tu dirección de correo.",
    confirmButton: "Confirmar Correo",
    confirmVerifying: "Verificando...",
    confirmSuccess: "¡Correo Verificado!",
    confirmExpired: "Este enlace de verificación ha expirado o es inválido. Por favor regístrate de nuevo.",
    confirmResend: "Volver al Registro",
    nameLength: "El nombre debe tener al menos 2 caracteres.",
    acceptTerms: "⚠️ Debes aceptar los términos y política de privacidad.",
    passwordLength: "La contraseña debe tener al menos 8 caracteres.",
    passwordsNoMatch: "Las contraseñas no coinciden",
    twoPasswordsNotMatch: "Las dos contraseñas no coinciden",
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

    /** OAuth */
    signUpWith: "Registrarse con",
    loginWith: "Iniciar sesión con",

    /** MFA */
    mfaTitle: "Verificación en dos pasos",
    mfaDesc:
      "Introduce el código de 6 dígitos de tu aplicación de autenticación.",
    mfaVerify: "Verificar y Entrar",
    mfaVerifying: "Verificando TOTP...",
    mfaSuccess: "¡Verificación exitosa!",
    mfaInvalid: "Código inválido. ¡Inténtalo de nuevo!",
    mfaLocked:
      "Demasiados intentos fallidos. Tu sesión ha sido bloqueada por seguridad. Inicia sesión de nuevo.",
    mfaUseDifferent: "Usar otro método para iniciar sesión",

    /** Password Strength */
    strengthTitle: "Fortaleza de contraseña",
    strengthWeak: "Débil",
    strengthFair: "Normal",
    strengthGood: "Buena",
    strengthStrong: "Fuerte",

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
        author: "David Kim",
        role: "Founder at ScaleAI",
        body: "El patrón del adaptador de pagos es brillante. Cambiamos de Stripe a LemonSqueezy en minutos sin alterar nuestra lógica de negocio principal.",
      },
      "3": {
        author: "Emma Watson",
        role: "CTO at DevScale",
        body: "Por fin, una plantilla de Next.js que implementa la internacionalización correctamente. La configuración i18n maneja todo desde rutas hasta server components perfectamente.",
      },
      "4": {
        author: "Alex Rivera",
        role: "Indie Hacker",
        body: "Lancé mi herramienta de IA en un fin de semana. Los modelos de voz integrados y el pipeline RAG son exactamente lo que necesitaba para llegar rápido al mercado.",
      },
      "5": {
        author: "James Wilson",
        role: "Senior Dev at EnterpriseInc",
        body: "La arquitectura es increíblemente limpia. La separación de responsabilidades, el esquema de base de datos fuertemente tipado y los valores predeterminados de seguridad son de primer nivel.",
      },
    },

    /** Server-side action error messages */
    serverActions: {
      notAuthenticated: "No autenticado",
      unauthorized: "No autorizado",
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
      invalidFields: "Campos inválidos",
      invalidInput: "Entrada inválida",
      updateProfileError: "Error al actualizar perfil",
      deleteAccountError:
        "Error al eliminar cuenta. Por favor contacta soporte.",
      deleteConfirmation:
        'Por favor escribe "DELETE MY ACCOUNT" para confirmar.',
      onboardingUpdateError: "Error al actualizar paso de integración",
      onboardingCompleteError: "Error al completar integración",
      onboardingSkipError: "Error al omitir integración",
      preferencesSaveError: "Error al guardar preferencias",
      invalidResetLink: "Enlace de restablecimiento inválido o caducado",
      resetPasswordFailed: "Error al restablecer contraseña",
      samePassword:
        "La nueva contraseña debe ser diferente a tu contraseña actual.",
      resetFailed: "Fallo al enviar el correo de recuperación",
      invalidPhase: "Fase inválida",
      invalidClientData: "Datos de cliente inválidos",
      challengeExpired: "Desafío caducado o no encontrado",
      authVerificationFailed: "Error en verificación de autenticación",
      regVerificationFailed: "Error en verificación de registro",
      sessionCreateError: "Error al crear sesión",
      tokenCreateError: "Error al crear token de sesión",
      internalServerError: "Error interno del servidor",
      noActiveSession: "No hay sesión activa",
      fetchAuthUserError: "Fallo al obtener el usuario autenticado",
      fetchProfileError: "Fallo al obtener el perfil",
      tooManyAttempts: "Demasiados intentos. Por favor, inténtelo más tarde.",
      incorrectPassword: "Contraseña incorrecta",
    },

    /** Callback error messages (shown as banner on /login after redirect) */
    callbackErrors: {
      otp_expired: "¡Tu enlace de verificación ha expirado! Por favor solicita uno nuevo.",
      access_denied: "¡El acceso fue denegado! Por favor intenta iniciar sesión de nuevo.",
      auth_code_error: "¡La autenticación falló! Por favor intenta iniciar sesión de nuevo.",
      email_not_verified: "Tu correo no está verificado. Revisa tu bandeja de entrada y confirma tu correo.",
      waitlist_not_approved: "¡Estás en la lista de espera! Te notificaremos cuando seas aprobado.",
    },

    /** Client-side error for Auth page */
    error: "¡Error de autenticación! Por favor, inténtalo de nuevo.",
  },
} as const;

export default messages;
