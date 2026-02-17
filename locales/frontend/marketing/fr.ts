/**
 * =============================================================================
 * FRONTEND LOCALE — Marketing (fr)
 * =============================================================================
 *
 * This module contains translations for marketing pages and components:
 * - Hero Section (Hero)
 * - Landing Page Elements (LandingPage)
 * - Features Grid (Features)
 * - Pricing Tables (Pricing)
 * - ROI Calculator (Roi)
 * - Feature Comparison (Comparison)
 * - FAQ Section (FAQ)
 *
 * @module locales/frontend/marketing/fr
 * =============================================================================
 */

const messages = {
  Hero: {
    pill: "Bienvenue sur {company}",
    title: "La plateforme d'entreprise pour",
    titleHighlight: "créer des SaaS d'Agents IA.",
    description:
      "Arrêtez de lutter avec les intégrations. {company} fournit l'auth, les paiements et l'UI préconstruits pour lancer vos agents IA à toute vitesse.",
    primaryCta: "Commencer à construire",
    trustedBy: "Approuvé par +500 Fondateurs",
    altUser: "Utilisateur",
  },
  LandingPage: {
    bentoTitle: "Tout ce dont vous avez besoin",
    bentoDescription: "Un kit complet pour les applications SaaS modernes.",
    BentoItems: {
      analyticsTitle: "Tableau de Bord Analytique",
      analyticsDesc:
        "Informations en temps réel sur le comportement des utilisateurs et les revenus.",
      edgeTitle: "Réseau Edge Global",
      edgeDesc: "Déployez votre application dans +100 régions en un clic.",
      authTitle: "Authentification Sécurisée",
      authDesc: "Sécurité d'entreprise avec support SSO et MFA.",
      dbTitle: "Gestion de Base de Données",
      dbDesc: "ORM typé avec migrations et sauvegardes automatiques.",
      apiTitle: "API Instantanée",
      apiDesc:
        "Endpoints API générés automatiquement pour tous vos modèles de données.",
      cmsTitle: "Gestion de Contenu",
      cmsDesc: "Système de blog et documentation intégré utilisant MDX.",
      scheduleTitle: "Planification Intelligente",
      scheduleDesc: "Intégrez calendriers et réservations sans effort.",
    },
    problemTitle: "Arrêtez de réinventer la roue",
    problemDescription:
      "Vous construisez les mêmes 10 fonctionnalités pour chaque projet. Ça suffit.",
    painIntegration: "Enfer des intégrations",
    painIntegrationDesc:
      "Des semaines à lutter avec les webhooks Stripe, l'auth Supabase et les fournisseurs d'email au lieu de construire votre produit.",
    painDesign: "Fatigue de conception",
    painDesignDesc:
      "Des heures à ajuster les variables CSS et les configurations de mode sombre pour finir avec un site médiocre.",
    painSecurity: "Anxiété de sécurité",
    painSecurityDesc:
      "S'inquiéter des politiques RLS, de la protection des routes API et des sauvegardes BD.",
    devTitle: "Les développeurs l'adorent",
    devDescription:
      "Code propre et typé, un plaisir à utiliser. Pas d'abstractions cachées.",
    devTypeSafe: "Base de données typée",
    devTypeSafeDesc:
      "Nous utilisons Drizzle ORM pour une sécurité de type complète de la base de données au frontend.",
    waitlistCta: "Rejoindre la liste d'attente",
    roiTitle: "Calculez votre ROI",
    roiDescription: "Découvrez combien de temps et d'argent vous économisez.",
    comparisonTitle: "Ne partez pas de zéro",
    comparisonDescription:
      "Pourquoi le construire vous-même quand vous pouvez commencer à la ligne d'arrivée ?",
    comparisonCompetitor: "Partir de zéro",
    testimonialsTitle: "Aimé par les Fondateurs",
    testimonialsDescription: "Voici ce que les gens disent du stack.",
    items: {
      "0": {
        body: "Cette plateforme a complètement transformé notre gestion des flux. Les gains d'efficacité ont été immédiats.",
        author: "Sarah Chen",
        role: "Lead Produit chez TechFlow",
      },
      "1": {
        body: "Le système de design est tout simplement de classe mondiale. Il nous a permis de lancer notre MVP en un temps record.",
        author: "Michael Ross",
        role: "Fondateur, Designify",
      },
      "2": {
        body: "L'évolutivité était notre principale préoccupation, mais ce stack a géré notre croissance x10 sans aucun problème.",
        author: "Elena Rodriguez",
        role: "Directeur Technique, ScaleUp Inc.",
      },
      "3": {
        body: "Chaque composant est parfait au pixel près. Nous avons économisé des mois de développement en commençant avec cette base.",
        author: "Jack Wilson",
        role: "Responsable Ingénierie Senior, Vercel",
      },
      "4": {
        body: "La documentation est claire et le support communautaire exceptionnel. Rare de trouver un kit de démarrage aussi poli.",
        author: "Jill Dave",
        role: "Architecte Frontend, Stripe",
      },
      "5": {
        body: "De l'authentification aux paiements, tout est préconfiguré parfaitement. C'est le standard or pour le développement web moderne.",
        author: "Alap Putatunda",
        role: "Développeur Full Stack, Freelance",
      },
      "6": {
        body: "J'étais sceptique au début, mais les métriques de performance parlent d'elles-mêmes. Nos scores lighthouse sont constamment 100/100.",
        author: "Jane Smith",
        role: "Développeur Principal, Shopify",
      },
      "7": {
        body: "L'intégration avec les services IA est transparente. Nous avons construit un agent sophistiqué en quelques jours.",
        author: "Jenny Wilson",
        role: "Chercheur IA, OpenAI",
      },
      "8": {
        body: "Ce n'est pas juste du code; c'est une éducation aux meilleures pratiques. J'ai beaucoup appris rien qu'en étudiant le stack.",
        author: "James Kim",
        role: "Ingénieur Logiciel, Google",
      },
    },
    ctaTitle: "Prêt à lancer ?",
    ctaDescription:
      "Obtenez un accès à vie au modèle configuré et commencez à construire aujourd'hui.",
    ctaCta: "Commencer maintenant",
  },
  Waitlist: {
    success: "Vous avez été ajouté à la liste d'attente !",
    alreadyJoined: "Vous êtes déjà sur la liste d'attente.",
    error: "Échec de l'inscription à la liste d'attente. Veuillez réessayer.",
    invalidEmail: "Adresse email invalide",
    emailPlaceholder: "Entrez votre adresse email",
    join: "Rejoindre la liste d'attente",
    subscribers: "{count} personnes en attente",
  },
  Features: {
    nextjs: "Next.js 16 + React 19",
    auth: "Authentification préconfigurée",
    payments: "Intégration Stripe/Polar",
    database: "Schéma de base de données (Drizzle)",
    marketing: "Composants marketing",
    updates: "Mises à jour à vie",
  },
  Contact: {
    metaTitle: "Contactez-nous",
    metaDescription:
      "Contactez notre équipe pour le support, les ventes ou les questions générales.",
    phone: "+19876543210",
  },
  Pricing: {
    metaTitle: "Tarifs",
    metaDescription:
      "Tarification simple et transparente. Commencez gratuitement et évoluez au fur et à mesure de votre croissance.",
    title: "Tarifs simples et transparents",
    description:
      "Choisissez le plan qui correspond à vos besoins. Pas de frais cachés.",
    monthly: "Mensuel",
    yearly: "Annuel",
    lifetime: "À vie",
    perMonth: "/mois",
    perYear: "/an",
    oneTime: "paiement unique",
    free: "Gratuit",
    popular: "Le plus populaire",
    getStarted: "Commencer",
    currentPlan: "Plan actuel",
    upgrade: "Mettre à niveau",
    savePercent: "Économisez {percent}%",
    errorCheckout: "Erreur lors de l'initialisation du paiement",
    errorGeneric: "Quelque chose s'est mal passé. Veuillez réessayer.",
    ariaMonthly: "Passer au mensuel",
    ariaYearly: "Passer à l'annuel",
    Section: {
      monthly: "Mensuel",
      yearly: "Annuel",
      mostPopular: "Le plus populaire",
      lifetime: "Obtenez l'offre à vie pour seulement {price}.",
      ctaFree: "Commencer Gratuitement",
      ctaPaid: "Commencer",
      processing: "Traitement...",
      savePercent: "Économisez {percent}%",
    },
    Tiers: {
      free: {
        name: "Gratuit",
        description: "Parfait pour commencer",
        features: {
          "0": "Jusqu'à 3 projets",
          "1": "Analytiques de base",
          "2": "Support communautaire",
          "3": "1Go de stockage",
        },
      },
      starter: {
        name: "Starter",
        description: "Pour les hackers indépendants et fondateurs solos.",
        features: {
          "0": "Jusqu'à 10 projets",
          "1": "Analytiques avancées",
          "2": "Support par email",
          "3": "5Go de stockage",
          "4": "Domaines personnalisés",
        },
      },
      pro: {
        name: "Pro",
        description: "Pour les petites agences et équipes",
        features: {
          "0": "Projets illimités",
          "1": "Analytiques avancées",
          "2": "Support email prioritaire",
          "3": "25Go de stockage",
          "4": "Domaines personnalisés",
          "5": "Accès API",
          "6": "Collaboration d'équipe (jusqu'à 5)",
        },
      },
    },
  },
  Roi: {
    hoursLabel: "Heures Économisées (par projet)",
    hoursDesc: "Estimez combien de temps le modèle vous fait gagner.",
    rateLabel: "Taux Horaire ($)",
    rateDesc: "Votre taux de facturation moyen.",
    totalLabel: "Valeur Totale",
    totalSavedDesc: "économisé par projet",
  },
  Comparison: {
    featureHeader: "Fonctionnalité",
  },
  FAQ: {
    title: "Questions Fréquentes",
    description:
      "Tout ce que vous devez savoir sur la facturation et les abonnements.",
    items: {
      "0": {
        question: "Puis-je annuler à tout moment ?",
        answer:
          "Oui, vous pouvez annuler votre abonnement à tout moment. Nous rembourserons même votre dernier paiement si vous n'êtes pas satisfait dans les 14 jours.",
      },
      "1": {
        question: "Proposez-vous un essai gratuit ?",
        answer:
          "Oui, nous proposons un essai gratuit de {days} jours pour le plan Pro. Aucune carte de crédit requise pour commencer.",
      },
      "2": {
        question: "Quelles méthodes de paiement acceptez-vous ?",
        answer:
          "Nous acceptons toutes les principales cartes de crédit, PayPal et Apple Pay via Stripe.",
      },
      "3": {
        question: "Puis-je changer de plan plus tard ?",
        answer:
          "Absolument ! Vous pouvez mettre à niveau ou rétrograder votre plan à tout moment depuis votre tableau de bord.",
      },
      "4": {
        question: "Proposez-vous des offres à vie ?",
        answer:
          "Oui ! Nous proposons des options d'achat unique à vie pour certains plans. Consultez les cartes de tarifs pour la disponibilité.",
      },
      "5": {
        question: "Que comprend le stack de démarrage ?",
        answer:
          "Vous obtenez une app Next.js 16 entièrement configurée avec Authentification (Supabase), Base de Données (Drizzle), Paiements (Stripe/Lemon Squeezy), Marketing par email et une bibliothèque complète d'UI Marketing/Tableau de bord.",
      },
      "6": {
        question: "Dois-je connaître TypeScript ?",
        answer:
          "Oui, tout le projet est écrit en TypeScript pour la sécurité de type et une meilleure expérience de développement. Si vous connaissez React, apprendre TS avec ce stack est très intuitif.",
      },
      "7": {
        question: "Puis-je utiliser ceci pour des projets illimités ?",
        answer:
          "Oui ! Une fois que vous avez acheté le modèle, vous pouvez l'utiliser pour autant de projets personnels ou commerciaux que vous le souhaitez. Il n'y a pas de frais récurrents pour nous.",
      },
      "8": {
        question: "Comment déployer ceci ?",
        answer:
          "Nous recommandons Vercel pour le frontend/edge functions et Supabase pour la base de données. Le stack est livré avec un guide de déploiement pour être en ligne en moins de 5 minutes.",
      },
      "9": {
        question: "Est-ce mis à jour régulièrement ?",
        answer:
          "Oui, vous bénéficiez de mises à jour à vie. Lorsque nous publions de nouvelles fonctionnalités ou mettons à jour vers des versions plus récentes de Next.js, vous aurez accès au journal des modifications et aux guides de migration.",
      },
    },
  },
} as const;

export default messages;
