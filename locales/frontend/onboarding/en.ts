/**
 * Onboarding Locale (English)
 *
 * Contains translations for the multi-step onboarding flow.
 */
const messages = {
  Onboarding: {
    welcome: {
      title: "The First AI-Agent Friendly Stack!",
      subtitle: "Let's set up your profile to get started with {app_name}.",
      logoAlt: "{app_name} Logo",
    },
    steps: {
      profile: "Profile",
      role: "Role & Experience",
      goals: "Goals",
      usage: "Product Usage",
      completion: "Completion",
    },
    profile: {
      nameLabel: "Full Name (Required)",
      namePlaceholder: "Alap Putatunda",
      taglineLabel: "Bio in One Line (Optional)",
      taglinePlaceholder: "Full Stack Developer",
    },
    role: {
      title: "Tell us about yourself.",
      subtitle: "We'll customize your experience based on your role!",
      whichBestDescribes: "What describes you best?",
      experienceLevel: "Experience Level",
      roles: {
        developer: "Developer",
        designer: "Designer",
        manager: "Manager",
        founder: "Founder",
        student: "Student",
        other: "Other",
      },
      levels: {
        beginner: "Beginner",
        intermediate: "Intermediate",
        expert: "Expert",
      },
    },
    goals: {
      title: "What are your main goals?",
      subtitle: "Select all that apply. This helps us prioritize features.",
      items: {
        launch: "Launch a product",
        scale: "Scale my business",
        learn: "Learn new skills",
        manage: "Manage my team",
        portfolio: "Build portfolio",
      },
    },
    usage: {
      title: "How will you use {app_name}?",
      subtitle: "We'll tailor the workspace to your needs.",
      types: {
        personal: {
          label: "Personal Projects",
          desc: "Building for myself",
        },
        freelance: {
          label: "Freelance",
          desc: "Building for clients",
        },
        startup: {
          label: "Startup",
          desc: "Building a company",
        },
        enterprise: {
          label: "Enterprise",
          desc: "Large team collaboration",
        },
      },
    },
    completion: {
      title: "You're all set, {name}!",
      subtitle:
        "We've customized your workspace. Get ready to build something amazing.",
    },
    navigation: {
      next: "Next Step",
      continue: "Continue",
      complete: "Complete Setup",
      skip: "Skip Onboarding",
    },
  },
} as const;

export default messages;
