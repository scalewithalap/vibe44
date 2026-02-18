/**
 * =============================================================================
 * FRONTEND LOCALE — Pages (fr)
 * =============================================================================
 *
 * This module contains translations for specific public pages:
 * - Contact Page (Contact)
 * - Waitlist Page (Waitlist)
 * - Blog Pages (Blog)
 *
 * @module locales/frontend/pages/fr
 * =============================================================================
 */

const messages = {
  NotFound: {
    title: "Page Non Trouvée",
    description: "La page que vous recherchez n'existe pas ou a été déplacée.",
    code: "404",
    goHome: "Accueil",
    goBack: "Retour",
    dashboard: "Tableau de Bord",
  },
  Docs: {
    searchPlaceholder: "Rechercher dans la documentation...",
    tocTitle: "Sur cette page",
    editLink: "Modifier cette page",
    feedback: "Question ? Donnez-nous votre avis →",
    lastUpdated: "Dernière mise à jour le",
  },
  ApiDocs: {
    title: "Documentation API",
    description: "Documentation interactive pour l'API de {company}.",
  },
  SystemStatus: {
    title: "État du Système | {company}",
    metaDescription:
      "État opérationnel en temps réel pour tous les services et dépendances de {company}.",
    metaTitle: "État du Système | {company}",
    currentStatus: "État Actuel",
    checking: "Vérification des Systèmes...",
    operational: "Tous les systèmes opérationnels",
    degraded: "Panne partielle du système",
    critical: "Défaillance critique du système",
    mainTitle: "État du Système",
    description:
      "Métriques de performance en temps réel et transparence opérationnelle pour tous les services principaux.",
    refresh: "Actualiser l'État",
    updating: "Mise à jour...",
    lastCheck: "Dernière vérification : {time}",
    services: {
      api: "Passerelle API",
      apiDesc: "Réseau Edge Global",
      db: "Base de Données Primaire",
      dbDesc: "PostgreSQL (Supabase)",
      cache: "Couche de Cache",
      cacheDesc: "Redis (Upstash)",
      payments: "Paiements",
      paymentsDesc: "Traitement des transactions",
      queue: "File d'Attente",
      queueDesc: "Travailleurs en arrière-plan",
      security: "Sécurité",
      securityDesc: "Limitation de débit & WAF",
      app: "Serveur d'Application",
      appDesc: "Runtime Next.js",
    },
    incidents: {
      criticalTitle: "Défaillance Critique du Système",
      criticalDesc:
        "Un ou plusieurs services principaux subissent des temps d'arrêt. Notre équipe a été alertée.",
      degradedTitle: "Dégradation de Performance Détectée",
      degradedDesc:
        "Certains services subissent une latence élevée. Enquête en cours.",
      healthyTitle: "Aucun incident signalé",
      healthyDesc:
        "Tous les systèmes fonctionnent normalement. Aucun temps d'arrêt enregistré au cours des dernières 24 heures.",
      recent: "Incidents Récents",
    },
    metrics: {
      daysAgo: "il y a 90 jours",
      up: "{hours}h de dispo",
    },
  },
  Invite: {
    title: "Invitation Invalide",
    description: "Ce lien d'invitation est invalide ou a expiré.",
  },

  Contact: {
    title: "Contactez-nous",
    metaTitle: "Contactez-nous | {company}",
    metaDescription: "Contactez notre équipe pour du support ou des demandes.",
    description:
      "Vous avez une question ou un commentaire ? Nous aimerions vous entendre.",
    emailTitle: "Envoyez-nous un email",
    emailDesc: "Notre équipe amicale est là pour vous aider.",
    visitTitle: "Visitez-nous",
    visitDesc: "Venez dire bonjour à nos bureaux.",
    visitAddress: "100 Smith Street<br />Collingwood VIC 3066 AU",
    callTitle: "Appelez-nous",
    callDesc: "Lun-Ven de 8h à 17h.",
    nameLabel: "Votre nom",
    namePlaceholder: "Jean Dupont",
    emailLabel: "Email",
    emailPlaceholder: "vous@exemple.com",
    subjectLabel: "Sujet",
    subjectPlaceholder: "De quoi s'agit-il ?",
    messagePlaceholder: "Dites-nous ce que vous pensez...",
    submit: "Envoyer le message",
    success: "Message envoyé !",
    successDesc: "Merci de nous avoir contactés. Nous vous répondrons bientôt.",
    error: "Erreur lors de l'envoi du message. Veuillez réessayer.",
    errorGeneric: "Une erreur inattendue s'est produite. Veuillez réessayer.",
    sendTitle: "Envoyez-nous un message",
    sendDesc:
      "Vous avez une question ou une proposition ? Remplissez le formulaire ci-dessous.",
    sending: "Envoi...",
    submitting: "Envoi...",
    placeholders: {
      name: "Jean Dupont",
      firstName: "Jean",
      lastName: "Dupont",
      email: "jean@exemple.com",
      phone: "+1 (555) 000-0000",
      subject: "De quoi s'agit-il ?",
      message:
        "Dites-nous ce que vous pensez ou ce que vous avez besoin de savoir...",
    },
    messageLabel: "Message",
    labels: {
      name: "Nom",
      firstName: "Prénom",
      lastName: "Nom",
      email: "E-mail",
      phone: "Numéro de téléphone",
      subject: "Sujet",
      message: "Message",
    },
    agreeToTermsLabel: "J'accepte les",
    termsAndConditions: "Conditions Générales",
    agreeToTermsRequired: "Vous devez accepter les Conditions Générales",
    contactUsVia: "Contactez-nous via",
    servicesTitle: "Avec nos services, vous pouvez",
    services: {
      "0": "Améliorer l'utilisabilité de votre produit",
      "1": "Engager les utilisateurs à un niveau supérieur et surpasser vos concurrents",
      "2": "Réduire le temps d'intégration et améliorer les ventes",
      "3": "Équilibrer les besoins des utilisateurs avec vos objectifs commerciaux",
    },
    addresses: {
      usa: {
        country: "USA",
        line1: "280 W, 17th street",
        line2: "4th floor, Flat no: 407",
        line3: "New York, NY 10011",
      },
      india: {
        country: "Inde",
        line1: "508, 5th floor, B-wing",
        line2: "Lodha I-think Techno Campus",
        line3: "Kolshet Road, Thane West",
      },
    },
  },
  Waitlist: {
    title: "Rejoindre la liste d'attente",
    description: "Soyez le premier informé lors de notre lancement.",
    emailPlaceholder: "Entrez votre email",
    join: "Rejoindre la liste",
    joining: "Inscription...",
    success: "Vous êtes sur la liste !",
    successDesc: "Nous vous informerons dès le lancement.",
    addAnother: "Ajouter un autre email",
    errorJoin: "Erreur lors de l'inscription",
    errorGeneric: "Une erreur inattendue s'est produite. Veuillez réessayer.",
  },
  Blog: {
    title: "Blog",
    description:
      "Informations, tutoriels et mises à jour de l'équipe {company}.",
    noPosts: "Aucun article trouvé. Revenez bientôt !",
    readMore: "Lire la suite",
    back: "Retour au Blog",
    metaTitle: "Blog | {company}",
    metaDescription:
      "Informations, tutoriels et mises à jour de l'équipe {company}.",
    postNotFound: "Article non trouvé",
    backToBlog: "Retour au Blog",
    pill: "Blog",
    heroTitle: "Perspectives et Mises à jour",
    heroDescription:
      "Une collection d'articles triés sur le volet pour les freelances, par des freelances. Des analyses approfondies, des idées et des conseils honnêtes pour naviguer dans le paysage du freelance.",
    allArticles: "Tous les Articles",
    allArticlesDesc:
      "Trouvez ou listez des outils qui aideront les designers à construire pour durer. Simplifiez la conception avec notre bibliothèque complète et soigneusement vérifiée dès le début.",
    spotlight: "En vedette",
    productUpdates: "Mises à jour produit",
    company: "Entreprise",
    productivity: "Productivité",
    searchPlaceholder: "Rechercher des articles...",
    noPostsFound: "Aucun article trouvé correspondant à votre recherche.",
  },
  Error: {
    title: "Quelque chose s'est mal passé",
    description:
      "Nous avons rencontré une erreur inattendue. Ne vous inquiétez pas, notre équipe a été notifiée.",
    errorId: "ID d'Erreur : {digest}",
    tryAgain: "Réessayer",
    home: "Accueil",
    report: "Signaler",
    message:
      "Essayez d'actualiser la page ou de retourner à l'accueil. Si le problème persiste, contactez le support.",
  },
} as const;

export default messages;
