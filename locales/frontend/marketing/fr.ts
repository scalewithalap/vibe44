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
    /** Bento grid section heading */
    bentoPill: "Pourquoi choisir {company} ?",
    bentoTitle:
      "Lancez 10x plus vite avec une infrastructure native pour les agents IA.",
    bentoDescription:
      "Tout ce dont vous avez besoin pour construire, faire évoluer et sécuriser votre SaaS IA. Arrêtez d'assembler des composants et commencez à dominer votre marché.",
    BentoItems: {
      analyticsTitle: "Moteur d'Affiliation Intégré",
      analyticsDesc:
        "Suivi des clics, attribution des conversions et gestion des paiements natifs.",
      analyticsSub0: "Prêt pour Rewardful & Tolt",
      analyticsSub1: "Scripts de suivi intégrés",
      analyticsSub2: "Attribution des conversions",
      edgeTitle: "Adaptateur de Paiement Universel",
      edgeDesc:
        "Basculez entre Stripe, Polar, Lemon Squeezy, Dodo et Creem instantanément.",
      edgeSub0: "5+ fournisseurs acceptés",
      edgeSub1: "Expériences de paiement fluides",
      edgeSub2: "Gestion auto des webhooks",
      authTitle: "Sécurité d'Entreprise",
      authDesc:
        "RLS, validation Zod, limitation de débit et disjoncteurs intégrés.",
      authSub0: "Authentification Supabase",
      authSub1: "Validation Zod côté serveur",
      authSub2: "Limitation de débit Upstash",
      dbTitle: "Multi-Locataires et RBAC",
      dbDesc:
        "Rôles et autorisations d'organisations B2B intégrés à la base de données.",
      dbSub0: "Invitations d'équipe",
      dbSub1: "Contrôle d'accès basé sur les rôles",
      dbSub2: "Sécurité au niveau des lignes (RLS)",
      apiTitle: "Interface Glassmorphism 2.0",
      apiDesc:
        "Surfaces de cristal premium, animations à ressort et tokens de couleur OKLCH.",
      apiSub0: "50+ composants shadcn/ui",
      apiSub1: "Physique Framer Motion",
      apiSub2: "Mode sombre/clair natif",
      emailAdapterTitle: "Adaptateur d'Email Universel",
      emailAdapterDesc:
        "Basculez entre Postmark et Resend avec des modèles React Email responsifs.",
      emailAdapterSub0: "Support Resend & Postmark",
      emailAdapterSub1: "Modèles React Email",
      emailAdapterSub2: "Texte brut généré automatiquement",
      analyticsAdapterTitle: "9+ Fournisseurs d'Analyse",
      analyticsAdapterDesc:
        "Connectez DataFast, PostHog, Plausible ou GA4 instantanément via les variables d'environnement.",
      analyticsAdapterSub0: "9 fournisseurs intégrés",
      analyticsAdapterSub1: "Changement en un clic",
      analyticsAdapterSub2: "Prêt pour le suivi des événements",
      voiceAiTitle: "IA Vocale ElevenLabs",
      voiceAiDesc:
        "Conversations vocales bidirectionnelles avec TTS/STT et flux Web Audio API en temps réel.",
      voiceAiSub0: "ElevenLabs TTS/STT",
      voiceAiSub1: "Streaming API Web Audio",
      voiceAiSub2: "Limites d'accès invités",
      developerApiTitle: "API Développeur & Webhooks",
      developerApiDesc:
        "Gestion des clés API, suivi de l'utilisation et documentation OpenAPI 3.0 avec Scalar.",
      developerApiSub0: "Docs OpenAPI Scalar",
      developerApiSub1: "Gestion API Unkey",
      developerApiSub2: "Limites des points d'accès",
      backgroundJobsTitle: "Tâches de Fond Serverless",
      backgroundJobsDesc:
        "Livraison garantie, tentatives répétées et planification via Upstash QStash.",
      backgroundJobsSub0: "Files d'attente Upstash QStash",
      backgroundJobsSub1: "Réessais automatiques",
      backgroundJobsSub2: "Exécution Serverless",
      localizationTitle: "i18n Intégré (3 Langues)",
      localizationDesc:
        "Marketing, authentification et e-mails localisés en anglais, espagnol et français.",
      localizationSub0: "3 Langues intégrées",
      localizationSub1: "Middleware next-intl",
      localizationSub2: "Routage SEO localisé",
      cmsTitle: "Gestion de Contenido",
      cmsDesc: "Sistema de blog y documentación integrado usando MDX.",
      cmsSub0: "Compilation MDX",
      cmsSub1: "Génération Meta SEO",
      cmsSub2: "Filtrage par catégories",
      scheduleTitle: "Planification Intelligente",
      scheduleDesc: "Intégrez calendriers et réservations sans effort.",
      scheduleSub0: "Intégration Cal.com",
      scheduleSub1: "Webhooks de réservation",
      scheduleSub2: "Support des fuseaux horaires",
      builtInChatTitle: "Chat IA Intégré",
      builtInChatDesc:
        "Chat propulsé par Gemini avec base de connaissances RAG et voix.",
      builtInChatSub0: "Streaming Gemini 2.0",
      builtInChatSub1: "Embeddings vectoriels RAG",
      builtInChatSub2: "Rendu complet Markdown",
      agentArchitectureTitle: "Architecture Native Agent",
      agentArchitectureDesc:
        "Conçue pour les assistants de code IA avec la documentation SKILL.md complète.",
      agentArchitectureSub0: "SKILL.md complet",
      agentArchitectureSub1: "Workflows pré-écrits",
      agentArchitectureSub2: "Prêt pour Cursor & Windsurf",
      aiLegalTitle: "Générateur Légal IA",
      aiLegalDesc:
        "Générez des politiques de confidentialité et des conditions localisées en quelques secondes.",
      aiLegalSub0: "Génération instantanée",
      aiLegalSub1: "Clause LLM incluse",
      aiLegalSub2: "Automatiquement traduit",
    },
    /** Problem/pain-point section */
    problemPill: "Quels problèmes résout-il ?",
    problemTitle: "Le seul boilerplate Next.js conçu spécifiquement pour l'IA.",
    problemDescription:
      "Vous passez 80 % de votre temps à construire la même infrastructure pour chaque projet. Il est temps de briser ce cycle et de vous concentrer sur l'essentiel.",
    painHallucination: "Hallucinations de l'Agent IA",
    painHallucinationDesc:
      "Les agents de code (Cursor, Windsurf, Google Antigravity, GitHub Copilot, etc.) échouent car ils manquent de contexte architectural de votre code.",
    painChat: "Infrastructure RAG et Chat Complexe",
    painChatDesc:
      "Construire la mémoire, les embeddings vectoriels, l'UI en temps réel et la voix de zéro prend plus de 4 semaines.",
    painVendor: "Dépendance au Fournisseur de Paiement",
    painVendorDesc:
      "Migrer de Stripe vers Lemon Squeezy ou Polar prend plus de 40 heures et risque d'interrompre vos paiements.",
    painSecurity: "Modernisation de la Sécurité",
    painSecurityDesc:
      "43 % des attaques ciblent les startups. Implémenter le RLS et le RBAC plus tard coûte 6 fois plus cher.",
    painLegal: "Modèles Juridiques Coûteux",
    painLegalDesc:
      "Les avocats facturent plus de 2 000 $ pour les politiques, et les modèles bon marché ne couvrent pas l'IA.",
    painUi: "Interfaces Génériques et Obsolètes",
    painUiDesc:
      "Les utilisateurs jugent votre outil IA en 50ms. Une UI standard crie « projet secondaire bon marché ».",
    painEmail: "Enfer de la Délivrabilité des E-mails",
    painEmailDesc:
      "Gaspiller des semaines contre les filtres anti-spam et à créer des e-mails HTML responsifs au lieu d'utiliser des adaptateurs de livraison garantis.",
    painJobs: "Tâches de Fond Non Fiables",
    painJobsDesc:
      "Délais d'inférence IA, tâches cron défaillantes et webhooks perdus faute d'avoir mis en place une véritable architecture de files d'attente serverless.",
    painAnalytics: "Angles Morts en Données et BI",
    painAnalyticsDesc:
      "Lancer à l'aveugle et perdre votre avantage concurrentiel parce que vous avez oublié de configurer le suivi des événements et la télémétrie utilisateur.",
    problemHoverHint:
      "Survolez les problèmes pour révéler les journaux d'erreurs du serveur.",
    problemTerminalLog: "journal_erreur_fatale",

    /** Developer experience section */
    devPill: "Expérience Développeur",
    devTitle: "Conçu pour les Développeurs 10x",
    devDescription:
      "{company} offre une architecture d'élite, prête pour la production. Pas de boîtes noires, pas de verrouillage. Juste du code Next.js évolutif et typé.",
    devFeature1Title: "Typage Fort de Bout en Bout",
    devFeature1Desc:
      "Expérimentez une justesse mathématiquement prouvée avec un TypeScript strict et Drizzle ORM. Nous bannissons les types 'any', garantissant une synchronisation parfaite du schéma de votre base de données avec vos composants frontend. Détectez les erreurs à la compilation, pas en production, et refactorisez avec une confiance absolue.",
    devFeature2Title: "Adaptateurs Universels",
    devFeature2Desc:
      "Ne soyez jamais enfermé dans un seul écosystème. Notre architecture d'Adaptateurs Universels vous permet de basculer instantanément entre Stripe, Lemon Squeezy, Polar, Dodo Payments et Creem en modifiant une seule variable d'environnement. Pérennisez vos sources de revenus sans toucher à la logique métier centrale.",
    devFeature3Title: "Infrastructure d'Agents",
    devFeature3Desc:
      "Déployez des capacités d'IA profondément intégrées dès le premier jour. Nous fournissons des pipelines RAG prêts pour la production, des systèmes de mémoire sophistiqués et une intégration native avec Google Gemini. Arrêtez de vous battre avec le code de base de l'IA et commencez à créer des flux de travail autonomes et intelligents qui offrent une vraie valeur.",
    devFeature4Title: "RBAC Entreprise et Multi-Locataires",
    devFeature4Desc:
      "Conçu pour l'échelle B2B. Lancez-vous avec des organisations sécurisées, des invitations d'équipe et un contrôle d'accès basé sur les rôles (RBAC). La sécurité au niveau des lignes (RLS) de Supabase garantit une isolation absolue des données.",
    devFeature5Title: "Défenses Edge et Limite de Taux",
    devFeature5Desc:
      "Dormez sur vos deux oreilles pendant que les middlewares natifs edge bloquent les attaques avant qu'elles n'atteignent votre serveur. Upstash Redis alimente nos limiteurs de taux à fenêtre glissante, bannissant automatiquement les adresses IP après des violations répétées.",
    devFeature6Title: "Moteur d'Affiliation Intégré",
    devFeature6Desc:
      "Transformez vos utilisateurs en moteur de croissance. Lancez-vous avec un système d'affiliation entièrement intégré qui suit les codes uniques, l'attribution des conversions et la gestion des paiements dès le départ. Augmentez votre MRR organiquement.",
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
