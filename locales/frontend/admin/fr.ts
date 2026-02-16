/**
 * =============================================================================
 * FRONTEND LOCALE — Admin (fr)
 * =============================================================================
 *
 * This module contains translations for the super-admin dashboard:
 * - SuperAdmin Dashboard (SuperAdmin)
 * - User Impersonation (Impersonation)
 *
 * @module locales/frontend/admin/fr
 * =============================================================================
 */

const messages = {
  SuperAdmin: {
    dashboard: {
      title: "Tableau de Bord Admin",
      description: "Bienvenue dans la zone d'administration.",
    },
    nav: {
      menu: "Menu Admin",
      posts: "Articles de Blog",
      blogCategories: "Catégories de Blog",
      tickets: "Tickets de Support",
      aiConversations: "Conversations IA",
      stats: "Statistiques Système",
      organizations: "Organisations",
      users: "Utilisateurs",
      legal: "Documents Légaux",
      knowledge: "Base de Connaissances",
      newsletter: "Newsletter",
      dashboard: "Tableau de Bord",
      backToApp: "Retour à l'App",
    },
    blog: {
      title: "Articles de Blog",
      create: "Créer un Article",
      edit: "Modifier l'Article",
      delete: "Supprimer l'Article",
      listTitle: "Gérer les Articles",
      published: "Publié",
      draft: "Brouillon",
      form: {
        title: "Titre",
        slug: "Slug",
        excerpt: "Extrait",
        content: "Contenu",
        coverImage: "Image de Couverture",
        category: "Catégorie",
        author: "Auteur",
        status: "Statut",
        tags: "Tags",
        seoTitle: "Titre SEO",
        seoDesc: "Description SEO",
        save: "Enregistrer l'Article",
        saving: "Enregistrement...",
      },
    },
    categories: {
      title: "Catégories de Blog",
      create: "Créer une Catégorie",
      edit: "Modifier la Catégorie",
      listTitle: "Gérer les Catégories",
      form: {
        name: "Nom",
        slug: "Slug",
        description: "Description",
        save: "Enregistrer la Catégorie",
      },
    },
    tickets: {
      title: "Tickets de Support",
      listTitle: "Tous les Tickets",
      status: {
        open: "Ouvert",
        in_progress: "En cours",
        resolved: "Résolu",
        closed: "Fermé",
      },
      priority: {
        low: "Basse",
        medium: "Moyenne",
        high: "Haute",
        urgent: "Urgente",
      },
      assign: "Assigner",
      reply: "Répondre",
    },
    analytics: {
      title: "Analytiques",
      users: "Utilisateurs Totaux",
      orgs: "Organisations Actives",
      revenue: "Revenu Mensuel",
      tickets: "Tickets Ouverts",
    },
    system: {
      title: "État du Système",
      cpu: "Utilisation CPU",
      memory: "Utilisation Mémoire",
      uptime: "Disponibilité",
      version: "Version App",
    },
    legal: {
      title: "Documents Légaux",
      listTitle: "Gérer les Documents",
      create: "Créer un Document",
      edit: "Modifier le Document",
      type: "Type",
      language: "Langue",
      publishedAt: "Publié le",
      form: {
        title: "Titre",
        slug: "Slug",
        content: "Contenu",
        type: "Type",
        language: "Langue",
        version: "Version",
        isActive: "Est Actif",
        save: "Enregistrer le Document",
      },
      types: {
        privacy: "Politique de Confidentialité",
        terms: "Conditions d'Utilisation",
        cookies: "Politique de Cookies",
        dpa: "Accord de Traitement des Données",
        sla: "Accord de Niveau de Service",
      },
    },
    knowledge: {
      title: "Base de Connaissances",
      articles: "Articles",
      categories: "Catégories",
      createArticle: "Créer un Article",
      createCategory: "Créer une Catégorie",
      form: {
        title: "Titre",
        slug: "Slug",
        content: "Contenu",
        category: "Catégorie",
        isPublic: "Est Public",
        tags: "Mots-clés",
        save: "Enregistrer",
      },
    },
    users: {
      title: "Utilisateurs",
      list: "Liste des Utilisateurs",
      impersonate: "Imiter",
      suspend: "Suspendre",
      activate: "Activer",
      delete: "Supprimer",
      role: "Rôle",
      status: "Statut",
      joined: "Rejoint le",
    },
    organizations: {
      title: "Organisations",
      list: "Liste des Organisations",
      plan: "Plan",
      members: "Membres",
      subscription: "Abonnement",
      verify: "Vérifier",
    },
    newsletter: {
      title: "Newsletter",
      subscribers: "Abonnés",
      campaigns: "Campagnes",
      create: "Créer une Campagne",
      send: "Envoyer",
      history: "Historique",
      stats: {
        sent: "Envoyés",
        opened: "Ouverts",
        clicked: "Cliqués",
      },
    },
    ai: {
      title: "Conversations IA",
      list: "Historique des Chats",
      model: "Modèle",
      tokens: "Jetons",
      cost: "Coût",
      user: "Utilisateur",
      time: "Temps",
      view: "Voir la Conversation",
    },
  },
  Impersonation: {
    banner: "Vous imitez actuellement {email}",
    stop: "Arrêter d'imiter",
    tableAction: "Imiter l'utilisateur",
  },
} as const;

export default messages;
