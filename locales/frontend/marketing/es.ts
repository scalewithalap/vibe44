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
    /** Bento grid section heading */
    bentoPill: "¿Por qué elegir {company}?",
    bentoTitle:
      "Lanza 10x más rápido con Infraestructura Nativa para Agentes de IA.",
    bentoDescription:
      "Todo lo que necesitas para construir, escalar y asegurar tu SaaS de IA. Deja de ensamblar componentes y empieza a dominar tu mercado.",
    BentoItems: {
      analyticsTitle: "Motor de Afiliados Integrado",
      analyticsDesc:
        "Rastreo de clics, atribución de conversiones y gestión de pagos listos para usar.",
      analyticsSub0: "Listo para Rewardful & Tolt",
      analyticsSub1: "Scripts de seguimiento auto-añadidos",
      analyticsSub2: "Atribución de conversiones",
      edgeTitle: "Adaptador de Pagos Universal",
      edgeDesc:
        "Cambia entre Stripe, Polar, Lemon Squeezy, Dodo y Creem al instante.",
      edgeSub0: "+5 Proveedores Soportados",
      edgeSub1: "UIs de Pago y Portal",
      edgeSub2: "Manejo automático de webhooks",
      authTitle: "Seguridad Empresarial",
      authDesc: "RLS, validación Zod, rate limiting y circuit breakers listos.",
      authSub0: "Autenticación con Supabase",
      authSub1: "Validación Zod en servidor",
      authSub2: "Rate limiting con Upstash",
      dbTitle: "Multi-Tenencia y RBAC",
      dbDesc:
        "Roles y permisos organizacionales B2B integrados en la base de datos.",
      dbSub0: "Invitaciones de equipo",
      dbSub1: "Control de acceso basado en roles",
      dbSub2: "Seguridad a Nivel de Fila (RLS)",
      apiTitle: "UI Glassmorphism 2.0",
      apiDesc:
        "Superficies de cristal premium, físicas de resorte y tokens de color OKLCH.",
      apiSub0: "+50 componentes shadcn/ui",
      apiSub1: "Físicas con Framer Motion",
      apiSub2: "Modo claro/oscuro nativo",
      emailAdapterTitle: "Adaptador de Email Universal",
      emailAdapterDesc:
        "Cambia entre Postmark y Resend con plantillas responsivas de React Email.",
      emailAdapterSub0: "Soporte Resend y Postmark",
      emailAdapterSub1: "Plantillas de React Email",
      emailAdapterSub2: "Texto plano auto-generado",
      analyticsAdapterTitle: "9+ Proveedores de Análisis",
      analyticsAdapterDesc:
        "Conecta DataFast, PostHog, Plausible, GA4 al instante usando variables de entorno.",
      analyticsAdapterSub0: "9 proveedores integrados",
      analyticsAdapterSub1: "Cambio con un solo ajuste",
      analyticsAdapterSub2: "Rastreo de eventos listo",
      voiceAiTitle: "IA de Voz con ElevenLabs",
      voiceAiDesc:
        "Conversaciones de voz bidireccionales con TTS/STT y Web Audio API en tiempo real.",
      voiceAiSub0: "TTS/STT de ElevenLabs",
      voiceAiSub1: "Streaming Web Audio API",
      voiceAiSub2: "Límites para invitados",
      developerApiTitle: "API para Desarrolladores y Webhooks",
      developerApiDesc:
        "Gestión de API keys, rastreo de uso y docs OpenAPI 3.0 potenciados por Scalar.",
      developerApiSub0: "Docs OpenAPI con Scalar",
      developerApiSub1: "Gestión de APIs con Unkey",
      developerApiSub2: "Límites de tasa en endpoints",
      backgroundJobsTitle: "Background Jobs Serverless",
      backgroundJobsDesc:
        "Entrega asegurada, reintentos y programación impulsada por Upstash QStash.",
      backgroundJobsSub0: "Colas Upstash QStash",
      backgroundJobsSub1: "Reintentos automáticos",
      backgroundJobsSub2: "Ejecución Serverless",
      localizationTitle: "i18n Integrado (3 Idiomas)",
      localizationDesc:
        "Marketing, autenticación y correos localizados en Inglés, Español y Francés.",
      localizationSub0: "3 Idiomas integrados",
      localizationSub1: "Middleware next-intl",
      localizationSub2: "Enrutamiento SEO",
      cmsTitle: "Gestión de Contenido",
      cmsDesc: "Sistema de blog y documentación integrado usando MDX.",
      cmsSub0: "Compilación MDX",
      cmsSub1: "Generación de metas SEO",
      cmsSub2: "Filtrado por categorías",
      scheduleTitle: "Programación Inteligente",
      scheduleDesc: "Integra calendarios y reservas sin esfuerzo.",
      scheduleSub0: "Integración con Cal.com",
      scheduleSub1: "Webhooks de reservas",
      scheduleSub2: "Soporte de zonas horarias",
      builtInChatTitle: "Chat de IA Integrado",
      builtInChatDesc:
        "Chat impulsado por Gemini con base de conocimientos RAG y voz.",
      builtInChatSub0: "Streaming con Gemini 2.0",
      builtInChatSub1: "Incrustaciones vectoriales RAG",
      builtInChatSub2: "Renderizado UI Markdown",
      agentArchitectureTitle: "Arquitectura Nativa de Agentes",
      agentArchitectureDesc:
        "Diseñada para asistentes de código de IA con archivos SKILL.md completos.",
      agentArchitectureSub0: "SKILL.md completo",
      agentArchitectureSub1: "Flujos de trabajo preescritos",
      agentArchitectureSub2: "Listo para Cursor",
      aiLegalTitle: "Generador Legal de IA",
      aiLegalDesc:
        "Genera Políticas de Privacidad y Términos localizados en segundos.",
      aiLegalSub0: "Generación instantánea de políticas",
      aiLegalSub1: "Cláusula de datos LLM",
      aiLegalSub2: "Auto-traducido a EN/ES/FR",
    },
    /** Problem/pain-point section */
    problemPill: "¿Qué problemas resuelve?",
    problemTitle:
      "El único boilerplate de Next.js diseñado específicamente para IA.",
    problemDescription:
      "Pasas el 80% de tu tiempo construyendo la misma infraestructura para cada proyecto. Es hora de romper el ciclo y enfocarte en lo que importa.",
    painHallucination: "Alucinaciones de la IA",
    painHallucinationDesc:
      "Los agentes de código (Cursor, Windsurf, Google Antigravity, GitHub Copilot, etc.) fallan porque carecen de contexto arquitectónico de tu código.",
    painChat: "Infraestructura RAG y Chat Compleja",
    painChatDesc:
      "Construir memoria, incrustaciones vectoriales, UI en tiempo real y voz desde cero toma más de 4 semanas.",
    painVendor: "Dependencia del Proveedor de Pagos",
    painVendorDesc:
      "Migrar de Stripe a Lemon Squeezy o Polar toma más de 40 horas y arriesga romper tu flujo de facturación.",
    painSecurity: "Modernización de la Seguridad",
    painSecurityDesc:
      "El 43% de los ataques se dirigen a startups. Implementar RLS y RBAC más tarde es 6 veces más caro.",
    painLegal: "Plantillas Legales Costosas",
    painLegalDesc:
      "Los abogados cobran más de $2,000 por políticas, y las plantillas baratas no cubren derechos de uso de IA.",
    painUi: "Interfaces Genéricas y Obsoletas",
    painUiDesc:
      "Los usuarios juzgan tu herramienta de IA en 50ms. Una UI estándar grita 'proyecto lateral barato'.",
    painEmail: "Infierno de Entregabilidad de Emails",
    painEmailDesc:
      "Desperdiciando semanas luchando contra filtros de spam y construyendo correos HTML responsivos en lugar de usar adaptadores de entrega garantizada.",
    painJobs: "Trabajos en Segundo Plano Poco Confiables",
    painJobsDesc:
      "Tiempos de espera de inferencia de IA, cron jobs fallidos y webhooks perdidos por no configurar una arquitectura de colas serverless.",
    painAnalytics: "Puntos Ciegos en Datos y BI",
    painAnalyticsDesc:
      "Lanzar a ciegas y perder tu ventaja competitiva por olvidar configurar el seguimiento de eventos y la telemetría del usuario.",
    problemHoverHint:
      "Pasa el ratón sobre los problemas para revelar registros de errores del servidor.",
    problemTerminalLog: "registro_error_fatal",
    /** Developer experience section */
    devPill: "Experiencia para Desarrolladores",
    devTitle: "Diseñado para Desarrolladores 10x",
    devDescription:
      "{company} proporciona una arquitectura élite lista para producción. Sin cajas negras, sin bloqueos. Solo código Next.js escalable y fuertemente tipado.",
    devFeature1Title: "Tipado Fuerte de Extremo a Extremo",
    devFeature1Desc:
      "Experimenta una corrección matemáticamente probada con TypeScript estricto y Drizzle ORM. Desterramos los tipos 'any', asegurando que el esquema de tu base de datos se sincronice perfectamente con tus componentes en el frontend. Detecta errores en tiempo de compilación, no en producción, y refactoriza con confianza absoluta.",
    devFeature2Title: "Adaptadores Universales",
    devFeature2Desc:
      "Nunca te quedes atrapado en un solo ecosistema. Nuestra arquitectura de Adaptadores Universales te permite cambiar instantáneamente entre Stripe, Lemon Squeezy, Polar, Dodo Payments y Creem modificando una sola variable de entorno. Prepara tus flujos de ingresos para el futuro sin tocar la lógica central del negocio.",
    devFeature3Title: "Infraestructura de Agentes",
    devFeature3Desc:
      "Despliega capacidades de IA profundamente integradas desde el primer día. Proporcionamos pipelines RAG listos para producción, sistemas de memoria sofisticados e integración nativa con Google Gemini. Deja de pelear con el código base de IA y comienza a construir flujos de trabajo autónomos e inteligentes que aporten valor real.",
    devFeature4Title: "RBAC Empresarial y Multiusuario",
    devFeature4Desc:
      "Diseñado para escalar B2B. Lanza con organizaciones seguras, invitaciones de equipo y control de acceso basado en roles (RBAC) granular. La Seguridad de Nivel de Fila (RLS) de Supabase garantiza aislamiento absoluto de datos entre inquilinos.",
    devFeature5Title: "Defensas Perimetrales y Limitación de Tasa",
    devFeature5Desc:
      "Duerme tranquilo mientras middlewares nativos del borde bloquean ataques antes de que lleguen a tu servidor. Upstash Redis impulsa nuestros limitadores de tasa de ventana deslizante, bloqueando IPs automáticamente tras repetidas violaciones.",
    devFeature6Title: "Motor de Afiliados Integrado",
    devFeature6Desc:
      "Convierte a tus usuarios en tu motor de crecimiento. Lanza con un sistema de afiliados totalmente integrado que rastrea códigos únicos, atribución de conversiones y gestión de pagos desde el primer momento. Haz crecer tu MRR orgánicamente.",
    waitlistCta: "Unirse a la lista de espera",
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
    phone: "+19876543210",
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
