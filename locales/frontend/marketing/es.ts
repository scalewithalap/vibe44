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
    devPill: "¿Por qué los desarrolladores aman {company}?",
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
    testimonialsPill: "Testimonios",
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
    ctaPill: "Comienza hoy mismo",
    ctaTitle: "¿Listo para construir tu próximo agente de IA?",
    ctaDescription:
      "Únete a miles de desarrolladores construyendo el futuro de la IA. Lanza tu aplicación en minutos, no en meses.",
    ctaCta: "Empieza a construir gratis",
    noCreditCard: "No se requiere tarjeta de crédito.",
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
      unavailable: "No disponible",
      buyLifetime: "Comprar de por vida",
      lifetimeAccess: "✦ Pago único · Acceso de por vida",
      discountBadge: "-{percent}%",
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
    calculatorPill: "Calculadora de ROI",
    // Tabs
    tabDeveloper: "Desarrollador / Solo",
    tabAgency: "Agencia / Freelancer",
    // Inputs — Developer tab
    rateLabel: "Tu Tarifa por Hora",
    rateDesc:
      "Tu costo por hora efectivo promedio incluyendo gastos generales.",
    devLabel: "Tamaño del Equipo",
    devSingular: "desarrollador",
    devPlural: "desarrolladores",
    devDesc: "Número de desarrolladores que trabajarán en este código base.",
    featuresLabel: "Características que construirías desde cero",
    featuresDesc:
      "Desactiva las características que ya tienes. Las horas se basan en estimaciones realistas de la industria.",
    // Feature toggle labels
    feature_auth: "Autenticación y RBAC",
    feature_payments: "Pagos Universales",
    feature_ai: "Chat IA + RAG",
    feature_ui: "Sistema de Diseño",
    feature_security: "Auditoría de Seguridad",
    feature_admin: "Panel de Administración",
    feature_affiliate: "Motor de Afiliados",
    feature_i18n: "i18n (3 Idiomas)",
    feature_legal: "Generador Legal",
    // Inputs — Agency tab
    projectsLabel: "Proyectos de Clientes / Año",
    projectSingular: "proyecto",
    projectPlural: "proyectos",
    projectsDesc: "¿Cuántos SaaS para clientes entregas anualmente?",
    projectRateLabel: "Ingresos por Proyecto",
    projectRateDesc: "Tu facturación promedio por entrega completa de SaaS.",
    agencyContextTitle: "Por qué las matemáticas de la Agencia funcionan",
    agencyContext0:
      "Proyectos implementados ilimitados: una licencia cubre a todos los clientes.",
    agencyContext1:
      "3 semanas ahorradas por proyecto × tu tarifa diaria = margen de beneficio puro.",
    agencyContext2:
      "Cambio de marca en 5 min vía lib/config.ts. Envía al próximo cliente inmediatamente.",
    // Results
    roiLabel: "Tu Retorno Neto",
    roiSavedDesc: "valor estimado devuelto de tu inversión",
    roiMultiple: "retorno de la inversión",
    // Breakdown cards
    hoursLabel: "Horas Ahorradas",
    hoursSubLabel: "tiempo de desarrollo recuperado",
    costPerHourLabel: "Costo por Hora",
    costPerHourSubLabel: "de AgentNative vs. construir internamente",
    devValueLabel: "Valor Dev",
    devValueSubLabel: "horas × equipo × tarifa",
    legalLabel: "Costos Legales",
    legalSubLabel: "vs. $2k-$5k en abogados (clic para alternar)",
    revenueLabel: "Ingresos Totales",
    revenueSubLabel: "de proyectos de clientes",
    licenceCostLabel: "Costo de Licencia",
    licenceCostSubLabel: "pago único, sin subs",
    disclaimer:
      "Las estimaciones son ilustrativas. Los resultados reales pueden variar con la complejidad del proyecto.",
    // Legacy keys (kept for backward compat)
    totalLabel: "Valor Total",
    totalSavedDesc: "ahorrado por proyecto",
  },
  Comparison: {
    pill: "Comparación de Funcionalidades",
    featureHeader: "Característica",
    legendFull: "Soporte completo",
    legendPartial: "Parcial / limitado",
    legendNone: "No disponible",
    dataNote:
      "Datos obtenidos de los sitios web oficiales de los competidores. Verificado Feb 2026. ⊖ = soporte parcial o limitado.",
    // Categories
    categoryPayments: "Pagos y Facturación",
    categoryAI: "IA e Inteligencia",
    categorySecurity: "Autenticación y Seguridad",
    categoryDX: "Experiencia de Desarrollo",
    categoryLicensing: "Licencias",
    // Payment features
    feature_paymentProviders: "Soporte multi-proveedor (5 proveedores)",
    note_paymentProviders:
      "{company}: Stripe, Polar, Lemon Squeezy, Dodo, Creem. ShipFast: Stripe + LS. MakerKit: principalmente Stripe.",
    feature_swapViaEnvVar: "Cambio de proveedor en 1 línea vía env var",
    feature_webhookSecurity: "Verificación de webhook HMAC-SHA256",
    feature_guestCheckout: "Pago como invitado (sin cuenta requerida)",
    // AI features
    feature_aiChat: "Chat IA integrado (streaming LLM)",
    note_aiChat:
      "{company}: Gemini 2.5 Flash Lite, streaming. ShipFast: ninguno. Supastarter/MakerKit: integración básica de AI SDK.",
    feature_ragPipeline: "Base de conocimiento RAG (búsqueda vectorial)",
    feature_voiceChat: "Chat de voz (TTS/STT, ElevenLabs)",
    note_voiceChat:
      "{company} usa ElevenLabs + Web Audio API. Ningún competidor lo incluye de fábrica.",
    feature_aiLegal: "Generador de documentos legales con IA",
    feature_agentArchitecture:
      "Arquitectura nativa de agentes IA (docs SKILL.md)",
    note_agentArchitecture:
      "MakerKit tiene un servidor MCP. {company} tiene SKILL.md completo + 13 playbooks de flujos de trabajo.",
    // Security features
    feature_multiTenancy: "Multi-tenancy y Organizaciones (RBAC)",
    feature_rls: "Seguridad a nivel de fila en todas las tablas",
    feature_rateLimiting: "Limitación de tasa en el edge + circuit breaker",
    note_rateLimiting:
      "{company} usa Upstash Redis en middleware. Supastarter tiene limitación básica.",
    feature_securityAudit: "Auditoría de seguridad publicada (OWASP)",
    // DX features
    feature_e2eTests: "Pruebas E2E (Playwright)",
    feature_i18n: "Internacionalización (3+ idiomas)",
    feature_adminPanel: "Panel de administración completo",
    feature_affiliateSystem: "Sistema de afiliados y referidos integrado",
    feature_analyticsAdapter:
      "Adaptador de analítica multi-proveedor (9 proveedores)",
    note_analyticsAdapter:
      "{company}: 9 proveedores via 1 env var. Otros: típicamente 1-2 proveedores.",
    // Licensing features
    feature_oneTimePurchase: "Pago único (sin suscripción)",
    feature_unlimitedProjects: "Proyectos desplegados ilimitados",
    // Legacy fallback
    notePaymentProviders:
      "{company}: 5 proveedores, cualquiera intercambiable via 1 env var.",
    noteAiChat:
      "Supastarter y MakerKit: AI SDK básico, sin RAG ni streaming integrado.",
    noteVoiceChat: "Solo {company} incluye ElevenLabs TTS/STT de fábrica.",
    noteRateLimiting:
      "Solo {company} tiene limitación de tasa en el edge con Upstash Redis y circuit breaker.",
    noteAgentArchitecture:
      "MakerKit tiene un servidor MCP. {company} tiene SKILL.md + 13 playbooks de flujos de trabajo probados.",
    noteAnalyticsAdapter:
      "9 proveedores (DataFast, GA4, PostHog, Plausible, Pirsch, Umami, Mixpanel, Vercel, Vemetric), intercambiables via env var.",
  },
  FAQ: {
    title: "Preguntas Frecuentes",
    description:
      "Todo lo que necesitas saber sobre el producto antes de comprar.",
    items: {
      "0": {
        question: "¿Es una suscripción o un pago único?",
        answer:
          "AgentNative es estrictamente una compra única. No hay cuotas mensuales recurrentes, ni impuestos ocultos de SaaS, y eres dueño del código fuente completo para siempre.",
      },
      "1": {
        question:
          "¿Qué proveedores de pago son compatibles desde el principio?",
        answer:
          "Incluimos un Adaptador de Pagos Universal conectado nativamente a Stripe, Polar, Lemon Squeezy, Dodo Payments y Creem. Puedes cambiar entre ellos al instante modificando una sola variable de entorno.",
      },
      "2": {
        question: "¿Incluye integraciones de IA?",
        answer:
          "Sí, una gran cantidad. Incluye Gemini 2.5 Flash Lite para chat multi-turno, un pipeline RAG impulsado por pgvector para bases de conocimiento, y chat de voz en tiempo real TTS/STT de ElevenLabs integrado.",
      },
      "3": {
        question: "¿El código está optimizado para asistentes de código de IA?",
        answer:
          "Está diseñado desde cero para ser 'Nativo de Agentes' con una puntuación de legibilidad por máquina de 100/100. Obtienes documentos SKILL.md autorizados y 13 libros de jugadas paso a paso probados para que Cursor, Trae, Copilot, etc., lean y ejecuten sin alucinaciones.",
      },
      "4": {
        question: "¿Cuántos desarrolladores pueden usar la licencia?",
        answer:
          "Nuestra licencia se basa en asientos para desarrolladores (1 para Starter, 5 para Growth, 12 para Agency). Solo se requiere un 'asiento de desarrollador' para alguien que lea/edite activamente el código fuente. Tu recuento de usuarios finales es absolutamente ilimitado.",
      },
      "5": {
        question:
          "¿Puedo usar esto para el trabajo de clientes o múltiples productos SaaS?",
        answer:
          "¡Sí! La Licencia Comercial de Código Fuente te permite explícitamente construir y desplegar un número ilimitado de productos comerciales para siempre. La única restricción es que no puedes revender el código fuente de la plantilla en sí.",
      },
      "6": {
        question: "¿Cuál es el stack tecnológico principal?",
        answer:
          "AgentNative funciona con Next.js 16 (App Router), Supabase (PostgreSQL 15), Drizzle ORM, Tailwind v4, shadcn/ui, Upstash Redis y framer-motion.",
      },
      "7": {
        question: "¿Proporcionan actualizaciones?",
        answer:
          "Sí. Con tu compra única, recibes actualizaciones de por vida. Continuamente lanzamos adiciones de características, actualizaciones del stack y guías de migración detalladas.",
      },
      "8": {
        question: "¿Es seguro y está listo para producción?",
        answer:
          "Absolutamente. Pasó una auditoría de seguridad completa de OWASP con cero vulnerabilidades. Aplicamos Seguridad a Nivel de Fila (RLS) en las 28 tablas, usamos Limitación de Tasa en el Borde (Edge) con cortocircuitos estrictos, encabezados de Política de Seguridad de Contenido y webhooks autenticados con HMAC-SHA256.",
      },
      "9": {
        question: "¿Necesito saber TypeScript?",
        answer:
          "Sí, el código base impone estrictamente TypeScript 5 para una seguridad de tipo absoluta. Si conoces React/JavaScript, la transición a TS con este stack bien estructurado es muy intuitiva.",
      },
    },
  },
} as const;

export default messages;
