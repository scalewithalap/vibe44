/**
 * Onboarding Locale (Spanish)
 *
 * Contains translations for the multi-step onboarding flow.
 */
export default {
  welcome: {
    title: "¡La primera pila amigable con agentes de IA!",
    subtitle: "Configuremos tu perfil para comenzar con AgentNative.",
    logoAlt: "Logotipo de AgentNative",
  },
  steps: {
    profile: "Perfil",
    role: "Rol y Experiencia",
    goals: "Metas",
    usage: "Uso del Producto",
    completion: "Finalización",
  },
  profile: {
    nameLabel: "Nombre Completo (Requerido)",
    namePlaceholder: "Alap Putatunda",
    taglineLabel: "Biografía en una línea (Opcional)",
    taglinePlaceholder: "Desarrollador Full Stack",
    uploadAvatar: "Subir Avatar",
  },
  role: {
    title: "Cuéntanos sobre ti.",
    subtitle: "¡Personalizaremos tu experiencia según tu rol!",
    whichBestDescribes: "¿Qué te describe mejor?",
    experienceLevel: "Nivel de Experiencia",
    roles: {
      developer: "Desarrollador",
      designer: "Diseñador",
      manager: "Gerente",
      founder: "Fundador",
      student: "Estudiante",
      other: "Otro",
    },
    levels: {
      beginner: "Principiante",
      intermediate: "Intermedio",
      expert: "Experto",
    },
  },
  goals: {
    title: "¿Cuáles son tus metas principales?",
    subtitle:
      "Selecciona todas las que correspondan. Esto nos ayuda a priorizar funciones.",
    items: {
      launch: "Lanzar un producto",
      scale: "Escalar mi negocio",
      learn: "Aprender nuevas habilidades",
      manage: "Gestionar mi equipo",
      portfolio: "Construir portafolio",
    },
  },
  usage: {
    title: "¿Cómo usarás AgentNative?",
    subtitle: "Adaptaremos el espacio de trabajo a tus necesidades.",
    types: {
      personal: {
        label: "Proyectos Personales",
        desc: "Construyendo para mí",
      },
      freelance: {
        label: "Freelance",
        desc: "Construyendo para clientes",
      },
      startup: {
        label: "Startup",
        desc: "Construyendo una empresa",
      },
      enterprise: {
        label: "Empresa",
        desc: "Colaboración en gran equipo",
      },
    },
  },
  completion: {
    title: "¡Todo listo, {name}!",
    subtitle:
      "Hemos personalizado tu espacio de trabajo. Prepárate para construir algo increíble.",
    cta: "Ir al Panel",
  },
  navigation: {
    next: "Siguiente Paso",
    back: "Atrás",
    continue: "Continuar",
    complete: "Completar Configuración",
  },
} as const;
