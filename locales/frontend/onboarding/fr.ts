/**
 * Onboarding Locale (French)
 *
 * Contains translations for the multi-step onboarding flow.
 */
export default {
  welcome: {
    title: "La première pile adaptée aux agents IA !",
    subtitle: "Configurons votre profil pour commencer avec AgentNative.",
    logoAlt: "Logo AgentNative",
  },
  steps: {
    profile: "Profil",
    role: "Rôle et Expérience",
    goals: "Objectifs",
    usage: "Utilisation du Produit",
    completion: "Terminé",
  },
  profile: {
    nameLabel: "Nom Complet (Requis)",
    namePlaceholder: "Alap Putatunda",
    taglineLabel: "Biographie en une ligne (Optionnel)",
    taglinePlaceholder: "Développeur Full Stack",
    uploadAvatar: "Télécharger Avatar",
  },
  role: {
    title: "Parlez-nous de vous.",
    subtitle:
      "Nous personnaliserons votre expérience en fonction de votre rôle !",
    whichBestDescribes: "Qu'est-ce qui vous décrit le mieux ?",
    experienceLevel: "Niveau d'Expérience",
    roles: {
      developer: "Développeur",
      designer: "Designer",
      manager: "Manager",
      founder: "Fondateur",
      student: "Étudiant",
      other: "Autre",
    },
    levels: {
      beginner: "Débutant",
      intermediate: "Intermédiaire",
      expert: "Expert",
    },
  },
  goals: {
    title: "Quels sont vos principaux objectifs ?",
    subtitle:
      "Sélectionnez tout ce qui s'applique. Cela nous aide à prioriser les fonctionnalités.",
    items: {
      launch: "Lancer un produit",
      scale: "Développer mon entreprise",
      learn: "Apprendre de nouvelles compétences",
      manage: "Gérer mon équipe",
      portfolio: "Construire un portfolio",
    },
  },
  usage: {
    title: "Comment utiliserez-vous AgentNative ?",
    subtitle: "Nous adapterons l'espace de travail à vos besoins.",
    types: {
      personal: {
        label: "Projets Personnels",
        desc: "Construire pour moi-même",
      },
      freelance: {
        label: "Freelance",
        desc: "Construire pour des clients",
      },
      startup: {
        label: "Startup",
        desc: "Construire une entreprise",
      },
      enterprise: {
        label: "Entreprise",
        desc: "Collaboration en grande équipe",
      },
    },
  },
  completion: {
    title: "Tout est prêt, {name} !",
    subtitle:
      "Nous avons personnalisé votre espace de travail. Préparez-vous à construire quelque chose d'incroyable.",
    cta: "Aller au Tableau de Bord",
  },
  navigation: {
    next: "Étape Suivante",
    back: "Retour",
    continue: "Continuer",
    complete: "Terminer la Configuration",
  },
} as const;
