/**
 * =============================================================================
 * FRONTEND LOCALE — Common (fr)
 * =============================================================================
 *
 * This module contains shared translations used across the application:
 * - Common actions (buttons, labels)
 * - Navigation elements (Sidebar, Navbar)
 * - Documentation UI (Docs)
 * - Error pages (NotFound, Error)
 * - Site structure (Footer)
 * - System pages (ApiDocs, SystemStatus)
 *
 * @module locales/frontend/common/fr
 * =============================================================================
 */

const messages = {
  Common: {
    getStarted: "Commencer",
    learnMore: "En savoir plus",
    signUp: "S'inscrire",
    logIn: "Se connecter",
    logOut: "Se déconnecter",
    submit: "Envoyer",
    cancel: "Annuler",
    save: "Enregistrer",
    delete: "Supprimer",
    edit: "Modifier",
    close: "Fermer",
    back: "Retour",
    next: "Suivant",
    copyCode: "Copier le code",
    loading: "Chargement...",
    error: "Une erreur est survenue",
    success: "Succès !",
    tryAgain: "Réessayer",
    viewAll: "Tout voir",
    readMore: "Lire la suite",
    comingSoon: "Bientôt disponible",
    or: "ou",
    logoAlt: "Logo {app_name}",
  },
  serverErrors: {
    unauthorized: "Non autorisé",
    forbidden: "Interdit : Accès refusé",
    invalidInput: "Entrée invalide",
    notFound: "Non trouvé",
    generic: "Une erreur inattendue s'est produite",
    rateLimit: "Trop de requêtes. Veuillez réessayer plus tard.",
  },
  Error: {
    title: "Erreur du Tableau de Bord",
    description:
      "Nous n'avons pas pu charger cette section de votre tableau de bord.",
    fallback: "Une erreur inattendue s'est produite.",
    tryAgain: "Réessayer",
  },
} as const;

export default messages;
