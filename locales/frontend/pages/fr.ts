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
  Settings: {
    title: "Paramètres",
    description:
      "Gérez votre compte, votre sécurité et vos préférences de notification.",
    tabs: {
      profile: "Profil",
      notifications: "Notifications",
      security: "Sécurité",
      developer: "Développeur",
      activity: "Activité",
    },
  },
  NotFound: {
    title: "Page Non Trouvée",
    description: "La page que vous recherchez n'existe pas ou a été déplacée.",
    code: "404",
    goHome: "Accueil",
    goBack: "Retour",
  },
  Docs: {
    searchPlaceholder: "Rechercher dans la documentation...",
    tocTitle: "Sur cette page",
    feedback: "Question ? Donnez-nous votre avis →",
    lastUpdated: "Dernière mise à jour le",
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
      queue: "File d'attente",
      queueDesc: "Travailleurs en arrière-plan",
      security: "Passerelle de Sécurité",
      securityDesc: "Limitation de taux & WAF",
      app: "Serveur d'Applications",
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
    metaTitle: "Contactez-nous",
    metaDescription: "Contactez notre équipe pour du support ou des questions.",
    phone: "+19876543210",
    description:
      "Vous avez une question ou un commentaire ? Nous serions ravis de vous entendre.",
    errorGeneric: "Un problème est survenu. Veuillez réessayer.",
    emailTitle: "Envoyez-nous un email",
    emailDesc: "Notre équipe amicale est là pour vous aider.",
    visitTitle: "Visitez-nous",
    visitDesc: "Venez dire bonjour à nos bureaux.",
    visitAddress: "Adresse du bureau",
    callTitle: "Appelez-nous",
    callDesc: "Lun-Ven de 8h à 17h.",
    nameLabel: "Votre nom",
    messagePlaceholder: "Dites-nous ce que vous pensez...",
    success: "Message envoyé !",
    successDesc: "Merci de nous avoir contactés. Nous vous répondrons bientôt.",
    error: "Erreur lors de l'envoi du message. Veuillez réessayer.",

    sendTitle: "Envoyez-nous un message",
    sendDesc:
      "Vous avez une question ou une proposition ? Remplissez le formulaire ci-dessous.",
    sending: "Envoi...",
    submitting: "Envoi...",
    placeholders: {
      firstName: "Jean",
      lastName: "Dupont",
      phone: "+1 (555) 000-0000",
      subject: "De quoi s'agit-il ?",
      message:
        "Dites-nous ce que vous pensez ou ce que vous avez besoin de savoir...",
    },
    labels: {
      firstName: "Prénom",
      lastName: "Nom de famille",
      phone: "Numéro de téléphone",
      subject: "Sujet",
      message: "Message",
    },
    agreeToTermsLabel: "J'accepte les",
    termsAndConditions: "Conditions d'utilisation",
    privacyPolicy: "Politique de Confidentialité",
    agreeToTermsRequired:
      "Vous devez accepter les Conditions d'utilisation et la Politique de Confidentialité",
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
    title: "Rejoindre la Liste d'Attente",
    description: "Soyez le premier informé de notre lancement.",
    email: "Adresse E-mail",
    emailPlaceholder: "Entrez votre adresse email",
    join: "Rejoindre la Liste",
    joining: "En cours...",
    success: "Vous êtes sur la liste !",
    successDesc: "Nous vous informerons dès notre lancement.",
    addAnother: "Ajouter un autre e-mail",
    errorJoin: "Échec de l'inscription à la liste d'attente",
    errorGeneric: "Un problème est survenu. Veuillez réessayer.",
    joinSuccess: "Vous avez été ajouté à la liste d'attente !",
    waitlistSignupTitle: "Réclamer un accès anticipé",
    waitlistHighlight: "Rejoindre la liste d'attente",
    waitlistSignupDesc:
      "Nous sommes actuellement en version bêta fermée. Rejoignez la liste d'attente et nous vous informerons dès qu'une place se libère.",
    joinHeading: "Rejoindre la liste d'attente",
    joinDescription:
      "Entrez vos coordonnées ci-dessous pour réserver votre place.",
    namePlaceholder: "Votre nom complet",
    joinButton: "Rejoindre la liste d'attente",
    alreadyApproved: "Déjà approuvé ?",
    successHeading: "Vous êtes sur la liste !",
    successDescription:
      "Merci de votre intérêt. Nous vous enverrons un e-mail dès que votre compte sera approuvé.",
    backToHome: "Retour à l'accueil",
  },
  Blog: {
    title: "Blog",
    postNotFound: "Article introuvable",
    description: "Aperçus, tutoriels et mises à jour de l'équipe {company}.",

    metaTitle: "Blog | {company}",
    metaDescription:
      "Informations, tutoriels et mises à jour de l'équipe {company}.",

    backToBlog: "Retour au Blog",
    pill: "Blog",
    heroTitle: "Perspectives et Mises à jour",
    heroDescription:
      "Une collection d'articles triés sur le volet pour les freelances, par des freelances. Des analyses approfondies, des idées et des conseils honnêtes pour naviguer dans le paysage du freelance.",
    searchPlaceholder: "Rechercher des articles...",
    searchLabel: "Rechercher",
    contentsTitle: "Sommaire",
    newsletterTitle: "Abonnez-vous à notre newsletter",
    newsletterDesc:
      "Recevez les dernières nouvelles dans votre boîte de réception.",
    allArticles: "Tous les articles",
    noPostsFound: "Aucun article trouvé correspondant à votre recherche.",
    tocIntro: "Introduction",
    newsletterBadge: "Rejoignez plus de 2k lecteurs",
    tagsTitle: "Étiquettes",
    copyLink: "Copier le lien",
    recommendedTitle: "Recommandé pour vous",
    recommendedDesc: "Découvrez plus d'idées et d'histoires de notre équipe.",
    shareX: "Partager sur X",
    shareLinkedIn: "Partager sur LinkedIn",
    backToTop: "Retour en haut",
    copiedLink: "Lien copié dans le presse-papiers",
  },

  Pagination: {
    pagination: "Pagination",
  },
  Hero: {
    altMockup: "Maquette du produit",
  },
  Legal: {
    title: "Légal",
    description: "Consultez nos politiques légales et conditions.",
  },
} as const;

export default messages;
