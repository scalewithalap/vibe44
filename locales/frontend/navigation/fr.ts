/**
 * =============================================================================
 * FRONTEND LOCALE — Navigation (fr)
 * =============================================================================
 *
 * This module contains translations for global navigation elements including:
 * - Top Navigation Bar (Nav)
 * - Sidebar Navigation (Sidebar)
 * - Footer Links (Footer)
 * - Pagination Controls (Pagination)
 * - Command Palette (CommandPalette)
 *
 * @module locales/frontend/navigation/fr
 * =============================================================================
 */

const messages = {
  Sidebar: {
    backToDashboard: "Retour au tableau de bord",
    adminPanel: "Panneau Admin",
    proAccess: "Accès Pro",
    unlockFeatures:
      "Débloquez des fonctionnalités avancées et une utilisation illimitée.",
    upgrade: "Mettre à niveau",
    viewProject: "Voir le projet",
    shareProject: "Partager le projet",
    deleteProject: "Supprimer le projet",
    upgradeToPro: "Passer à Pro",
    account: "Compte",
    billing: "Facturation",
    notifications: "Notifications",
    logout: "Se déconnecter",
  },
  Nav: {
    home: "Accueil",
    homeWhyChooseUs: "Pourquoi nous choisir ?",
    homeProblems: "Quels problèmes résolvons-nous ?",
    homeDx: "Pourquoi les développeurs nous aiment ?",
    homeComparison: "Comparaison des fonctionnalités",
    homeRoi: "Calculateur de ROI",
    pricing: "Tarification",
    blog: "Blog",
    docs: "Docs",
    contact: "Contact",
    apiDocs: "Docs API",
    systemStatus: "État du système",
    dashboard: "Tableau de bord",
    settings: "Paramètres",
    billing: "Facturation",
    admin: "Admin",
    testimonials: "Témoignages",
    faq: "FAQ",
    createAccount: "Créer un compte",
    logIn: "Se connecter",
    getStarted: "Commencer",
    logoAlt: "Logo {company}",
    projects: "Projets",
    analytics: "Analytiques",
    affiliates: "Affiliés",
    organization: "Organisation",
    helpSupport: "Aide & Support",
    overview: "Aperçu",
    transactions: "Transactions",
    goToDashboard: "Aller au tableau de bord",
  },
  Footer: {
    copyright: "© {year} {company}. Tous droits réservés.",
    privacy: "Politique de confidentialité",
    terms: "Conditions d'utilisation",
    cookies: "Politique de cookies",
    product: "Produit",
    company: "Entreprise",
    resources: "Ressources",
    legal: "Légal",
    madeWith: "Fait avec ❤️ par {author}",
    about: "À propos",
    careers: "Carrières",
    changelog: "Journal des modifications",
    features: "Fonctionnalités",
    pricing: "Tarification",
    docs: "Docs",
    blog: "Blog",
    contact: "Contact",
    newsletterTitle: "Restez informé",
    newsletterDesc:
      "Rejoignez notre newsletter pour les dernières mises à jour et conseils exclusifs.",
    emailPlaceholder: "Entrez votre email",
    join: "Rejoindre",
    description:
      "La stack SaaS ultime pour les développeurs modernes. Construisez plus vite, évoluez mieux.",
  },
  Pagination: {
    previous: "Précédent",
    next: "Suivant",
    morePages: "Plus de pages",
    previousLabel: "Aller à la page précédente",
    nextLabel: "Aller à la page suivante",
  },
  CommandPalette: {
    title: "Palette de Commandes",
    description: "Rechercher une commande à exécuter...",
  },
} as const;

export default messages;
