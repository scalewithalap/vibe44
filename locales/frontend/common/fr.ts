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
    logoAlt: "Logo AgentNative",
  },
  serverErrors: {
    unauthorized: "Non autorisé",
    forbidden: "Interdit : Accès refusé",
    invalidInput: "Entrée invalide",
    notFound: "Non trouvé",
    generic: "Une erreur inattendue s'est produite",
    rateLimit: "Trop de requêtes. Veuillez réessayer plus tard.",
  },
  Sidebar: {
    backToDashboard: "Retour au Tableau de bord",
    adminPanel: "Panneau d'Administration",
    proAccess: "Accès Pro",
    unlockFeatures:
      "Débloquez des fonctionnalités avancées et une utilisation illimitée.",
    upgrade: "Mettre à niveau",
    viewProject: "Voir le Projet",
    shareProject: "Partager le Projet",
    deleteProject: "Supprimer le Projet",
    upgradeToPro: "Passer à Pro",
    account: "Compte",
    billing: "Facturation",
    notifications: "Notifications",
    logout: "Se déconnecter",
  },
  Nav: {
    home: "Accueil",
    features: "Fonctionnalités",
    pricing: "Tarifs",
    blog: "Blog",
    docs: "Documentation",
    contact: "Contact",
    apiDocs: "Documentation API",
    systemStatus: "État du système",
    dashboard: "Tableau de bord",
    settings: "Paramètres",
    billing: "Facturation",
    admin: "Administration",
    testimonials: "Témoignages",
    faq: "Foire aux questions",
    createAccount: "Créer un compte",
    logIn: "Se connecter",
    getStarted: "Commencer",
    logoAlt: "{company} Logo",
    projects: "Projets",
    analytics: "Analytiques",
    affiliates: "Affiliés",
    organization: "Organisation",
    goToDashboard: "Aller au Tableau de bord",
    helpSupport: "Aide et Support",
    overview: "Vue d'ensemble",
    transactions: "Transactions",
  },
  Docs: {
    searchPlaceholder: "Rechercher...",
    tocTitle: "Sur cette page",
    editLink: "Modifier cette page",
    feedback: "Question ? Donnez-nous votre avis →",
    lastUpdated: "Dernière mise à jour le",
  },
  NotFound: {
    title: "Page non trouvée",
    description: "La page que vous cherchez n'existe pas ou a été déplacée.",
    code: "404",
    goHome: "Retour à l'accueil",
    goBack: "Retour",
    dashboard: "Tableau de bord",
  },
  Error: {
    title: "Une erreur est survenue",
    description:
      "Nous avons rencontré une erreur inattendue. Ne vous inquiétez pas, notre équipe a été notifiée.",
    fallback: "Une erreur inattendue s'est produite.",
    errorId: "ID d'erreur : {digest}",
    tryAgain: "Réessayer",
    home: "Accueil",
    report: "Signaler",
    message:
      "Essayez de rafraîchir la page ou de retourner à l'accueil. Si le problème persiste, contactez le support.",
  },
  Footer: {
    copyright: "© {year} {company}. Tous droits réservés.",
    privacy: "Politique de Confidentialité",
    terms: "Conditions d'Utilisation",
    cookies: "Politique de Cookies",
    product: "Produit",
    company: "Entreprise",
    resources: "Ressources",
    legal: "Légal",
    madeWith: "Fait avec ❤️ par {author}",
    about: "À propos",
    careers: "Carrières",
    changelog: "Journal des modifications",
    features: "Fonctionnalités",
    pricing: "Tarifs",
    docs: "Documentation",
    blog: "Blog",
    contact: "Contact",
    newsletterTitle: "Restez informé",
    newsletterDesc:
      "Rejoignez notre newsletter pour les dernières mises à jour et conseils exclusifs.",
    emailPlaceholder: "Entrez votre email",
    join: "S'inscrire",
    description:
      "La pile SaaS ultime pour les développeurs modernes. Construisez plus vite, évoluez mieux.",
  },
  ApiDocs: {
    title: "Documentation API",
    description: "Documentation interactive pour l'API {company}.",
  },
  SystemStatus: {
    title: "Statut du Système | {company}",
    metaDescription:
      "État opérationnel en temps réel des services et dépendances de {company}.",
    metaTitle: "Statut du Système | {company}",
    currentStatus: "État Actuel",
    checking: "Vérification des systèmes...",
    operational: "Tous les systèmes opérationnels",
    degraded: "Performance dégradée",
    critical: "Panne critique du système",
    mainTitle: "État du Système",
    description:
      "Métriques de performance en temps réel et transparence opérationnelle pour tous les services principaux.",
    refresh: "Actualiser l'état",
    updating: "Mise à jour...",
    lastCheck: "Dernière vérification : {time}",
    services: {
      api: "API Gateway",
      apiDesc: "Réseau Edge Global",
      db: "Base de Données Principale",
      dbDesc: "PostgreSQL (Supabase)",
      cache: "Couche de Cache",
      cacheDesc: "Redis (Upstash)",
      payments: "Paiements",
      paymentsDesc: "Traitement des transactions",
      queue: "File d'attente",
      queueDesc: "Workers en arrière-plan",
      security: "Sécurité",
      securityDesc: "Limitation de débit et WAF",
      app: "Serveur d'Application",
      appDesc: "Runtime Next.js",
    },
    incidents: {
      criticalTitle: "Panne Critique du Système",
      criticalDesc:
        "Un ou plusieurs services principaux sont hors ligne. Notre équipe a été notifiée.",
      degradedTitle: "Performance Dégradée Détectée",
      degradedDesc:
        "Certains services connaissent une latence élevée. En cours d'investigation.",
      healthyTitle: "Aucun incident signalé",
      healthyDesc:
        "Tous les systèmes fonctionnent normalement. Aucun temps d'arrêt enregistré ces dernières 24 heures.",
      recent: "Incidents Récents",
    },
    metrics: {
      daysAgo: "il y a 90 jours",
      up: "{hours}h en ligne",
    },
  },
} as const;

export default messages;
