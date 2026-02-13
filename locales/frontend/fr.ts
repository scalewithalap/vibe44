/**
 * =============================================================================
 * FRONTEND LOCALE â€” French (fr)
 * =============================================================================
 *
 * French translations for the AgentNative frontend.
 * Structure must mirror en.ts exactly. See en.ts for section documentation.
 *
 * @module locales/frontend/fr
 * =============================================================================
 */
const messages = {
  "Common": {
    "getStarted": "Commencer",
    "learnMore": "En savoir plus",
    "signUp": "S'inscrire",
    "logIn": "Se connecter",
    "logOut": "Se déconnecter",
    "submit": "Envoyer",
    "cancel": "Annuler",
    "save": "Enregistrer",
    "delete": "Supprimer",
    "edit": "Modifier",
    "close": "Fermer",
    "back": "Retour",
    "next": "Suivant",
    "copyCode": "Copier le code",
    "loading": "Chargement...",
    "error": "Une erreur est survenue",
    "success": "Succès !",
    "tryAgain": "Réessayer",
    "viewAll": "Tout voir",
    "readMore": "Lire la suite",
    "comingSoon": "Bientôt disponible",
    "or": "ou"
  },
  "Sidebar": {
    "backToDashboard": "Retour au Tableau de bord",
    "adminPanel": "Panneau d'Administration",
    "proAccess": "Accès Pro",
    "unlockFeatures": "Débloquez des fonctionnalités avancées et une utilisation illimitée.",
    "upgrade": "Mettre à niveau",
    "viewProject": "Voir le Projet",
    "shareProject": "Partager le Projet",
    "deleteProject": "Supprimer le Projet",
    "upgradeToPro": "Passer à Pro",
    "account": "Compte",
    "billing": "Facturation",
    "notifications": "Notifications",
    "logout": "Se déconnecter"
  },
  "Nav": {
    "home": "Accueil",
    "features": "Fonctionnalités",
    "pricing": "Tarifs",
    "blog": "Blog",
    "docs": "Documentation",
    "contact": "Contact",
    "apiDocs": "Documentation API",
    "systemStatus": "État du système",
    "dashboard": "Tableau de bord",
    "settings": "Paramètres",
    "billing": "Facturation",
    "admin": "Administration",
    "testimonials": "Témoignages",
    "faq": "Foire aux questions",
    "createAccount": "Créer un compte",
    "logIn": "Se connecter",
    "getStarted": "Commencer",
    "logoAlt": "{company} Logo",
    "projects": "Projets",
    "analytics": "Analytiques",
    "affiliates": "Affiliés",
    "organization": "Organisation",
    "helpSupport": "Aide et Support",
    "overview": "Vue d'ensemble",
    "transactions": "Transactions"
  },
  "NotFound": {
    "title": "Page non trouvée",
    "description": "La page que vous cherchez n'existe pas ou a été déplacée.",
    "code": "404",
    "goHome": "Retour à l'accueil",
    "goBack": "Retour",
    "dashboard": "Tableau de bord"
  },
  "Validations": {
    "nameMin": "Le nom doit contenir au moins 2 caractères",
    "nameMax": "Nom trop long",
    "emailInvalid": "Adresse email invalide",
    "subjectMin": "Le sujet doit contenir au moins 2 caractères",
    "subjectMax": "Sujet trop long",
    "messageMin": "Le message doit contenir au moins 10 caractères",
    "messageMax": "Message trop long",
    "required": "Ce champ est requis"
  },
  "Error": {
    "title": "Une erreur est survenue",
    "description": "Nous avons rencontré une erreur inattendue. Ne vous inquiétez pas, notre équipe a été notifiée.",
    "errorId": "ID d'erreur : {digest}",
    "tryAgain": "Réessayer",
    "home": "Accueil",
    "report": "Signaler",
    "message": "Essayez de rafraîchir la page ou de retourner à l'accueil. Si le problème persiste, contactez le support."
  },
  "Footer": {
    "copyright": "© {year} {company}. Tous droits réservés.",
    "privacy": "Politique de Confidentialité",
    "terms": "Conditions d'Utilisation",
    "cookies": "Politique de Cookies",
    "product": "Produit",
    "company": "Entreprise",
    "resources": "Ressources",
    "legal": "Légal",
    "madeWith": "Fait avec ❤️ par {author}",
    "about": "À propos",
    "careers": "Carrières",
    "changelog": "Journal des modifications",
    "features": "Fonctionnalités",
    "pricing": "Tarifs",
    "docs": "Documentation",
    "blog": "Blog",
    "contact": "Contact",
    "newsletterTitle": "Restez informé",
    "newsletterDesc": "Rejoignez notre newsletter pour les dernières mises à jour et conseils exclusifs.",
    "emailPlaceholder": "Entrez votre email",
    "join": "S'inscrire",
    "description": "La pile SaaS ultime pour les développeurs modernes. Construisez plus vite, évoluez mieux."
  },
  "ApiDocs": {
    "title": "Documentation API",
    "description": "Documentation interactive pour l'API {company}."
  },
  "SystemStatus": {
    "title": "Statut du Système | {company}",
    "metaDescription": "État opérationnel en temps réel des services et dépendances de {company}.",
    "metaTitle": "Statut du Système | {company}",
    "currentStatus": "État Actuel",
    "checking": "Vérification des systèmes...",
    "operational": "Tous les systèmes opérationnels",
    "degraded": "Performance dégradée",
    "critical": "Panne critique du système",
    "mainTitle": "État du Système",
    "description": "Métriques de performance en temps réel et transparence opérationnelle pour tous les services principaux.",
    "refresh": "Actualiser l'état",
    "updating": "Mise à jour...",
    "lastCheck": "Dernière vérification : {time}",
    "services": {
      "api": "API Gateway",
      "apiDesc": "Réseau Edge Global",
      "db": "Base de Données Principale",
      "dbDesc": "PostgreSQL (Supabase)",
      "cache": "Couche de Cache",
      "cacheDesc": "Redis (Upstash)",
      "payments": "Paiements",
      "paymentsDesc": "Traitement des transactions",
      "queue": "File d'attente",
      "queueDesc": "Workers en arrière-plan",
      "security": "Sécurité",
      "securityDesc": "Limitation de débit et WAF",
      "app": "Serveur d'Application",
      "appDesc": "Runtime Next.js"
    },
    "incidents": {
      "criticalTitle": "Panne Critique du Système",
      "criticalDesc": "Un ou plusieurs services principaux sont hors ligne. Notre équipe a été notifiée.",
      "degradedTitle": "Performance Dégradée Détectée",
      "degradedDesc": "Certains services connaissent une latence élevée. En cours d'investigation.",
      "healthyTitle": "Aucun incident signalé",
      "healthyDesc": "Tous les systèmes fonctionnent normalement. Aucun temps d'arrêt enregistré ces dernières 24 heures.",
      "recent": "Incidents Récents"
    },
    "metrics": {
      "daysAgo": "il y a 90 jours",
      "up": "{hours}h en ligne"
    }
  },
  "Hero": {
    "pill": "Bienvenue sur {company}",
    "title": "La plateforme d'entreprise pour",
    "titleHighlight": "créer des SaaS d'Agents IA.",
    "description": "Arrêtez de lutter avec les intégrations. {company} fournit l'auth, les paiements et l'UI préconstruits pour lancer vos agents IA à toute vitesse.",
    "primaryCta": "Commencer à construire",
    "trustedBy": "Approuvé par +500 Fondateurs",
    "altUser": "Utilisateur"
  },
  "LandingPage": {
    "bentoTitle": "Tout ce dont vous avez besoin",
    "bentoDescription": "Un kit complet pour les applications SaaS modernes.",
    "BentoItems": {
      "analyticsTitle": "Tableau de Bord Analytique",
      "analyticsDesc": "Informations en temps réel sur le comportement des utilisateurs et les revenus.",
      "edgeTitle": "Réseau Edge Global",
      "edgeDesc": "Déployez votre application dans +100 régions en un clic.",
      "authTitle": "Authentification Sécurisée",
      "authDesc": "Sécurité d'entreprise avec support SSO et MFA.",
      "dbTitle": "Gestion de Base de Données",
      "dbDesc": "ORM typé avec migrations et sauvegardes automatiques.",
      "apiTitle": "API Instantanée",
      "apiDesc": "Endpoints API générés automatiquement pour tous vos modèles de données.",
      "cmsTitle": "Gestion de Contenu",
      "cmsDesc": "Système de blog et documentation intégré utilisant MDX.",
      "scheduleTitle": "Planification Intelligente",
      "scheduleDesc": "Intégrez calendriers et réservations sans effort."
    },
    "problemTitle": "Arrêtez de réinventer la roue",
    "problemDescription": "Vous construisez les mêmes 10 fonctionnalités pour chaque projet. Ça suffit.",
    "painIntegration": "Enfer des intégrations",
    "painIntegrationDesc": "Des semaines à lutter avec les webhooks Stripe, l'auth Supabase et les fournisseurs d'email au lieu de construire votre produit.",
    "painDesign": "Fatigue de conception",
    "painDesignDesc": "Des heures à ajuster les variables CSS et les configurations de mode sombre pour finir avec un site médiocre.",
    "painSecurity": "Anxiété de sécurité",
    "painSecurityDesc": "S'inquiéter des politiques RLS, de la protection des routes API et des sauvegardes BD.",
    "devTitle": "Les développeurs l'adorent",
    "devDescription": "Code propre et typé, un plaisir à utiliser. Pas d'abstractions cachées.",
    "devTypeSafe": "Base de données typée",
    "devTypeSafeDesc": "Nous utilisons Drizzle ORM pour une sécurité de type complète de la base de données au frontend.",
    "waitlistCta": "Rejoindre la liste d'attente",
    "roiTitle": "Calculez votre ROI",
    "roiDescription": "Découvrez combien de temps et d'argent vous économisez.",
    "comparisonTitle": "Ne partez pas de zéro",
    "comparisonDescription": "Pourquoi le construire vous-même quand vous pouvez commencer à la ligne d'arrivée ?",
    "comparisonCompetitor": "Partir de zéro",
    "testimonialsTitle": "Aimé par les Fondateurs",
    "testimonialsDescription": "Voici ce que les gens disent du stack.",
    "items": {
      "0": {
        "body": "Cette plateforme a complètement transformé notre gestion des flux. Les gains d'efficacité ont été immédiats.",
        "author": "Sarah Chen",
        "role": "Lead Produit chez TechFlow"
      },
      "1": {
        "body": "Le système de design est tout simplement de classe mondiale. Il nous a permis de lancer notre MVP en un temps record.",
        "author": "Michael Ross",
        "role": "Fondateur, Designify"
      },
      "2": {
        "body": "L'évolutivité était notre principale préoccupation, mais ce stack a géré notre croissance x10 sans aucun problème.",
        "author": "Elena Rodriguez",
        "role": "Directeur Technique, ScaleUp Inc."
      },
      "3": {
        "body": "Chaque composant est parfait au pixel près. Nous avons économisé des mois de développement en commençant avec cette base.",
        "author": "Jack Wilson",
        "role": "Responsable Ingénierie Senior, Vercel"
      },
      "4": {
        "body": "La documentation est claire et le support communautaire exceptionnel. Rare de trouver un kit de démarrage aussi poli.",
        "author": "Jill Dave",
        "role": "Architecte Frontend, Stripe"
      },
      "5": {
        "body": "De l'authentification aux paiements, tout est préconfiguré parfaitement. C'est le standard or pour le développement web moderne.",
        "author": "Alap Putatunda",
        "role": "Développeur Full Stack, Freelance"
      },
      "6": {
        "body": "J'étais sceptique au début, mais les métriques de performance parlent d'elles-mêmes. Nos scores lighthouse sont constamment 100/100.",
        "author": "Jane Smith",
        "role": "Développeur Principal, Shopify"
      },
      "7": {
        "body": "L'intégration avec les services IA est transparente. Nous avons construit un agent sophistiqué en quelques jours.",
        "author": "Jenny Wilson",
        "role": "Chercheur IA, OpenAI"
      },
      "8": {
        "body": "Ce n'est pas juste du code; c'est une éducation aux meilleures pratiques. J'ai beaucoup appris rien qu'en étudiant le stack.",
        "author": "James Kim",
        "role": "Ingénieur Logiciel, Google"
      }
    },
    "ctaTitle": "Prêt à lancer ?",
    "ctaDescription": "Obtenez un accès à vie au modèle configuré et commencez à construire aujourd'hui.",
    "ctaCta": "Commencer maintenant"
  },
  "Impersonation": {
    "banner": "⚠️ Imitation de : {email}",
    "stop": "Arrêter l'imitation",
    "tableAction": "Imiter l'utilisateur",
    "dialogTitle": "Commencer l'imitation ?",
    "dialogDesc": "Vous verrez le tableau de bord en tant que {email}. Cette session est enregistrée et expire dans 1 heure.",
    "confirm": "Imiter",
    "cancel": "Annuler",
    "errorSelf": "Vous ne pouvez pas vous imiter vous-même.",
    "errorAdmin": "Vous ne pouvez pas imiter un autre super-administrateur."
  },
  "Features": {
    "nextjs": "Next.js 16 + React 19",
    "auth": "Authentification préconfigurée",
    "payments": "Intégration Stripe/Polar",
    "database": "Schéma de base de données (Drizzle)",
    "marketing": "Composants marketing",
    "updates": "Mises à jour à vie"
  },
  "Auth": {
    "loginTitle": "Bon retour",
    "loginDescription": "Connectez-vous à votre compte",
    "signupTitle": "Créez votre compte",
    "signupDescription": "Commencez votre voyage aujourd'hui",
    "forgotPasswordTitle": "Mot de passe oublié",
    "forgotPasswordDescription": "Nous vous enverrons un lien de réinitialisation",
    "resetPasswordTitle": "Réinitialiser le mot de passe",
    "resetPasswordDescription": "Entrez votre nouveau mot de passe",
    "emailLabel": "Email",
    "emailPlaceholder": "vous@exemple.com",
    "passwordLabel": "Mot de passe",
    "passwordPlaceholder": "Entrez votre mot de passe",
    "confirmPasswordLabel": "Confirmer le mot de passe",
    "confirmPasswordPlaceholder": "Confirmez votre mot de passe",
    "nameLabel": "Nom complet",
    "namePlaceholder": "Jean Dupont",
    "rememberMe": "Se souvenir de moi",
    "forgotPassword": "Mot de passe oublié ?",
    "noAccount": "Pas de compte ?",
    "hasAccount": "Vous avez déjà un compte ?",
    "loginButton": "Se connecter",
    "signupButton": "S'inscrire",
    "resetButton": "Envoyer le lien",
    "newPasswordButton": "Définir le nouveau mot de passe",
    "orContinueWith": "Ou continuer avec",
    "google": "Google",
    "github": "GitHub",
    "discord": "Discord",
    "nameLength": "Le nom doit comporter au moins 2 caractères.",
    "sessionExpired": "Votre session a expiré. Veuillez demander un nouveau lien de réinitialisation.",
    "validEmail": "Veuillez entrer une adresse email valide.",
    "passwordLength": "Le mot de passe doit comporter au moins 8 caractères.",
    "passwordsNoMatch": "Les mots de passe ne correspondent pas",
    "acceptTerms": "Vous devez accepter les conditions générales.",
    "welcomeBack": "Bon retour",
    "enterCredentials": "Entrez vos identifiants pour accéder à votre espace de travail.",
    "signInEmail": "Se connecter avec Email et Mot de passe",
    "signInMagic": "Se connecter avec Magic Link",
    "signInPasskey": "Se connecter avec Passkey",
    "checkEmailMagic": "Vérifiez votre email pour le lien magique !",
    "magicLinkError": "Veuillez entrer un email valide pour la connexion par lien magique.",
    "createAccount": "Créer un compte",
    "creatingAccount": "Création du compte...",
    "checkEmailConfirm": "Vérifiez votre email pour confirmer votre compte !",
    "logInHere": "Connectez-vous ici",
    "claimAccess": "Réclamez votre accès",
    "getStartedFree": "Commencez avec votre compte gratuit. Aucune carte de crédit requise.",
    "yourFullName": "Votre Nom Complet",
    "yourEmail": "Votre Email",
    "createPassword": "Créer un Mot de passe",
    "confirmYourPassword": "Confirmez votre Mot de passe",
    "bySigningUp": "En vous inscrivant, vous acceptez nos",
    "terms": "Conditions d'Utilisation",
    "privacy": "Politique de Confidentialité",
    "and": "et",
    "backToLogin": "Retour à la connexion",
    "enterVerifiedEmail": "Entrez votre email vérifié pour recevoir un lien de récupération sécurisé.",
    "sendResetLink": "Envoyer le Lien de Réinitialisation",
    "resetLinkSent": "Lien de Réinitialisation Envoyé",
    "checkEmailReset": "Vérifiez votre email pour les instructions de réinitialisation.",
    "setNewPassword": "Définir un Nouveau Mot de passe",
    "chooseStrongPassword": "Choisissez un mot de passe fort pour protéger votre compte.",
    "newPassword": "Nouveau Mot de passe",
    "confirmPassword": "Confirmer le Mot de passe",
    "updatePassword": "Mettre à jour le Mot de passe",
    "passwordUpdated": "Mot de passe mis à jour avec succès",
    "allSet": "C'est tout bon !",
    "passwordUpdatedDesc": "Votre mot de passe a été mis à jour. Redirection vers la page de connexion...",
    "goToLogin": "Aller à la Connexion",
    "secureWorkspace": "Sécurisez votre",
    "workspace": "espace de travail.",
    "secureDesc": "Définissez un mot de passe robuste pour mieux protéger vos données, agents et clés API.",
    "verifying": "Vérification du lien de réinitialisation...",
    "invalidLink": "Lien de Réinitialisation Invalide",
    "requestNewLink": "Demander un Nouveau Lien",
    "shipNextSaaS": "Expédiez votre prochain SaaS",
    "minutesWithAI": "en quelques minutes avec l'IA.",
    "joinHighGrowth": "Rejoignez les développeurs à forte croissance qui construisent la prochaine génération d'applications intelligentes. Votre stack est prêt.",
    "launchBigIdea": "Lancez votre prochaine",
    "ideaToday": "grande idée aujourd'hui.",
    "shipFaster": "Tout ce dont vous avez besoin pour expédier des applications IA en quelques jours, pas des mois. Rejoignez le 1% des développeurs les plus rapides.",
    "dontWorry": "Ne vous inquiétez pas,",
    "gotYou": "on gère.",
    "verifyIdentity": "Cela arrive aux meilleurs. Nous vérifierons votre identité et vous ramènerons à la construction en quelques secondes.",
    "signUpWith": "S'inscrire avec",
    "loginWith": "Se connecter avec",
    "passkeyFailed": "La connexion Passkey a échoué",
    "failedConnect": "Échec de la connexion avec {provider}.",
    "mfaTitle": "Vérification en deux étapes",
    "mfaDesc": "Entrez le code à 6 chiffres de votre application d'authentification pour compléter la connexion.",
    "mfaVerify": "Vérifier",
    "mfaVerifying": "Vérification...",
    "mfaSuccess": "Vérification réussie !",
    "mfaInvalid": "Code invalide. Veuillez réessayer.",
    "mfaUseDifferent": "Utiliser une autre méthode de connexion",
    "strengthTitle": "Force du mot de passe",
    "strengthWeak": "Faible",
    "strengthFair": "Moyen",
    "strengthGood": "Bon",
    "strengthStrong": "Fort",
    "brandingTitle": "Ne vous inquiétez pas,",
    "brandingHighlight": "on gère.",
    "brandingDesc": "Cela arrive aux meilleurs. Nous vérifierons votre identité et vous ramènerons à la construction en quelques secondes.",
    "passkeyOptionsFailed": "Échec de l'obtention des options d'authentification",
    "passkeyVerifyFailed": "Échec de la vérification de l'authentification",
    "Testimonials": {
      "0": {
        "author": "Sarah Chen",
        "role": "Lead Produit chez TechFlow",
        "body": "Ce kit de démarrage nous a fait gagner des semaines de développement. Les designs authentifiés et les composants du tableau de bord sont prêts pour la production."
      },
      "1": {
        "author": "Michael Ross",
        "role": "Lead Frontend chez Designify",
        "body": "L'attention aux détails dans l'interface est incroyable. Les effets de verre et les animations rendent notre application instantanément premium."
      },
      "2": {
        "author": "Jessica Wu",
        "role": "Fondatrice chez ScaleAI",
        "body": "Enfin un starter Next.js qui inclut vraiment tout ce dont vous avez besoin. Les intégrations d'authentification et de paiement sont impeccables."
      },
      "3": {
        "author": "David Park",
        "role": "CTO chez DevScale",
        "body": "L'intégration API était parfaite. Nous avons migré toute notre base d'utilisateurs en moins de 4 heures. C'est rare de voir une telle qualité de code."
      },
      "4": {
        "author": "Elena Rodriguez",
        "role": "Indie Hacker",
        "body": "Le meilleur investissement pour mon SaaS. Le système de styles vaut à lui seul le prix. J'ai lancé deux projets en un seul week-end."
      },
      "5": {
        "author": "James Wilson",
        "role": "Senior Dev chez EnterpriseInc",
        "body": "La qualité du code est de premier ordre. Entièrement typé, architecture propre et facile à étendre. C'est maintenant notre standard interne."
      }
    }
  },
  "Invite": {
    "title": "Invitation invalide",
    "description": "Ce lien d'invitation est invalide ou a expiré."
  },
  "Contact": {
    "title": "Contactez-nous",
    "metaTitle": "Contactez-nous | {company}",
    "metaDescription": "Contactez notre équipe pour du support ou des demandes.",
    "description": "Vous avez une question ou un commentaire ? Nous aimerions vous entendre.",
    "emailTitle": "Envoyez-nous un email",
    "emailDesc": "Notre équipe amicale est là pour vous aider.",
    "visitTitle": "Visitez-nous",
    "visitDesc": "Venez dire bonjour à nos bureaux.",
    "visitAddress": "100 Smith Street<br />Collingwood VIC 3066 AU",
    "callTitle": "Appelez-nous",
    "callDesc": "Lun-Ven de 8h à 17h.",
    "nameLabel": "Votre nom",
    "namePlaceholder": "Jean Dupont",
    "emailLabel": "Email",
    "emailPlaceholder": "vous@exemple.com",
    "subjectLabel": "Sujet",
    "subjectPlaceholder": "De quoi s'agit-il ?",
    "messagePlaceholder": "Dites-nous ce que vous pensez...",
    "submit": "Envoyer le message",
    "success": "Message envoyé !",
    "successDesc": "Merci de nous avoir contactés. Nous vous répondrons bientôt.",
    "error": "Erreur lors de l'envoi du message. Veuillez réessayer.",
    "sendTitle": "Envoyez-nous un message",
    "sendDesc": "Vous avez une question ou une proposition ? Remplissez le formulaire ci-dessous.",
    "sending": "Envoi...",
    "submitting": "Envoi...",
    "placeholders": {
      "name": "Jean Dupont",
      "email": "jean@exemple.com",
      "subject": "De quoi s'agit-il ?",
      "message": "Dites-nous..."
    },
    "messageLabel": "Message",
    "labels": {
      "name": "Nom",
      "email": "Email",
      "subject": "Sujet",
      "message": "Message"
    }
  },
  "Waitlist": {
    "title": "Rejoindre la liste d'attente",
    "description": "Soyez le premier informé lors de notre lancement.",
    "emailPlaceholder": "Entrez votre email",
    "join": "Rejoindre la liste",
    "joining": "Inscription...",
    "success": "Vous êtes sur la liste !",
    "successDesc": "Nous vous informerons dès le lancement.",
    "addAnother": "Ajouter un autre email",
    "errorJoin": "Erreur lors de l'inscription",
    "errorGeneric": "Une erreur inattendue s'est produite. Veuillez réessayer."
  },
  "Blog": {
    "title": "Blog",
    "description": "Informations, tutoriels et mises à jour de l'équipe {company}.",
    "noPosts": "Aucun article trouvé. Revenez bientôt !",
    "readMore": "Lire la suite",
    "back": "Retour au Blog",
    "metaTitle": "Blog | {company}",
    "metaDescription": "Informations, tutoriels et mises à jour de l'équipe {company}.",
    "postNotFound": "Article non trouvé",
    "backToBlog": "Retour au Blog"
  },
  "Legal": {
    "Cookies": {
      "title": "Politique de Cookies",
      "description": "Découvrez comment nous utilisons les cookies pour améliorer votre expérience."
    },
    "Privacy": {
      "title": "Politique de Confidentialité",
      "description": "Lisez notre Politique de Confidentialité pour comprendre comment nous collectons et utilisons vos données."
    },
    "Terms": {
      "title": "Conditions d'Utilisation",
      "description": "Lisez nos Conditions d'Utilisation pour comprendre les règles d'utilisation de notre site."
    },
    "lastUpdated": "Dernière mise à jour : ",
    "notPublished": "Le document {doc} n'a pas encore été publié.",
    "checkBack": "Veuillez revenir plus tard ou contacter le support."
  },
  "Pricing": {
    "title": "Tarifs simples et transparents",
    "description": "Choisissez le plan qui correspond à vos besoins. Pas de frais cachés.",
    "monthly": "Mensuel",
    "yearly": "Annuel",
    "lifetime": "À vie",
    "perMonth": "/mois",
    "perYear": "/an",
    "oneTime": "paiement unique",
    "free": "Gratuit",
    "popular": "Le plus populaire",
    "getStarted": "Commencer",
    "currentPlan": "Plan actuel",
    "upgrade": "Mettre à niveau",
    "savePercent": "Économisez {percent}%",
    "errorCheckout": "Erreur lors de l'initialisation du paiement",
    "errorGeneric": "Quelque chose s'est mal passé. Veuillez réessayer.",
    "ariaMonthly": "Passer au mensuel",
    "ariaYearly": "Passer à l'annuel",
    "Section": {
      "monthly": "Mensuel",
      "yearly": "Annuel",
      "mostPopular": "Le plus populaire",
      "lifetime": "Obtenez l'offre à vie pour seulement {price}.",
      "ctaFree": "Commencer Gratuitement",
      "ctaPaid": "Commencer",
      "processing": "Traitement...",
      "savePercent": "Économisez {percent}%"
    },
    "Tiers": {
      "free": {
        "name": "Gratuit",
        "description": "Parfait pour commencer",
        "features": {
          "0": "Jusqu'à 3 projets",
          "1": "Analytiques de base",
          "2": "Support communautaire",
          "3": "1Go de stockage"
        }
      },
      "starter": {
        "name": "Starter",
        "description": "Pour les hackers indépendants et fondateurs solos.",
        "features": {
          "0": "Jusqu'à 10 projets",
          "1": "Analytiques avancées",
          "2": "Support par email",
          "3": "5Go de stockage",
          "4": "Domaines personnalisés"
        }
      },
      "pro": {
        "name": "Pro",
        "description": "Pour les petites agences et équipes",
        "features": {
          "0": "Projets illimités",
          "1": "Analytiques avancées",
          "2": "Support email prioritaire",
          "3": "25Go de stockage",
          "4": "Domaines personnalisés",
          "5": "Accès API",
          "6": "Collaboration d'équipe (jusqu'à 5)"
        }
      }
    }
  },
  "Roi": {
    "hoursLabel": "Heures Économisées (par projet)",
    "hoursDesc": "Estimez combien de temps le modèle vous fait gagner.",
    "rateLabel": "Taux Horaire ($)",
    "rateDesc": "Votre taux de facturation moyen.",
    "totalLabel": "Valeur Totale",
    "totalSavedDesc": "économisé par projet"
  },
  "Comparison": {
    "featureHeader": "Fonctionnalité"
  },
  "FAQ": {
    "title": "Questions Fréquentes",
    "description": "Tout ce que vous devez savoir sur la facturation et les abonnements.",
    "items": {
      "0": {
        "question": "Puis-je annuler à tout moment ?",
        "answer": "Oui, vous pouvez annuler votre abonnement à tout moment. Nous rembourserons même votre dernier paiement si vous n'êtes pas satisfait dans les 14 jours."
      },
      "1": {
        "question": "Proposez-vous un essai gratuit ?",
        "answer": "Oui, nous proposons un essai gratuit de {days} jours pour le plan Pro. Aucune carte de crédit requise pour commencer."
      },
      "2": {
        "question": "Quelles méthodes de paiement acceptez-vous ?",
        "answer": "Nous acceptons toutes les principales cartes de crédit, PayPal et Apple Pay via Stripe."
      },
      "3": {
        "question": "Puis-je changer de plan plus tard ?",
        "answer": "Absolument ! Vous pouvez mettre à niveau ou rétrograder votre plan à tout moment depuis votre tableau de bord."
      },
      "4": {
        "question": "Proposez-vous des offres à vie ?",
        "answer": "Oui ! Nous proposons des options d'achat unique à vie pour certains plans. Consultez les cartes de tarifs pour la disponibilité."
      },
      "5": {
        "question": "Que comprend le stack de démarrage ?",
        "answer": "Vous obtenez une app Next.js 14 entièrement configurée avec Authentification (Supabase), Base de Données (Drizzle), Paiements (Stripe/Lemon Squeezy), Marketing par email et une bibliothèque complète d'UI Marketing/Tableau de bord."
      },
      "6": {
        "question": "Dois-je connaître TypeScript ?",
        "answer": "Oui, tout le projet est écrit en TypeScript pour la sécurité de type et une meilleure expérience de développement. Si vous connaissez React, apprendre TS avec ce stack est très intuitif."
      },
      "7": {
        "question": "Puis-je utiliser ceci pour des projets illimités ?",
        "answer": "Oui ! Une fois que vous avez acheté le modèle, vous pouvez l'utiliser pour autant de projets personnels ou commerciaux que vous le souhaitez. Il n'y a pas de frais récurrents pour nous."
      },
      "8": {
        "question": "Comment déployer ceci ?",
        "answer": "Nous recommandons Vercel pour le frontend/edge functions et Supabase pour la base de données. Le stack est livré avec un guide de déploiement pour être en ligne en moins de 5 minutes."
      },
      "9": {
        "question": "Est-ce mis à jour régulièrement ?",
        "answer": "Oui, vous bénéficiez de mises à jour à vie. Lorsque nous publions de nouvelles fonctionnalités ou mettons à jour vers des versions plus récentes de Next.js, vous aurez accès au journal des modifications et aux guides de migration."
      }
    }
  },
  "Metadata": {
    "homeTitle": "La plateforme d'entreprise pour créer des SaaS avec des Agents IA",
    "pricingTitle": "Tarifs",
    "blogTitle": "Blog",
    "contactTitle": "Contactez-nous",
    "loginTitle": "Se connecter",
    "loginDesc": "Connectez-vous à votre compte",
    "signupTitle": "S'inscrire",
    "signupDesc": "Créez un nouveau compte",
    "forgotPasswordTitle": "Mot de passe oublié",
    "forgotPasswordDesc": "Réinitialisez votre mot de passe",
    "resetPasswordTitle": "Réinitialiser le mot de passe",
    "resetPasswordDesc": "Entrez votre nouveau mot de passe"
  },
  "Organization": {
    "inviteSubject": "Vous êtes invité à rejoindre {orgName}",
    "inviteTitle": "Vous avez été invité !",
    "inviteBody": "<strong>{inviterName}</strong> vous a invité à rejoindre <strong>{orgName}</strong>.",
    "defaultInviter": "Un membre de l'équipe",
    "inviteClick": "Cliquez sur le bouton ci-dessous pour accepter l'invitation :",
    "acceptInvite": "Accepter l'invitation",
    "inviteExpiry": "Cette invitation expire dans 7 jours.",
    "createAccountHint": "Si vous n'avez pas de compte, vous pourrez en créer un."
  },
  "Pagination": {
    "previous": "Précédent",
    "next": "Suivant",
    "morePages": "Plus de pages",
    "previousLabel": "Aller à la page précédente",
    "nextLabel": "Aller à la page suivante"
  },
  "CommandPalette": {
    "title": "Palette de commandes",
    "description": "Rechercher une commande à exécuter..."
  },
  "SuperAdmin": {
    "dashboard": {
      "title": "Tableau de Bord Admin",
      "description": "Bienvenue dans la zone d'administration."
    },
    "nav": {
      "menu": "Menu d'Administration",
      "posts": "Articles de Blog",
      "affiliates": "Affiliés",
      "conversations": "Conversations IA",
      "tickets": "Tickets de Support",
      "analytics": "Analytiques",
      "system": "État du Système",
      "legal": "Documents Légaux",
      "knowledgeBase": "Base de Connaissances",
      "waitlist": "Liste d'Attente",
      "contacts": "Soumissions de Contact",
      "users": "Utilisateurs",
      "organizations": "Organisations",
      "webhooks": "Webhooks"
    },
    "conversations": {
      "title": "Conversations IA",
      "description": "Surveiller et gérer les conversations des utilisateurs avec l'assistant de support IA",
      "stats": {
        "total": "Total des Conversations",
        "fromSupport": "Depuis les tickets de support",
        "active": "Actives",
        "live": "En direct",
        "resolved": "Résolues",
        "done": "Terminées",
        "escalated": "Escaladées",
        "actionReq": "Action Requise"
      },
      "panel": {
        "selectTitle": "Sélectionnez une conversation",
        "selectDesc": "Choisissez une conversation dans la liste pour voir les détails",
        "unknownUser": "Utilisateur Inconnu",
        "aiConversation": "Conversation IA",
        "justNow": "À l'instant"
      }
    },
    "knowledgeBase": {
      "title": "Base de Connaissances",
      "description": "Gérez les connaissances de l'IA. Les documents téléchargés ici sont automatiquement intégrés et utilisés pour les réponses RAG.",
      "metaTitle": "Base de Connaissances | Admin",
      "metaDescription": "Gérer les documents RAG pour l'agent de support IA."
    },
    "contacts": {
      "title": "Soumissions de Contact",
      "description": "Gérer les demandes entrantes ({count} total)",
      "metaTitle": "Soumissions de Contact | Admin",
      "metaDescription": "Gérer les messages du formulaire de contact",
      "table": {
        "status": "Statut",
        "sender": "Expéditeur",
        "subject": "Sujet",
        "date": "Date",
        "actions": "Actions",
        "copyAll": "Copier tous les emails",
        "empty": {
          "title": "Pas encore de messages",
          "description": "Les nouvelles soumissions de formulaire de contact apparaîtront ici. Revenez plus tard !"
        },
        "viewDetails": "Voir les Détails",
        "delete": "Supprimer",
        "copySuccess": "Email copié !",
        "copyAllSuccess": "{count} emails copiés !",
        "deleteConfirm": "Êtes-vous sûr de vouloir supprimer cette soumission ?",
        "deleteSuccess": "Soumission supprimée",
        "deleteError": "Échec de la suppression"
      },
      "sheet": {
        "replyViaEmail": "Répondre par Email",
        "sender": "Expéditeur",
        "message": "Message",
        "adminControls": "Contrôles Admin",
        "status": "Statut",
        "internalNotes": "Notes Internes",
        "notesPlaceholder": "Ajouter des notes privées ici...",
        "cancel": "Annuler",
        "save": "Enregistrer les modifications",
        "updateSuccess": "Soumission mise à jour",
        "updateError": "Échec de la mise à jour",
        "statuses": {
          "new": "Nouveau",
          "read": "Lu",
          "replied": "Répondu",
          "archived": "Archivé"
        }
      }
    },
    "affiliates": {
      "title": "Gestion des Affiliés",
      "description": "Gérer les candidatures d'affiliés et les paiements",
      "stats": {
        "total": "Total des Affiliés",
        "pendingApps": "Candidatures en Attente",
        "pendingPayouts": "Paiements en Attente"
      },
      "tabs": {
        "applications": "Candidatures",
        "payouts": "Paiements",
        "all": "Tous les Affiliés"
      },
      "applications": {
        "title": "Candidatures d'Affiliés",
        "description": "Examiner et approuver les nouvelles demandes d'affiliation.",
        "empty": "Aucune candidature en attente trouvée.",
        "table": {
          "user": "Utilisateur",
          "code": "Code",
          "note": "Note",
          "date": "Date",
          "actions": "Actions"
        },
        "toast": {
          "approved": "Affilié approuvé avec succès",
          "rejected": "Affilié rejeté",
          "error": "Échec de la mise à jour de la candidature"
        }
      },
      "payouts": {
        "title": "Demandes de Paiement",
        "description": "Traiter les demandes de paiement en attente.",
        "empty": "Aucun paiement en attente trouvé.",
        "table": {
          "affiliate": "Affilié",
          "amount": "Montant",
          "method": "Méthode",
          "details": "Détails",
          "date": "Demandé",
          "action": "Action",
          "process": "Traiter"
        },
        "toast": {
          "processed": "Paiement traité avec succès",
          "error": "Échec du traitement du paiement"
        }
      },
      "all": {
        "title": "Tous les Affiliés",
        "description": "Voir tous les affiliés enregistrés et leur statut.",
        "table": {
          "user": "Utilisateur",
          "code": "Code",
          "status": "Statut",
          "created": "Rejoint"
        }
      },
      "modals": {
        "approve": {
          "title": "Approuver l'Affilié",
          "description": "Définir le taux de commission pour cet affilié.",
          "rateLabel": "Taux de Commission (%)",
          "cancel": "Annuler",
          "confirm": "Approuver"
        },
        "reject": {
          "title": "Rejeter la Candidature",
          "description": "Êtes-vous sûr de vouloir rejeter cette candidature ?",
          "reasonLabel": "Raison (Optionnel)",
          "placeholder": "Pourquoi est-ce rejeté ?",
          "cancel": "Annuler",
          "confirm": "Rejeter"
        },
        "payout": {
          "title": "Traiter le Paiement",
          "description": "Entrez les détails de la transaction pour marquer ce paiement comme terminé.",
          "txLabel": "ID de Transaction (Optionnel)",
          "placeholder": "ex. tx_123456789",
          "cancel": "Annuler",
          "confirm": "Marquer comme Payé"
        }
      },
      "errors": {
        "generic": "Une erreur est survenue. Veuillez réessayer."
      }
    },
    "posts": {
      "title": "Articles de Blog",
      "description": "Gérez le contenu de votre blog.",
      "create": "Créer un Article",
      "table": {
        "title": "Titre",
        "slug": "Slug",
        "status": "Statut",
        "date": "Date",
        "actions": "Actions",
        "empty": "Aucun article trouvé.",
        "published": "Publié",
        "draft": "Brouillon",
        "deleteConfirm": "Êtes-vous sûr de vouloir supprimer \"{title}\" ?",
        "deleteSuccess": "Article supprimé",
        "deleteError": "Échec de la suppression de l'article"
      },
      "editor": {
        "createTitle": "Créer un Nouvel Article",
        "editTitle": "Modifier l'Article",
        "description": "Écrivez et publiez du contenu pour votre blog.",
        "back": "Retour aux Articles",
        "titleLabel": "Titre de l'Article",
        "titlePlaceholder": "Entrez le titre",
        "slugLabel": "Slug",
        "excerptLabel": "Extrait",
        "excerptPlaceholder": "Bref résumé pour le SEO et les aperçus",
        "coverImageLabel": "URL de l'Image de Couverture",
        "contentPlaceholder": "Commencez à écrire votre contenu incroyable ici (Markdown supporté)...",
        "published": "Publié",
        "draft": "Brouillon",
        "saveDraft": "Enregistrer le Brouillon",
        "updatePublish": "Mettre à jour et Publier",
        "publish": "Publier",
        "validationError": "Veuillez remplir le titre, le slug et le contenu",
        "publishSuccess": "Article publié avec succès !",
        "draftSuccess": "Brouillon enregistré avec succès !",
        "saveError": "Échec de l'enregistrement de l'article"
      }
    },
    "legal": {
      "title": "Générateur Légal",
      "description": "Générez et gérez des documents légaux avec Gemini AI.",
      "tabs": {
        "privacy": "Politique de Confidentialité",
        "terms": "Conditions d'Utilisation",
        "cookie": "Politique de Cookies",
        "refund": "Politique de Remboursement"
      },
      "toasts": {
        "saveSuccess": "Document enregistré avec succès",
        "saveError": "Échec de l'enregistrement du document",
        "generateSuccess": "Document Généré",
        "generateDesc": "Nouvelle version de {doc} créée avec l'IA.",
        "generateError": "Génération Échouée",
        "generateErrorDesc": "Échec de la génération du document. Veuillez réessayer.",
        "publishSuccess": "Document Publié",
        "publishDesc": "{title} est maintenant en ligne.",
        "publishError": "Publication Échouée",
        "publishErrorDesc": "Échec de la publication du document."
      },
      "editor": {
        "lastUpdated": "Version {version} • Dernière mise à jour {date}",
        "noDoc": "Aucun document généré pour le moment",
        "published": "Publié",
        "draft": "Brouillon",
        "generate": "Générer avec Gemini",
        "publish": "Publier Maintenant",
        "viewApi": "Voir API JSON",
        "editorLabel": "Éditeur",
        "autoSave": "Les modifications sont enregistrées automatiquement.",
        "previewLabel": "Aperçu",
        "empty": "Aucun document généré pour le moment. Cliquez sur le bouton générer pour en créer un avec l'IA."
      }
    },
    "analytics": {
      "title": "Tableau de Bord Analytique",
      "description": "Utilisation de l'API en temps réel et métriques de performance.",
      "live": "En direct",
      "charts": {
        "requests": "Total des Requêtes",
        "count": "Compte",
        "requestsOverTime": "Requêtes au fil du temps",
        "topEndpoints": "Meilleurs Endpoints",
        "noData": "Pas de données disponibles pour cette période"
      },
      "stats": {
        "totalRequests": "Total des Requêtes",
        "allTime": "Tout le temps",
        "successRate": "Taux de Succès",
        "healthy": "Sain",
        "needsAttention": "Nécessite Attention",
        "issues": "Problèmes Détectés",
        "avgResponseTime": "Temps de Réponse Moyen",
        "fast": "Rapide",
        "slow": "Lent",
        "good": "Bon",
        "degraded": "Dégradé",
        "errors": "Nombre d'Erreurs",
        "failedRequests": "Requêtes échouées"
      },
      "table": {
        "topUsers": "Meilleurs Utilisateurs",
        "rank": "Rang",
        "userId": "ID Utilisateur",
        "requests": "Requêtes",
        "noData": "Aucun utilisateur trouvé",
        "loadError": "Échec du chargement des données analytiques"
      }
    },
    "system": {
      "title": "État du Système",
      "description": "Surveiller les dépendances critiques du système",
      "refresh": "Actualiser",
      "overallHealth": "Santé Globale",
      "lastChecked": "Dernière vérification",
      "uptime": "Temps de disponibilité",
      "error": "Erreur :",
      "dependencies": {
        "database": "Base de Données",
        "redis": "Cache Redis",
        "paymentProvider": "Fournisseur de Paiement",
        "backgroundJobs": "Tâches en Arrière-plan"
      },
      "maintenance": {
        "title": "Actions de Maintenance",
        "resetUsage": "Réinitialiser l'Utilisation des Crédits",
        "resetUsageDesc": "Déclencher manuellement la réinitialisation des crédits pour tous les utilisateurs.",
        "triggerReset": "Déclencher la Réinitialisation"
      },
      "systemInfo": {
        "title": "Information Système",
        "version": "Version",
        "environment": "Environnement"
      },
      "failedFetch": "Échec de la récupération de l'état du système"
    },
    "tickets": {
      "title": "Tickets de Support",
      "description": "Gérer et répondre aux demandes de support utilisateur."
    },
    "organizations": {
      "title": "Organisations",
      "description": "Gérer toutes les organisations de la plateforme.",
      "descriptionWithCount": "Gérer les organisations et les équipes de la plateforme ({count} total)",
      "searchPlaceholder": "Rechercher des organisations...",
      "table": {
        "organization": "Organisation",
        "owner": "Propriétaire",
        "subscription": "Abonnement",
        "members": "Membres",
        "created": "Créé",
        "actions": "Actions",
        "empty": "Aucune organisation trouvée.",
        "seats": "sièges",
        "copyId": "Copier l'ID",
        "viewDetails": "Voir les Détails",
        "delete": "Supprimer l'Organisation",
        "deleteConfirmTitle": "Êtes-vous absolument sûr ?",
        "deleteConfirmDesc": "Cette action est irréversible. Cela supprimera définitivement l'organisation et toutes les données, membres et invitations associés.",
        "cancel": "Annuler",
        "deleting": "Suppression...",
        "deleteSuccess": "Organisation supprimée avec succès",
        "deleteError": "Échec de la suppression de l'organisation",
        "idCopied": "ID copié dans le presse-papier",
        "unknown": "Inconnu",
        "na": "N/A"
      },
      "sheet": {
        "title": "Membres de l'Organisation",
        "description": "Voir tous les membres appartenant à cette organisation.",
        "membersList": "Membres ({count})",
        "empty": "Aucun membre trouvé dans cette organisation.",
        "fetchError": "Échec du chargement des membres",
        "loadError": "Échec du chargement des détails de l'organisation",
        "unknownUser": "Utilisateur Inconnu"
      }
    },
    "users": {
      "title": "Utilisateurs",
      "description": "Gérer les utilisateurs et les permissions de la plateforme.",
      "searchPlaceholder": "Rechercher des utilisateurs...",
      "table": {
        "user": "Utilisateur",
        "subscription": "Abonnement",
        "joined": "Rejoint",
        "actions": "Actions",
        "empty": "Aucun utilisateur trouvé.",
        "copyId": "Copier l'ID Utilisateur",
        "impersonate": "Usurper l'Identité",
        "impersonateConfirmTitle": "Usurper l'Identité",
        "impersonateConfirmDesc": "Vous êtes sur le point de vous connecter en tant que {email}. Continuer ?",
        "cancel": "Annuler",
        "confirm": "Confirmer"
      }
    },
    "waitlist": {
      "title": "Liste d'Attente",
      "description": "Gérer les inscriptions sur liste d'attente",
      "descriptionWithCount": "Gérer les inscriptions avant lancement ({count} total)",
      "table": {
        "email": "Email",
        "source": "Source",
        "signedUp": "Inscrit",
        "actions": "Actions",
        "empty": "Aucune inscription sur liste d'attente pour le moment.",
        "copyAll": "Copier tous les emails",
        "copy": "Copier l'Email",
        "copySuccess": "Email copié !",
        "copyAllSuccess": "{count} emails copiés !",
        "remove": "Supprimer",
        "removedSuccess": "Supprimé de la liste d'attente",
        "removeError": "Échec de la suppression"
      },
      "fetchError": "Échec de la récupération de la liste d'attente"
    },
    "webhooks": {
      "title": "Journaux Webhooks",
      "description": "Surveiller les livraisons de webhooks et réessayer les échecs",
      "refresh": "Actualiser",
      "retryInitiated": "Réessaie du webhook initié",
      "retryError": "Échec du nouvel essai du webhook",
      "loadError": "Échec du chargement des journaux de webhook",
      "stats": {
        "total": "Total des webhooks",
        "success": "Succès",
        "failed": "Échec",
        "pending": "En attente"
      },
      "filters": {
        "title": "Filtres",
        "provider": "Fournisseur",
        "allProviders": "Tous les Fournisseurs",
        "status": "Statut",
        "allStatuses": "Tous les Statuts",
        "statusOptions": {
          "success": "Succès",
          "failed": "Échec",
          "pending": "En attente",
          "processing": "Traitement"
        }
      },
      "table": {
        "recent": "Webhooks Récents",
        "provider": "Fournisseur",
        "eventType": "Type d'Événement",
        "status": "Statut",
        "attempts": "Tentatives",
        "duration": "Durée",
        "created": "Créé",
        "actions": "Actions",
        "empty": "Aucun journal de webhook trouvé",
        "retry": "Réessayer Webhook",
        "errorMessage": "Message d'Erreur",
        "eventId": "ID Événement",
        "lastAttempt": "Dernière Tentative"
      }
    }
  },
  "Support": {
    "title": "Assistance",
    "tickets": {
      "title": "Tickets de Support",
      "description": "Voir et gérer vos tickets de support",
      "trackDescription": "Suivez et gérez vos demandes de support.",
      "create": {
        "button": "Nouveau Ticket",
        "title": "Créer un Ticket de Support",
        "description": "Décrivez votre problème et nous vous répondrons dès que possible.",
        "subject": "Sujet",
        "subjectPlaceholder": "Bref résumé du problème",
        "category": "Catégorie",
        "priority": "Priorité",
        "descriptionLabel": "Description",
        "descriptionPlaceholder": "Veuillez fournir des détails sur votre problème...",
        "cancel": "Annuler",
        "submit": "Soumettre le Ticket",
        "success": "Ticket créé avec succès",
        "error": "Échec de la création du ticket",
        "validation": {
          "subject": "Veuillez entrer un sujet",
          "description": "Veuillez décrire votre problème"
        },
        "categories": {
          "general": "Général",
          "billing": "Facturation",
          "technical": "Technique",
          "feature_request": "Demande de Fonctionnalité",
          "bug": "Rapport de Bug"
        },
        "priorities": {
          "low": "Basse",
          "normal": "Normale",
          "high": "Élevée",
          "urgent": "Urgente"
        }
      },
      "table": {
        "id": "ID",
        "subject": "Sujet",
        "status": "Statut",
        "priority": "Priorité",
        "lastUpdated": "Dernière Mise à Jour",
        "statusValues": {
          "open": "Ouvert",
          "closed": "Fermé",
          "unknown": "Inconnu"
        },
        "priorityValues": {
          "normal": "Normale"
        }
      }
    }
  }
} as const;

export default messages;
