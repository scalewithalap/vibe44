/**
 * =============================================================================
 * FRONTEND LOCALE — Auth (fr)
 * =============================================================================
 *
 * This module contains translations for authentication flows:
 * - Login/Register/Forgot Password (Auth)
 * - Invite acceptance (Invite)
 *
 * @module locales/frontend/auth/fr
 * =============================================================================
 */

const messages = {
  AuthHeader: {
    forgotPasswordTitle: "Mot de passe oublié",
    forgotPasswordDesc:
      "Entrez votre email pour recevoir un lien de réinitialisation.",
    loginTitle: "Bon retour",
    loginDesc: "Entrez vos identifiants pour accéder à votre compte.",
    resetPasswordTitle: "Réinitialiser le mot de passe",
    resetPasswordDesc: "Entrez votre nouveau mot de passe ci-dessous.",
    signupTitle: "Créez votre compte",
    signupDesc: "Commencez avec votre compte gratuit.",
  },
  Auth: {
    loginTitle: "Bon retour",
    signupTitle: "Créez votre compte",
    forgotPasswordTitle: "Mot de passe oublié",
    resetPasswordTitle: "Réinitialiser le mot de passe",
    emailPlaceholder: "vous@exemple.com",
    passwordLabel: "Mot de passe",
    nameLabel: "Nom complet",
    rememberMe: "Se souvenir de moi",
    forgotPassword: "Mot de passe oublié ?",
    noAccount: "Pas de compte ?",
    hasAccount: "Vous avez déjà un compte ?",
    notOnWaitlist: "Vous n'avez pas demandé à rejoindre la liste d'attente ?",
    applyNow: "Postuler maintenant",
    signupButton: "S'inscrire",
    orContinueWith: "Ou continuer avec",
    google: "Google",
    github: "GitHub",
    discord: "Discord",
    nameLength: "Le nom doit comporter au moins 2 caractères.",
    sessionExpired:
      "Votre session a expiré. Veuillez demander un nouveau lien de réinitialisation.",
    validEmail: "Veuillez entrer une adresse email valide.",
    passwordLength: "Le mot de passe doit comporter au moins 8 caractères.",
    passwordsNoMatch: "Les mots de passe ne correspondent pas",
    twoPasswordsNotMatch: "Les deux mots de passe ne correspondent pas",
    acceptTerms:
      "⚠️ Vous devez accepter les termes & politique de confidentialité.",
    welcomeBack: "Bon retour sur {app_name}",
    welcomeBackUser: "Bon retour, {name} !",
    enterCredentials:
      "Entrez vos identifiants pour accéder à votre espace de travail.",
    signInEmail: "Se connecter avec Email et Mot de passe",
    signInMagic: "Se connecter avec Magic Link",
    signInPasskey: "Se connecter avec Passkey",
    checkEmailMagic: "Vérifiez votre email pour le lien magique !",
    magicLinkError:
      "Veuillez entrer un email valide pour la connexion par lien magique.",
    createAccount: "Créer un compte",
    creatingAccount: "Création du compte...",
    checkEmailConfirm: "Vérifiez votre email pour confirmer votre compte !",
    emailAlreadyInUse:
      "Cet e-mail est déjà enregistré. Veuillez vous connecter ou utiliser un autre e-mail.",
    logInHere: "Connectez-vous ici",
    claimAccess: "Réclamez votre accès",
    getStartedFree:
      "Commencez avec votre compte gratuit. Aucune carte de crédit requise.",
    yourFullName: "Votre Nom Complet",
    yourEmail: "Votre Email",
    createPassword: "Créer un Mot de passe",
    confirmYourPassword: "Confirmez votre Mot de passe",
    bySigningUp: "En vous inscrivant, vous acceptez nos",
    and: "et",
    verifiedTitle: "E-mail Vérifié",
    verifiedDesc:
      "Votre e-mail a été vérifié avec succès. Bienvenue sur notre plateforme !",
    verifiedRedirecting: "Redirection vers la page de connexion...",

    /** Confirm email intermediate page */
    confirmTitle: "Confirmez votre E-mail",
    confirmDesc: "Cliquez sur le bouton ci-dessous pour vérifier votre adresse e-mail.",
    confirmButton: "Confirmer l'E-mail",
    confirmVerifying: "Vérification en cours...",
    confirmSuccess: "E-mail Vérifié !",
    confirmExpired: "Ce lien de vérification a expiré ou est invalide. Veuillez vous inscrire à nouveau.",
    confirmResend: "Retour à l'inscription",
    backToLogin: "Retour à la connexion",
    enterVerifiedEmail:
      "Saisissez votre e-mail vérifié pour recevoir un lien de récupération sécurisé.",
    sendResetLink: "Envoyer le Lien de Réinitialisation",
    emailSent: "L'e-mail a été envoyé !",
    resetLinkSent:
      "L'e-mail avec le lien de réinitialisation de mot de passe a été envoyé !",
    setNewPassword: "Définir un nouveau mot de passe",
    chooseStrongPassword:
      "Choisissez un mot de passe fort pour protéger votre compte.",
    newPassword: "Nouveau Mot de passe",
    confirmPassword: "Confirmer le Mot de passe",
    updatePassword: "Mettre à jour le Mot de passe",
    passwordUpdated: "Mot de passe mis à jour avec succès",
    passwordUpdatedDesc:
      "Votre mot de passe a été mis à jour. Redirection vers la page de connexion...",
    goToLogin: "Aller à la connexion",
    secureWorkspace: "Sécurisez votre",
    workspace: "espace de travail.",
    secureDesc:
      "Définissez un mot de passe robuste pour mieux protéger vos données, agents et clés API.",
    verifying: "Vérification du lien de récupération...",
    invalidLink: "Lien de récupération invalide",
    requestNewLink: "Demander un nouveau lien de récupération",
    shipNextSaaS: "Expédiez votre prochain SaaS",
    minutesWithAI: "en quelques minutes avec l'IA.",
    joinHighGrowth:
      "Rejoignez les développeurs à forte croissance qui construisent la prochaine génération d'applications intelligentes. Votre stack est prêt.",
    launchBigIdea: "Lancez votre prochaine",
    ideaToday: "grande idée aujourd'hui.",
    shipFaster:
      "Tout ce dont vous avez besoin pour expédier des applications IA en quelques jours, pas des mois. Rejoignez le 1% des développeurs les plus rapides.",
    signUpWith: "S'inscrire avec",
    loginWith: "Se connecter avec",
    passkeyFailed: "La connexion Passkey a échoué",
    failedConnect: "Échec de la connexion avec {provider}.",
    mfaTitle: "Vérification en deux étapes",
    mfaDesc:
      "Entrez le code à 6 chiffres de votre application d'authentification pour compléter la connexion.",
    mfaVerify: "Vérifier et Entrer",
    mfaVerifying: "Vérification TOTP...",
    mfaSuccess: "Vérification réussie !",
    mfaInvalid: "Code invalide ! Veuillez réessayer.",
    mfaLocked:
      "Trop de tentatives échouées. Votre session a été verrouillée par sécurité. Veuillez vous reconnecter.",
    mfaUseDifferent: "Utiliser une autre méthode pour se connecter",

    /** Password strength indicator */
    strengthTitle: "Force du mot de passe",
    strengthWeak: "Faible",
    strengthFair: "Moyen",
    strengthGood: "Bon",
    strengthStrong: "Fort",
    passkeyOptionsFailed: "Échec de l'obtention des options d'authentification",
    passkeyVerifyFailed: "Échec de la vérification de l'authentification",
    Testimonials: {
      "0": {
        author: "Sarah Chen",
        role: "Lead Produit chez TechFlow",
        body: "Ce kit de démarrage nous a fait gagner des semaines de développement. Les designs authentifiés et les composants du tableau de bord sont prêts pour la production.",
      },
      "1": {
        author: "Michael Ross",
        role: "Lead Frontend chez Designify",
        body: "L'attention aux détails dans l'interface est incroyable. Les effets de verre et les animations rendent notre application instantanément premium.",
      },
      "2": {
        author: "David Kim",
        role: "Fondateur chez ScaleAI",
        body: "Le modèle d'adaptateur de paiement est brillant. Nous sommes passés de Stripe à LemonSqueezy en quelques minutes sans modifier notre logique métier principale.",
      },
      "3": {
        author: "Emma Watson",
        role: "CTO chez DevScale",
        body: "Enfin un template Next.js qui gère bien l'internationalisation. La configuration i18n s'occupe de tout, du routage aux composants serveur, à la perfection.",
      },
      "4": {
        author: "Alex Rivera",
        role: "Indie Hacker",
        body: "J'ai expédié mon outil IA en un week-end. Les modèles vocaux intégrés et le pipeline RAG étaient exactement ce dont j'avais besoin pour aller vite sur le marché.",
      },
      "5": {
        author: "James Wilson",
        role: "Développeur Senior chez EnterpriseInc",
        body: "L'architecture est incroyablement propre. La séparation des préoccupations entre les domaines, le schéma de base de données fortement typé, et les paramètres de sécurité par défaut sont d'un niveau supérieur.",
      },
    },

    /** Server-side action error messages */
    serverActions: {
      notAuthenticated: "Non authentifié",
      unauthorized: "Non autorisé",
      mfaEnrollError: "Échec du démarrage de l'inscription à la MFA",
      mfaVerifyError: "Échec de la vérification du code MFA",
      mfaStatusError: "Échec de la vérification de l'état de la MFA",
      mfaListError: "Échec de la liste des facteurs MFA",
      mfaUnenrollError: "Échec de la désactivation de la MFA",
      passkeyNameLength: "Le nom doit comporter entre 1 et 100 caractères",
      passkeyNotFound: "Clé d'identification (passkey) introuvable",
      passkeyRenameError: "Échec du renommage de la clé d'identification",
      passkeyDeleteError: "Échec de la suppression de la clé d'identification",
      fetchUserError: "Échec de la récupération des données de l'utilisateur",
      invalidFields: "Champs invalides",
      invalidInput: "Entrée invalide",
      updateProfileError: "Échec de la mise à jour du profil",
      deleteAccountError:
        "Échec de la suppression du compte. Veuillez contacter l'assistance.",
      deleteConfirmation: 'Veuillez taper "DELETE MY ACCOUNT" pour confirmer.',
      onboardingUpdateError: "Échec de la mise à jour de l'étape d'intégration",
      onboardingCompleteError: "Échec de l'achèvement de l'intégration",
      onboardingSkipError: "Échec de l'ignorance de l'intégration",
      preferencesSaveError: "Échec de l'enregistrement des préférences",
      invalidResetLink: "Lien de récupération invalide ou expiré",
      resetPasswordFailed: "Échec de la réinitialisation du mot de passe",
      samePassword:
        "Le nouveau mot de passe doit être différent de votre mot de passe actuel.",
      resetFailed: "Échec de l'envoi de l'e-mail de récupération",
      invalidPhase: "Phase invalide",
      invalidClientData: "Données client invalides",
      challengeExpired: "Défi expiré ou introuvable",
      authVerificationFailed: "Échec de la vérification de l'authentification",
      regVerificationFailed: "Échec de la vérification de l'inscription",
      sessionCreateError: "Échec de la création de la session",
      tokenCreateError: "Échec de la création du jeton de session",
      internalServerError: "Erreur interne du serveur",
      noActiveSession: "Aucune session active",
      fetchAuthUserError:
        "Échec de la récupération de l'utilisateur authentifié",
      fetchProfileError: "Échec de la récupération du profil",
      tooManyAttempts: "Trop de tentatives. Veuillez réessayer plus tard.",
      incorrectPassword: "Mot de passe incorrect",
    },

    /** Callback error messages (shown as banner on /login after redirect) */
    callbackErrors: {
      otp_expired:
        "Votre lien de vérification a expiré ! Veuillez en demander un nouveau.",
      access_denied:
        "L'accès a été refusé ! Veuillez essayer de vous connecter à nouveau.",
      auth_code_error:
        "L'authentification a échoué ! Veuillez essayer de vous connecter à nouveau.",
      email_not_verified:
        "Votre e-mail n'est pas vérifié. Veuillez vérifier votre boîte de réception et confirmer votre e-mail.",
      waitlist_not_approved:
        "Vous êtes sur la liste d'attente ! Nous vous informerons dès que vous serez approuvé.",
    },

    /** Client-side error for Auth page */
    error: "Erreur d'authentification ! Veuillez réessayer.",
  },
} as const;

export default messages;
