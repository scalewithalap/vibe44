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
    logout: "Se déconnecter",
    Nav: {
      overview: "Aperçu",
      helpSupport: "Aide et Support",
      myTickets: "Mes Tickets",
      docs: "Documentos",
    },
  },
  Nav: {
    homeWhyChooseUs: "Pourquoi nous choisir ?",
    homeProblems: "Quels problèmes résolvons-nous ?",
    homeDx: "Pourquoi les développeurs nous aiment ?",
    homeComparison: "Comparaison des fonctionnalités",
    homeRoi: "Calculateur de ROI",
    pricing: "Tarification",
    docs: "Docs",
    contact: "Contact",
    testimonials: "Témoignages",
    createAccount: "Créer un compte",
    logoAlt: "Logo {company}",
    helpSupport: "Aide & Support",
    overview: "Aperçu",
    toggleMenu: "Basculer le menu de navigation",
    openMenu: "Ouvrir le menu de navigation",
    closeMenu: "Fermer le menu de navigation",
  },
  Footer: {
    copyright: "Droit d'auteur © {year} {company}. Tous droits réservés.",
    legal: "Légal",
    about: "À propos",
    systemStatus: "État du système",
    features: "Fonctionnalités",
    pricing: "Tarification",
    docs: "Docs",
    contact: "Contact",
    newsletterTitle: "Restez informé",
    newsletterDesc:
      "Rejoignez notre newsletter pour les dernières mises à jour et conseils exclusifs.",
    join: "Rejoindre",
    description:
      "La stack SaaS ultime pour les développeurs modernes. Construisez plus vite, évoluez mieux.",
  },
  Pagination: {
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
