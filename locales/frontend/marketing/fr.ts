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
    devPill: "Pourquoi les développeurs aiment {company}?",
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
    testimonialsPill: "Témoignages",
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
    ctaPill: "Commencez dès aujourd'hui",
    ctaTitle: "Prêt à construire votre prochain agent IA ?",
    ctaDescription:
      "Rejoignez des milliers de développeurs qui construisent l'avenir de l'IA. Lancez votre application en quelques minutes, pas en quelques mois.",
    ctaCta: "Commencez à construire gratuitement",
    noCreditCard: "Aucune carte de crédit requise.",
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
      unavailable: "Non disponible",
      buyLifetime: "Acheter à Vie",
      lifetimeAccess: "✦ Paiement unique · Accès à vie",
      discountBadge: "-{percent}%",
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
    calculatorPill: "Calculateur de ROI",
    // Tabs
    tabDeveloper: "Développeur / Solo",
    tabAgency: "Agence / Indépendant",
    // Inputs — Developer tab
    rateLabel: "Votre Taux Horaire",
    rateDesc: "Votre coût horaire effectif moyen, frais généraux inclus.",
    devLabel: "Taille de l'Équipe",
    devSingular: "développeur",
    devPlural: "développeurs",
    devDesc: "Nombre de développeurs qui travailleront sur ce code.",
    featuresLabel: "Fonctionnalités créées de zéro",
    featuresDesc:
      "Désactivez les fonctionnalités que vous avez déjà. Les heures sont basées sur des estimations réalistes de l'industrie.",
    // Feature toggle labels
    feature_auth: "Authentification et RBAC",
    feature_payments: "Paiements Universels",
    feature_ai: "Chat IA + RAG",
    feature_ui: "Système de Design",
    feature_security: "Audit de Sécurité",
    feature_admin: "Panneau d'Administration",
    feature_affiliate: "Moteur d'Affiliation",
    feature_i18n: "i18n (3 Langues)",
    feature_legal: "Générateur Légal",
    // Inputs — Agency tab
    projectsLabel: "Projets Clients / An",
    projectSingular: "projet",
    projectPlural: "projets",
    projectsDesc: "Combien de SaaS clients livrez-vous par an ?",
    projectRateLabel: "Revenu par Projet",
    projectRateDesc: "Votre facturation moyenne par livraison SaaS complète.",
    agencyContextTitle: "Pourquoi les calculs de l'Agence fonctionnent",
    agencyContext0:
      "Projets déployés illimités — une licence couvre tous les clients.",
    agencyContext1:
      "3 semaines par projet × taux journalier = marge de profit pur.",
    agencyContext2:
      "Rebranding en 5 min via lib/config.ts. Lancement immédiat.",
    // Results
    roiLabel: "Votre ROI Net",
    roiSavedDesc: "valeur estimée du retour sur investissement",
    roiMultiple: "retour sur investissement",
    // Breakdown cards
    hoursLabel: "Heures Économisées",
    hoursSubLabel: "temps de développement récupéré",
    costPerHourLabel: "Coût par Heure",
    costPerHourSubLabel: "AgentNative vs interne",
    devValueLabel: "Valeur Dev",
    devValueSubLabel: "heures × équipe × taux",
    legalLabel: "Frais Juridiques",
    legalSubLabel: "vs 2k$-5k$ avocat (clic pr activer)",
    revenueLabel: "Revenus Totaux",
    revenueSubLabel: "des projets clients",
    licenceCostLabel: "Coût de la Licence",
    licenceCostSubLabel: "paiement unique, sans abo",
    disclaimer:
      "Les estimations sont à titre illustratif. Varient selon la complexité.",
    // Legacy keys (kept for backward compat)
    totalLabel: "Valeur Totale",
    totalSavedDesc: "économisé par projet",
  },
  Comparison: {
    pill: "Comparaison des Fonctionnalités",
    featureHeader: "Fonctionnalité",
    legendFull: "Support complet",
    legendPartial: "Partiel / limité",
    legendNone: "Non disponible",
    dataNote:
      "Données issues des sites officiels des concurrents. Vérifiées en fév. 2026. ⊖ = support partiel ou limité.",
    // Categories
    categoryPayments: "Paiements & Facturation",
    categoryAI: "IA & Intelligence",
    categorySecurity: "Auth & Sécurité",
    categoryDX: "Expérience Développeur",
    categoryLicensing: "Licences",
    // Payment features
    feature_paymentProviders: "Multi-prestataires (5 fournisseurs)",
    note_paymentProviders:
      "{company} : Stripe, Polar, Lemon Squeezy, Dodo, Creem. ShipFast : Stripe + LS. MakerKit : principalement Stripe.",
    feature_swapViaEnvVar: "Changement de prestataire en 1 ligne via env var",
    feature_webhookSecurity: "Vérification webhook HMAC-SHA256",
    feature_guestCheckout: "Paiement invité (sans compte requis)",
    // AI features
    feature_aiChat: "Chat IA intégré (streaming LLM)",
    note_aiChat:
      "{company} : Gemini 2.5 Flash Lite, streaming. ShipFast : aucun. Supastarter/MakerKit : intégration AI SDK basique.",
    feature_ragPipeline: "Base de connaissances RAG (recherche vectorielle)",
    feature_voiceChat: "Chat vocal (TTS/STT, ElevenLabs)",
    note_voiceChat:
      "{company} utilise ElevenLabs + Web Audio API. Aucun concurrent ne l'inclut nativement.",
    feature_aiLegal: "Générateur de documents légaux par IA",
    feature_agentArchitecture: "Architecture native agents IA (docs SKILL.md)",
    note_agentArchitecture:
      "MakerKit a un serveur MCP. {company} a un SKILL.md complet + 13 playbooks de workflows.",
    // Security features
    feature_multiTenancy: "Multi-tenant & Organisations (RBAC)",
    feature_rls: "Sécurité Row Level sur toutes les tables",
    feature_rateLimiting: "Limitation de taux edge + circuit breaker",
    note_rateLimiting:
      "{company} utilise Upstash Redis au niveau middleware. Supastarter a une limitation basique.",
    feature_securityAudit: "Audit de sécurité publié (OWASP)",
    // DX features
    feature_e2eTests: "Tests E2E (Playwright)",
    feature_i18n: "Internationalisation (3+ langues)",
    feature_adminPanel: "Panneau d'administration complet",
    feature_affiliateSystem: "Système d'affiliation et parrainage intégré",
    feature_analyticsAdapter:
      "Adaptateur analytics multi-prestataires (9 fournisseurs)",
    note_analyticsAdapter:
      "{company} : 9 fournisseurs via 1 env var. Autres : généralement 1-2 fournisseurs.",
    // Licensing features
    feature_oneTimePurchase: "Achat unique (sans abonnement)",
    feature_unlimitedProjects: "Projets déployés illimités",
    // Legacy fallback
    notePaymentProviders:
      "{company} : 5 fournisseurs, échangeables via 1 env var.",
    noteAiChat:
      "Supastarter & MakerKit : AI SDK basique, sans RAG ni streaming intégré.",
    noteVoiceChat: "Seul {company} inclut ElevenLabs TTS/STT nativement.",
    noteRateLimiting:
      "Seul {company} a une limitation de taux edge avec Upstash Redis et circuit breaker.",
    noteAgentArchitecture:
      "MakerKit a un serveur MCP. {company} a SKILL.md + 13 playbooks de workflows éprouvés.",
    noteAnalyticsAdapter:
      "9 fournisseurs (DataFast, GA4, PostHog, Plausible, Pirsch, Umami, Mixpanel, Vercel, Vemetric) — échangeables via env var.",
  },
  FAQ: {
    title: "Questions Fréquentes",
    description:
      "Tout ce que vous devez savoir sur le produit avant d'acheter.",
    items: {
      "0": {
        question: "S'agit-il d'un abonnement ou d'un paiement unique ?",
        answer:
          "AgentNative est strictement un achat unique. Il n'y a pas de frais mensuels récurrents, pas de taxes SaaS cachées, et vous possédez le code source complet pour toujours.",
      },
      "1": {
        question:
          "Quels fournisseurs de paiement sont pris en charge prêts à l'emploi ?",
        answer:
          "Nous incluons un Adaptateur de Paiement Universel connecté nativement à Stripe, Polar, Lemon Squeezy, Dodo Payments et Creem. Vous pouvez passer de l'un à l'autre instantanément en modifiant une seule variable d'environnement.",
      },
      "2": {
        question: "Inclut-il des intégrations d'IA ?",
        answer:
          "Oui, une quantité massive. Il inclut Gemini 2.5 Flash Lite pour le chat multi-tours, un pipeline RAG alimenté par pgvector pour les bases de connaissances, et le chat vocal en temps réel TTS/STT d'ElevenLabs intégré.",
      },
      "3": {
        question: "Le code est-il optimisé pour les assistants de code d'IA ?",
        answer:
          "Il est conçu dès le départ pour être 'Natif aux Agents' avec un score de lisibilité par machine de 100/100. Vous obtenez des documents SKILL.md faisant autorité et 13 guides de flux de travail étape par étape éprouvés pour que Cursor, Trae, Copilot, etc., puissent lire et exécuter sans hallucination.",
      },
      "4": {
        question: "Combien de développeurs peuvent utiliser la licence ?",
        answer:
          "Notre licence est basée sur des sièges de développeurs (1 pour Starter, 5 pour Growth, 12 pour Agency). Un 'siège de développeur' n'est requis que pour une personne qui lit/modifie activement le code source brut. Votre nombre d'utilisateurs finaux est absolument illimité.",
      },
      "5": {
        question:
          "Puis-je l'utiliser pour le travail client ou plusieurs produits SaaS ?",
        answer:
          "Oui ! La Licence Commerciale de Code Source vous permet explicitement de créer et de déployer un nombre illimité de produits commerciaux pour toujours. La seule restriction est que vous ne pouvez pas revendre le code source du modèle lui-même.",
      },
      "6": {
        question: "Quelle est la pile technologique de base ?",
        answer:
          "AgentNative fonctionne avec Next.js 16 (App Router), Supabase (PostgreSQL 15), Drizzle ORM, Tailwind v4, shadcn/ui, Upstash Redis et framer-motion.",
      },
      "7": {
        question: "Fournissez-vous des mises à jour ?",
        answer:
          "Oui. Avec votre achat unique, vous recevez des mises à jour à vie. Nous publions continuellement des ajouts de fonctionnalités, des mises à niveau de la pile technique et des guides de migration détaillés.",
      },
      "8": {
        question: "Est-ce sécurisé et prêt pour la production ?",
        answer:
          "Absolument. Il a passé un audit de sécurité OWASP complet avec zéro vulnérabilité. Nous appliquons la Sécurité au Niveau des Lignes (RLS) sur les 28 tables, utilisons la Limitation de Débit Edge avec des disjoncteurs stricts, des en-têtes de Politique de Sécurité du Contenu et des webhooks authentifiés HMAC-SHA256.",
      },
      "9": {
        question: "Dois-je connaître TypeScript ?",
        answer:
          "Oui, la base de code impose strictement TypeScript 5 pour une sécurité de type absolue. Si vous connaissez React/JavaScript, la transition vers TS avec cette pile bien structurée est très intuitive.",
      },
    },
  },
} as const;

export default messages;
