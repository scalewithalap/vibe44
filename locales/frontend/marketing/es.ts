/**
 * =============================================================================
 * FRONTEND LOCALE — Marketing (es)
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
 * @module locales/frontend/marketing/es
 * =============================================================================
 */

const messages = {
  Hero: {
    pill: "Bienvenido a {company}",
    title: "La plataforma empresarial para",
    titleHighlight: "Crear SaaS con Agentes de IA.",
    description:
      "Deja de pelear con integraciones. {company} te da la autenticación, pagos y UI preconstruidos para lanzar agentes de IA a toda velocidad.",
    primaryCta: "Empezar a construir",
    trustedBy: "Con la confianza de +500 Fundadores",
    altUser: "Usuario",
  },
  LandingPage: {
    bentoTitle: "Todo lo que necesitas",
    bentoDescription: "Un kit completo para aplicaciones SaaS modernas.",
    BentoItems: {
      analyticsTitle: "Panel de Análisis",
      analyticsDesc:
        "Insights en tiempo real sobre el comportamiento de usuarios e ingresos.",
      edgeTitle: "Red Global Edge",
      edgeDesc: "Despliega tu app en +100 regiones con un solo clic.",
      authTitle: "Autenticación Segura",
      authDesc: "Seguridad empresarial con soporte para SSO y MFA.",
      dbTitle: "Gestión de Base de Datos",
      dbDesc: "ORM tipado con migraciones y respaldos automáticos.",
      apiTitle: "API Instantánea",
      apiDesc:
        "Endpoints de API generados automáticamente para todos tus modelos de datos.",
      cmsTitle: "Gestión de Contenido",
      cmsDesc: "Sistema de blog y documentación integrado usando MDX.",
      scheduleTitle: "Programación Inteligente",
      scheduleDesc: "Integra calendarios y reservas sin esfuerzo.",
    },
    problemTitle: "Deja de reinventar la rueda",
    problemDescription:
      "Estás construyendo las mismas 10 funciones para cada proyecto. Basta.",
    painIntegration: "Infierno de integraciones",
    painIntegrationDesc:
      "Semanas peleando con webhooks de Stripe, autenticación de Supabase y proveedores de email en vez de construir tu producto.",
    painDesign: "Fatiga de diseño",
    painDesignDesc:
      "Horas ajustando variables CSS y configuraciones de modo oscuro para terminar con un sitio que se ve mediocre.",
    painSecurity: "Ansiedad de seguridad",
    painSecurityDesc:
      "Preocupándote por políticas RLS, protección de rutas API y respaldos de base de datos mientras intentas lanzar.",
    devTitle: "Los desarrolladores lo aman",
    devDescription:
      "Código limpio y tipado que es un placer usar. Sin abstracciones ocultas.",
    devTypeSafe: "Base de datos tipada",
    devTypeSafeDesc:
      "Usamos Drizzle ORM para seguridad de tipos completa desde la base de datos hasta el frontend.",
    waitlistCta: "Únete a la lista de espera",
    roiTitle: "Calcula tu ROI",
    roiDescription:
      "Descubre cuánto tiempo y dinero ahorras al empezar con una plantilla.",
    comparisonTitle: "No empieces desde cero",
    comparisonDescription:
      "¿Por qué construirlo tú mismo cuando puedes empezar en la meta?",
    comparisonCompetitor: "Desde cero",
    testimonialsTitle: "Amado por Fundadores",
    testimonialsDescription: "Esto es lo que dice la gente sobre el stack.",
    items: {
      "0": {
        body: "Esta plataforma transformó completamente cómo manejamos nuestros flujos. Las ganancias en eficiencia fueron inmediatas e innegables.",
        author: "Sarah Chen",
        role: "Líder de Producto en TechFlow",
      },
      "1": {
        body: "El sistema de diseño es simplemente de clase mundial. Nos permitió lanzar nuestro MVP en tiempo récord sin comprometer la calidad.",
        author: "Michael Ross",
        role: "Fundador, Designify",
      },
      "2": {
        body: "La escalabilidad era nuestra mayor preocupación, pero este stack manejó nuestro crecimiento de 10x sin un solo problema. Altamente recomendado.",
        author: "Elena Rodriguez",
        role: "CTO, ScaleUp Inc.",
      },
      "3": {
        body: "Cada componente es perfecto píxel a píxel. Ahorramos meses de desarrollo comenzando con esta base sólida.",
        author: "Jack Wilson",
        role: "Gerente de Ingeniería Senior, Vercel",
      },
      "4": {
        body: "La documentación es cristalina y el soporte de la comunidad es sobresaliente. Es raro encontrar un kit de inicio tan pulido.",
        author: "Jill Dave",
        role: "Arquitecto Frontend, Stripe",
      },
      "5": {
        body: "Desde la autenticación hasta los pagos, todo está preconfigurado perfectamente. Es el estándar de oro para el desarrollo web moderno.",
        author: "Alap Putatunda",
        role: "Desarrollador Full Stack, Independiente",
      },
      "6": {
        body: "Era escéptico al principio, pero las métricas de rendimiento hablan por sí mismas. Nuestras puntuaciones de lighthouse son consistentemente 100/100.",
        author: "Jane Smith",
        role: "Desarrollador Líder, Shopify",
      },
      "7": {
        body: "La integración con servicios de IA es perfecta. Construimos un agente sofisticado en días, no semanas.",
        author: "Jenny Wilson",
        role: "Investigador de IA, OpenAI",
      },
      "8": {
        body: "No es solo código; es una educación en mejores prácticas. He aprendido mucho solo estudiando cómo está armado este stack.",
        author: "James Kim",
        role: "Ingeniero de Software, Google",
      },
    },
    ctaTitle: "¿Listo para lanzar?",
    ctaDescription:
      "Obtén acceso de por vida a la plantilla configurada y empieza a construir hoy.",
    ctaCta: "Comenzar ahora",
  },
  Waitlist: {
    success: "¡Has sido añadido a la lista de espera!",
    alreadyJoined: "Ya estás en la lista de espera.",
    error:
      "Error al unirse a la lista de espera. Por favor, inténtalo de nuevo.",
    invalidEmail: "Dirección de correo electrónico inválida",
    emailPlaceholder: "Ingresa tu dirección de correo electrónico",
    join: "Unirse a la lista de espera",
    subscribers: "{count} personas esperando",
  },
  Features: {
    nextjs: "Next.js 16 + React 19",
    auth: "Autenticación preconfigurada",
    payments: "Integración Stripe/Polar",
    database: "Esquema de base de datos (Drizzle)",
    marketing: "Componentes de marketing",
    updates: "Actualizaciones de por vida",
  },
  Contact: {
    metaTitle: "Contáctanos",
    metaDescription:
      "Ponte en contacto con nuestro equipo para soporte, ventas o consultas generales.",
    phone: "+1 76489999213",
  },
  Pricing: {
    metaTitle: "Precios",
    metaDescription:
      "Precios simples y transparentes. Empieza gratis y escala a medida que creces.",
    title: "Precios simples y transparentes",
    description:
      "Elige el plan que se adapte a tus necesidades. Sin cargos ocultos.",
    monthly: "Mensual",
    yearly: "Anual",
    lifetime: "De por vida",
    perMonth: "/mes",
    perYear: "/año",
    oneTime: "pago único",
    free: "Gratis",
    popular: "Más popular",
    getStarted: "Comenzar",
    currentPlan: "Plan actual",
    upgrade: "Mejorar plan",
    savePercent: "Ahorra {percent}%",
    errorCheckout: "Error al iniciar el pago",
    errorGeneric: "Algo salió mal. Inténtalo de nuevo.",
    ariaMonthly: "Cambiar a mensual",
    ariaYearly: "Cambiar a anual",
    Section: {
      monthly: "Mensual",
      yearly: "Anual",
      mostPopular: "Más Popular",
      lifetime: "Obtén oferta de por vida por solo {price}.",
      ctaFree: "Comenzar Gratis",
      ctaPaid: "Comenzar",
      processing: "Procesando...",
      savePercent: "Ahorra {percent}%",
    },
    Tiers: {
      free: {
        name: "Gratis",
        description: "Perfecto para empezar",
        features: {
          "0": "Hasta 3 proyectos",
          "1": "Analíticas básicas",
          "2": "Soporte comunitario",
          "3": "1GB de almacenamiento",
        },
      },
      starter: {
        name: "Starter",
        description: "Para indie hackers y fundadores solitarios.",
        features: {
          "0": "Hasta 10 proyectos",
          "1": "Analíticas avanzadas",
          "2": "Soporte por email",
          "3": "5GB de almacenamiento",
          "4": "Dominios personalizados",
        },
      },
      pro: {
        name: "Pro",
        description: "Para pequeñas agencias y equipos",
        features: {
          "0": "Proyectos ilimitados",
          "1": "Analíticas avanzadas",
          "2": "Soporte prioritario por email",
          "3": "25GB de almacenamiento",
          "4": "Dominios personalizados",
          "5": "Acceso a API",
          "6": "Colaboración en equipo (hasta 5)",
        },
      },
    },
  },
  Roi: {
    hoursLabel: "Horas Ahorradas (por proyecto)",
    hoursDesc: "Estima cuánto tiempo te ahorra la plantilla.",
    rateLabel: "Tarifa por Hora ($)",
    rateDesc: "Tu tarifa de facturación promedio.",
    totalLabel: "Valor Total",
    totalSavedDesc: "ahorrado por proyecto",
  },
  Comparison: {
    featureHeader: "Característica",
  },
  FAQ: {
    title: "Preguntas Frecuentes",
    description:
      "Todo lo que necesitas saber sobre facturación y suscripciones.",
    items: {
      "0": {
        question: "¿Puedo cancelar en cualquier momento?",
        answer:
          "Sí, puedes cancelar tu suscripción en cualquier momento. Incluso reembolsaremos tu último pago si no estás satisfecho dentro de los 14 días.",
      },
      "1": {
        question: "¿Ofrecen una prueba gratuita?",
        answer:
          "Sí, ofrecemos una prueba gratuita de {days} días para el plan Pro. No se requiere tarjeta de crédito para empezar.",
      },
      "2": {
        question: "¿Qué métodos de pago aceptan?",
        answer:
          "Aceptamos todas las tarjetas de crédito principales, PayPal y Apple Pay vía Stripe.",
      },
      "3": {
        question: "¿Puedo mejorar mi plan después?",
        answer:
          "¡Absolutamente! Puedes mejorar o reducir tu plan en cualquier momento desde tu panel.",
      },
      "4": {
        question: "¿Ofrecen ofertas de por vida?",
        answer:
          "¡Sí! Ofrecemos opciones de compra única de por vida para planes selectos. Revisa las tarjetas de precios para disponibilidad.",
      },
      "5": {
        question: "¿Qué incluye el stack inicial?",
        answer:
          "Obtienes una app Next.js 16 completamente configurada con Autenticación (Supabase), Base de Datos (Drizzle), Pagos (Stripe/Lemon Squeezy), Marketing por correo y una librería completa de UI de Marketing/Panel.",
      },
      "6": {
        question: "¿Necesito saber TypeScript?",
        answer:
          "Sí, todo el proyecto está escrito en TypeScript para seguridad de tipos y mejor experiencia de desarrollo. Si sabes React, aprender TS con este stack es muy intuitivo.",
      },
      "7": {
        question: "¿Puedo usar esto para proyectos ilimitados?",
        answer:
          "¡Sí! Una vez compras la plantilla, puedes usarla para tantos proyectos personales o comerciales como quieras. No hay tarifas recurrentes para nosotros.",
      },
      "8": {
        question: "¿Cómo despliego esto?",
        answer:
          "Recomendamos Vercel para el frontend/edge funciones y Supabase para la base de datos. El stack viene con una guía de despliegue para estar en vivo en menos de 5 minutos.",
      },
      "9": {
        question: "¿Se actualiza regularmente?",
        answer:
          "Sí, obtienes actualizaciones de por vida. Cuando lanzamos nuevas funciones o actualizamos a versiones más nuevas de Next.js, tendrás acceso al historial de cambios y guías de migración.",
      },
    },
  },
} as const;

export default messages;
