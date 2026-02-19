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
  Auth: {
    loginTitle: "Bon retour",
    loginDescription: "Connectez-vous à votre compte",
    signupTitle: "Créez votre compte",
    signupDescription: "Commencez votre voyage aujourd'hui",
    forgotPasswordTitle: "Mot de passe oublié",
    forgotPasswordDescription:
      "Nous vous enverrons un lien de réinitialisation",
    resetPasswordTitle: "Réinitialiser le mot de passe",
    resetPasswordDescription: "Entrez votre nouveau mot de passe",
    logoAlt: "Logo {app_name}",
    emailLabel: "Email",
    emailPlaceholder: "vous@exemple.com",
    passwordLabel: "Mot de passe",
    passwordPlaceholder: "Entrez votre mot de passe",
    confirmPasswordLabel: "Confirmer le mot de passe",
    confirmPasswordPlaceholder: "Confirmez votre mot de passe",
    nameLabel: "Nom complet",
    namePlaceholder: "Jean Dupont",
    rememberMe: "Se souvenir de moi",
    forgotPassword: "Mot de passe oublié ?",
    noAccount: "Pas de compte ?",
    hasAccount: "Vous avez déjà un compte ?",
    loginButton: "Se connecter",
    signupButton: "S'inscrire",
    resetButton: "Envoyer le lien",
    newPasswordButton: "Définir le nouveau mot de passe",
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
    acceptTerms: "Vous devez accepter les conditions générales.",
    welcomeBack: "Bon retour",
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
    logInHere: "Connectez-vous ici",
    claimAccess: "Réclamez votre accès",
    getStartedFree:
      "Commencez avec votre compte gratuit. Aucune carte de crédit requise.",
    yourFullName: "Votre Nom Complet",
    yourEmail: "Votre Email",
    createPassword: "Créer un Mot de passe",
    confirmYourPassword: "Confirmez votre Mot de passe",
    bySigningUp: "En vous inscrivant, vous acceptez nos",
    terms: "Conditions d'Utilisation",
    privacy: "Politique de Confidentialité",
    and: "et",
    backToLogin: "Retour à la connexion",
    enterVerifiedEmail:
      "Entrez votre email vérifié pour recevoir un lien de récupération sécurisé.",
    sendResetLink: "Envoyer le Lien de Réinitialisation",
    emailSent: "E-mail envoyé",
    resetLinkSent: "Lien de Réinitialisation Envoyé",
    checkEmailReset:
      "Vérifiez votre email pour les instructions de réinitialisation.",
    setNewPassword: "Définir un Nouveau Mot de passe",
    chooseStrongPassword:
      "Choisissez un mot de passe fort pour protéger votre compte.",
    newPassword: "Nouveau Mot de passe",
    confirmPassword: "Confirmer le Mot de passe",
    updatePassword: "Mettre à jour le Mot de passe",
    passwordUpdated: "Mot de passe mis à jour avec succès",
    allSet: "C'est tout bon !",
    passwordUpdatedDesc:
      "Votre mot de passe a été mis à jour. Redirection vers la page de connexion...",
    goToLogin: "Aller à la Connexion",
    secureWorkspace: "Sécurisez votre",
    workspace: "espace de travail.",
    secureDesc:
      "Définissez un mot de passe robuste pour mieux protéger vos données, agents et clés API.",
    verifying: "Vérification du lien de réinitialisation...",
    invalidLink: "Lien de Réinitialisation Invalide",
    requestNewLink: "Demander un Nouveau Lien",
    shipNextSaaS: "Expédiez votre prochain SaaS",
    minutesWithAI: "en quelques minutes avec l'IA.",
    joinHighGrowth:
      "Rejoignez les développeurs à forte croissance qui construisent la prochaine génération d'applications intelligentes. Votre stack est prêt.",
    launchBigIdea: "Lancez votre prochaine",
    ideaToday: "grande idée aujourd'hui.",
    shipFaster:
      "Tout ce dont vous avez besoin pour expédier des applications IA en quelques jours, pas des mois. Rejoignez le 1% des développeurs les plus rapides.",
    dontWorry: "Ne vous inquiétez pas,",
    gotYou: "on gère.",
    verifyIdentity:
      "Cela arrive aux meilleurs. Nous vérifierons votre identité et vous ramènerons à la construction en quelques secondes.",
    signUpWith: "S'inscrire avec",
    loginWith: "Se connecter avec",
    passkeyFailed: "La connexion Passkey a échoué",
    failedConnect: "Échec de la connexion avec {provider}.",
    mfaTitle: "Vérification en deux étapes",
    mfaDesc:
      "Entrez le code à 6 chiffres de votre application d'authentification pour compléter la connexion.",
    mfaVerify: "Vérifier",
    mfaVerifying: "Vérification...",
    mfaSuccess: "Vérification réussie !",
    mfaInvalid: "Code invalide. Veuillez réessayer.",
    mfaUseDifferent: "Utiliser une autre méthode de connexion",
    strengthTitle: "Force du mot de passe",
    strengthWeak: "Faible",
    strengthFair: "Moyen",
    strengthGood: "Bon",
    strengthStrong: "Fort",
    brandingTitle: "Ne vous inquiétez pas,",
    brandingHighlight: "on gère.",
    brandingDesc:
      "Cela arrive aux meilleurs. Nous vérifierons votre identité et vous ramènerons à la construction en quelques secondes.",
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
        author: "Jessica Wu",
        role: "Fondatrice chez ScaleAI",
        body: "Enfin un starter Next.js qui inclut vraiment tout ce dont vous avez besoin. Les intégrations d'authentification et de paiement sont impeccables.",
      },
      "3": {
        author: "David Park",
        role: "CTO chez DevScale",
        body: "L'intégration API était parfaite. Nous avons migré toute notre base d'utilisateurs en moins de 4 heures. C'est rare de voir une telle qualité de code.",
      },
      "4": {
        author: "Elena Rodriguez",
        role: "Indie Hacker",
        body: "Le meilleur investissement pour mon SaaS. Le système de styles vaut à lui seul le prix. J'ai lancé deux projets en un seul week-end.",
      },
      "5": {
        author: "James Wilson",
        role: "Senior Dev chez EnterpriseInc",
        body: "La qualité du code est de premier ordre. Entièrement typé, architecture propre et facile à étendre. C'est maintenant notre standard interne.",
      },
    },
  },

  serverActions: {
    notAuthenticated: "Non authentifié",
    mfaEnrollError: "Échec du démarrage de l'inscription MFA",
    mfaVerifyError: "Échec de la vérification du code MFA",
    mfaStatusError: "Échec de la vérification du statut MFA",
    mfaListError: "Échec de la liste des facteurs MFA",
    mfaUnenrollError: "Échec de la désactivation de MFA",
    passkeyNameLength: "Le nom doit comporter entre 1 et 100 caractères",
    passkeyNotFound: "Passkey introuvable",
    passkeyRenameError: "Échec du renommage de la passkey",
    passkeyDeleteError: "Échec de la suppression de la passkey",
    fetchUserError: "Échec de la récupération des données utilisateur",
    unauthorized: "Non autorisé",
    invalidInput: "Entrée invalide",
    invalidFields: "Champs invalides",
    updateProfileError: "Échec de la mise à jour du profil",
    deleteAccountError:
      "Échec de la suppression du compte. Veuillez contacter le support.",
    deleteConfirmation: 'Veuillez taper "DELETE MY ACCOUNT" pour confirmer.',
    onboardingUpdateError: "Échec de la mise à jour de l'étape d'intégration",
    onboardingCompleteError: "Échec de l'achèvement de l'intégration",
    onboardingSkipError: "Échec du passage de l'intégration",
    preferencesSaveError: "Échec de l'enregistrement des préférences",
    invalidResetLink: "Lien de réinitialisation invalide ou expiré",
    resetPasswordFailed: "Échec de la réinitialisation du mot de passe",
    invalidPhase: "Phase invalide",
    invalidClientData: "Données client invalides",
    challengeExpired: "Défi expiré ou introuvable",
    authVerificationFailed: "Échec de la vérification de l'authentification",
    regVerificationFailed: "Échec de la vérification de l'inscription",
    sessionCreateError: "Échec de la création de la session",
    tokenCreateError: "Échec de la création du jeton de session",
    internalServerError: "Erreur interne du serveur",
  },
} as const;

export default messages;
