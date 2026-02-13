/**
 * =============================================================================
 * FRONTEND LOCALE â€” Spanish (es)
 * =============================================================================
 *
 * Spanish translations for the AgentNative frontend.
 * Structure must mirror en.ts exactly. See en.ts for section documentation.
 *
 * @module locales/frontend/es
 * =============================================================================
 */
const messages = {
  "Common": {
    "getStarted": "Comenzar",
    "learnMore": "Más información",
    "signUp": "Registrarse",
    "logIn": "Iniciar sesión",
    "logOut": "Cerrar sesión",
    "submit": "Enviar",
    "cancel": "Cancelar",
    "save": "Guardar",
    "delete": "Eliminar",
    "edit": "Editar",
    "close": "Cerrar",
    "back": "Volver",
    "next": "Siguiente",
    "copyCode": "Copiar código",
    "loading": "Cargando...",
    "error": "Algo salió mal",
    "success": "¡Éxito!",
    "tryAgain": "Reintentar",
    "viewAll": "Ver todo",
    "readMore": "Leer más",
    "comingSoon": "Próximamente",
    "or": "o"
  },
  "Sidebar": {
    "backToDashboard": "Volver al Panel",
    "adminPanel": "Panel de Administración",
    "proAccess": "Acceso Pro",
    "unlockFeatures": "Desbloquea funciones avanzadas y uso ilimitado.",
    "upgrade": "Actualizar Ahora",
    "viewProject": "Ver Proyecto",
    "shareProject": "Compartir Proyecto",
    "deleteProject": "Eliminar Proyecto",
    "upgradeToPro": "Mejorar a Pro",
    "account": "Cuenta",
    "billing": "Facturación",
    "notifications": "Notificaciones",
    "logout": "Cerrar sesión"
  },
  "Nav": {
    "home": "Inicio",
    "features": "Funciones",
    "pricing": "Precios",
    "blog": "Blog",
    "docs": "Documentación",
    "contact": "Contacto",
    "apiDocs": "Documentación API",
    "systemStatus": "Estado del sistema",
    "dashboard": "Panel",
    "settings": "Configuración",
    "billing": "Facturación",
    "admin": "Administración",
    "testimonials": "Testimonios",
    "faq": "Preguntas frecuentes",
    "createAccount": "Crear cuenta nueva",
    "logIn": "Iniciar sesión",
    "getStarted": "Empezar",
    "logoAlt": "Logo de {company}",
    "projects": "Proyectos",
    "analytics": "Analíticas",
    "affiliates": "Afiliados",
    "organization": "Organización",
    "helpSupport": "Ayuda y Soporte",
    "overview": "Resumen",
    "transactions": "Transacciones"
  },
  "NotFound": {
    "title": "Página no encontrada",
    "description": "La página que buscas no existe o fue movida.",
    "code": "404",
    "goHome": "Volver al inicio",
    "goBack": "Volver atrás",
    "dashboard": "Panel"
  },
  "Validations": {
    "nameMin": "El nombre debe tener al menos 2 caracteres",
    "nameMax": "Nombre demasiado largo",
    "emailInvalid": "Dirección de correo inválida",
    "subjectMin": "El asunto debe tener al menos 2 caracteres",
    "subjectMax": "Asunto demasiado largo",
    "messageMin": "El mensaje debe tener al menos 10 caracteres",
    "messageMax": "Mensaje demasiado largo",
    "required": "Este campo es obligatorio"
  },
  "Error": {
    "title": "Algo salió mal",
    "description": "Encontramos un error inesperado. No te preocupes, nuestro equipo ha sido notificado.",
    "errorId": "ID de Error: {digest}",
    "tryAgain": "Reintentar",
    "home": "Inicio",
    "report": "Reportar",
    "message": "Intenta recargar la página o volver al inicio. Si el problema persiste, contacta a soporte."
  },
  "Footer": {
    "copyright": "© {year} {company}. Todos los derechos reservados.",
    "privacy": "Política de Privacidad",
    "terms": "Términos de Servicio",
    "cookies": "Política de Cookies",
    "product": "Producto",
    "company": "Empresa",
    "resources": "Recursos",
    "legal": "Legal",
    "madeWith": "Hecho con ❤️ por {author}",
    "about": "Acerca de",
    "careers": "Carreras",
    "changelog": "Historial de cambios",
    "features": "Funciones",
    "pricing": "Precios",
    "docs": "Documentación",
    "blog": "Blog",
    "contact": "Contacto",
    "newsletterTitle": "Mantente Actualizado",
    "newsletterDesc": "Únete a nuestro boletín para las últimas actualizaciones y consejos exclusivos.",
    "emailPlaceholder": "Ingresa tu correo",
    "join": "Unirse",
    "description": "El stack SaaS definitivo para desarrolladores modernos. Construye más rápido, escala mejor y luce bien haciéndolo."
  },
  "ApiDocs": {
    "title": "Documentación API",
    "description": "Documentación interactiva para la API de {company}."
  },
  "SystemStatus": {
    "title": "Estado del Sistema | {company}",
    "metaDescription": "Estado operativo en tiempo real de los servicios y dependencias de {company}.",
    "metaTitle": "Estado del Sistema | {company}",
    "currentStatus": "Estado Actual",
    "checking": "Comprobando Sistemas...",
    "operational": "Todos los sistemas operativos",
    "degraded": "Interrupción parcial del sistema",
    "critical": "Fallo crítico del sistema",
    "mainTitle": "Estado del Sistema",
    "description": "Métricas de rendimiento en tiempo real y transparencia operativa para todos los servicios principales.",
    "refresh": "Actualizar Estado",
    "updating": "Actualizando...",
    "lastCheck": "Última comprobación: {time}",
    "services": {
      "api": "API Gateway",
      "apiDesc": "Red Global Edge",
      "db": "Base de Datos Primaria",
      "dbDesc": "PostgreSQL (Supabase)",
      "cache": "Capa de Caché",
      "cacheDesc": "Redis (Upstash)",
      "payments": "Pagos",
      "paymentsDesc": "Procesamiento de transacciones",
      "queue": "Cola de Trabajos",
      "queueDesc": "Workers en segundo plano",
      "security": "Seguridad",
      "securityDesc": "Limitación de tasa y WAF",
      "app": "Servidor de Aplicación",
      "appDesc": "Runtime Next.js"
    },
    "incidents": {
      "criticalTitle": "Fallo Crítico del Sistema",
      "criticalDesc": "Uno o más servicios principales están experimentando tiempo de inactividad. Nuestro equipo ha sido notificado.",
      "degradedTitle": "Degradación de Rendimiento Detectada",
      "degradedDesc": "Algunos servicios están experimentando latencia elevada. Investigando.",
      "healthyTitle": "Sin incidentes reportados",
      "healthyDesc": "Todos los sistemas operan normalmente. No se registraron tiempos de inactividad en las últimas 24 horas.",
      "recent": "Incidentes Recientes"
    },
    "metrics": {
      "daysAgo": "hace 90 días",
      "up": "{hours}h arriba"
    }
  },
  "Hero": {
    "pill": "Bienvenido a {company}",
    "title": "La plataforma empresarial para",
    "titleHighlight": "Crear SaaS con Agentes de IA.",
    "description": "Deja de pelear con integraciones. {company} te da la autenticación, pagos y UI preconstruidos para lanzar agentes de IA a toda velocidad.",
    "primaryCta": "Empezar a construir",
    "trustedBy": "Con la confianza de +500 Fundadores",
    "altUser": "Usuario"
  },
  "LandingPage": {
    "bentoTitle": "Todo lo que necesitas",
    "bentoDescription": "Un kit completo para aplicaciones SaaS modernas.",
    "BentoItems": {
      "analyticsTitle": "Panel de Análisis",
      "analyticsDesc": "Insights en tiempo real sobre el comportamiento de usuarios e ingresos.",
      "edgeTitle": "Red Global Edge",
      "edgeDesc": "Despliega tu app en +100 regiones con un solo clic.",
      "authTitle": "Autenticación Segura",
      "authDesc": "Seguridad empresarial con soporte para SSO y MFA.",
      "dbTitle": "Gestión de Base de Datos",
      "dbDesc": "ORM tipado con migraciones y respaldos automáticos.",
      "apiTitle": "API Instantánea",
      "apiDesc": "Endpoints de API generados automáticamente para todos tus modelos de datos.",
      "cmsTitle": "Gestión de Contenido",
      "cmsDesc": "Sistema de blog y documentación integrado usando MDX.",
      "scheduleTitle": "Programación Inteligente",
      "scheduleDesc": "Integra calendarios y reservas sin esfuerzo."
    },
    "problemTitle": "Deja de reinventar la rueda",
    "problemDescription": "Estás construyendo las mismas 10 funciones para cada proyecto. Basta.",
    "painIntegration": "Infierno de integraciones",
    "painIntegrationDesc": "Semanas peleando con webhooks de Stripe, autenticación de Supabase y proveedores de email en vez de construir tu producto.",
    "painDesign": "Fatiga de diseño",
    "painDesignDesc": "Horas ajustando variables CSS y configuraciones de modo oscuro para terminar con un sitio que se ve mediocre.",
    "painSecurity": "Ansiedad de seguridad",
    "painSecurityDesc": "Preocupándote por políticas RLS, protección de rutas API y respaldos de base de datos mientras intentas lanzar.",
    "devTitle": "Los desarrolladores lo aman",
    "devDescription": "Código limpio y tipado que es un placer usar. Sin abstracciones ocultas.",
    "devTypeSafe": "Base de datos tipada",
    "devTypeSafeDesc": "Usamos Drizzle ORM para seguridad de tipos completa desde la base de datos hasta el frontend.",
    "waitlistCta": "Únete a la lista de espera",
    "roiTitle": "Calcula tu ROI",
    "roiDescription": "Descubre cuánto tiempo y dinero ahorras al empezar con una plantilla.",
    "comparisonTitle": "No empieces desde cero",
    "comparisonDescription": "¿Por qué construirlo tú mismo cuando puedes empezar en la meta?",
    "comparisonCompetitor": "Desde cero",
    "testimonialsTitle": "Amado por Fundadores",
    "testimonialsDescription": "Esto es lo que dice la gente sobre el stack.",
    "items": {
      "0": {
        "body": "Esta plataforma transformó completamente cómo manejamos nuestros flujos. Las ganancias en eficiencia fueron inmediatas e innegables.",
        "author": "Sarah Chen",
        "role": "Líder de Producto en TechFlow"
      },
      "1": {
        "body": "El sistema de diseño es simplemente de clase mundial. Nos permitió lanzar nuestro MVP en tiempo récord sin comprometer la calidad.",
        "author": "Michael Ross",
        "role": "Fundador, Designify"
      },
      "2": {
        "body": "La escalabilidad era nuestra mayor preocupación, pero este stack manejó nuestro crecimiento de 10x sin un solo problema. Altamente recomendado.",
        "author": "Elena Rodriguez",
        "role": "CTO, ScaleUp Inc."
      },
      "3": {
        "body": "Cada componente es perfecto píxel a píxel. Ahorramos meses de desarrollo comenzando con esta base sólida.",
        "author": "Jack Wilson",
        "role": "Gerente de Ingeniería Senior, Vercel"
      },
      "4": {
        "body": "La documentación es cristalina y el soporte de la comunidad es sobresaliente. Es raro encontrar un kit de inicio tan pulido.",
        "author": "Jill Dave",
        "role": "Arquitecto Frontend, Stripe"
      },
      "5": {
        "body": "Desde la autenticación hasta los pagos, todo está preconfigurado perfectamente. Es el estándar de oro para el desarrollo web moderno.",
        "author": "Alap Putatunda",
        "role": "Desarrollador Full Stack, Independiente"
      },
      "6": {
        "body": "Era escéptico al principio, pero las métricas de rendimiento hablan por sí mismas. Nuestras puntuaciones de lighthouse son consistentemente 100/100.",
        "author": "Jane Smith",
        "role": "Desarrollador Líder, Shopify"
      },
      "7": {
        "body": "La integración con servicios de IA es perfecta. Construimos un agente sofisticado en días, no semanas.",
        "author": "Jenny Wilson",
        "role": "Investigador de IA, OpenAI"
      },
      "8": {
        "body": "No es solo código; es una educación en mejores prácticas. He aprendido mucho solo estudiando cómo está armado este stack.",
        "author": "James Kim",
        "role": "Ingeniero de Software, Google"
      }
    },
    "ctaTitle": "¿Listo para lanzar?",
    "ctaDescription": "Obtén acceso de por vida a la plantilla configurada y empieza a construir hoy.",
    "ctaCta": "Comenzar ahora"
  },
  "Impersonation": {
    "banner": "⚠️ Suplantando: {email}",
    "stop": "Detener suplantación",
    "tableAction": "Suplantar usuario",
    "dialogTitle": "¿Iniciar suplantación?",
    "dialogDesc": "Verás el panel como {email}. Esta sesión se registra y expira en 1 hora.",
    "confirm": "Suplantar",
    "cancel": "Cancelar",
    "errorSelf": "No puedes suplantarte a ti mismo.",
    "errorAdmin": "No puedes suplantar a otro super-administrador."
  },
  "Features": {
    "nextjs": "Next.js 16 + React 19",
    "auth": "Autenticación preconfigurada",
    "payments": "Integración Stripe/Polar",
    "database": "Esquema de base de datos (Drizzle)",
    "marketing": "Componentes de marketing",
    "updates": "Actualizaciones de por vida"
  },
  "Auth": {
    "loginTitle": "Bienvenido de nuevo",
    "loginDescription": "Inicia sesión en tu cuenta",
    "signupTitle": "Crea tu cuenta",
    "signupDescription": "Comienza tu viaje hoy",
    "forgotPasswordTitle": "Olvidé mi contraseña",
    "forgotPasswordDescription": "Te enviaremos un enlace de restablecimiento",
    "resetPasswordTitle": "Restablecer contraseña",
    "resetPasswordDescription": "Ingresa tu nueva contraseña",
    "emailLabel": "Correo electrónico",
    "emailPlaceholder": "tu@ejemplo.com",
    "passwordLabel": "Contraseña",
    "passwordPlaceholder": "Ingresa tu contraseña",
    "confirmPasswordLabel": "Confirmar contraseña",
    "confirmPasswordPlaceholder": "Confirma tu contraseña",
    "nameLabel": "Nombre completo",
    "namePlaceholder": "Juan Pérez",
    "rememberMe": "Recordarme",
    "forgotPassword": "¿Olvidaste tu contraseña?",
    "noAccount": "¿No tienes cuenta?",
    "hasAccount": "¿Ya tienes cuenta?",
    "loginButton": "Iniciar sesión",
    "signupButton": "Registrarse",
    "resetButton": "Enviar enlace",
    "newPasswordButton": "Establecer nueva contraseña",
    "orContinueWith": "O continuar con",
    "google": "Google",
    "github": "GitHub",
    "discord": "Discord",
    "nameLength": "El nombre debe tener al menos 2 caracteres.",
    "sessionExpired": "Su sesión ha expirado. Por favor solicite un nuevo enlace de restablecimiento.",
    "validEmail": "Por favor ingrese una dirección de correo válida.",
    "passwordLength": "La contraseña debe tener al menos 8 caracteres.",
    "passwordsNoMatch": "Las contraseñas no coinciden",
    "acceptTerms": "Debe aceptar los términos y condiciones.",
    "welcomeBack": "Bienvenido de nuevo",
    "enterCredentials": "Ingrese sus credenciales para acceder a su espacio de trabajo.",
    "signInEmail": "Iniciar sesión con Correo y Contraseña",
    "signInMagic": "Iniciar sesión con Magic Link",
    "signInPasskey": "Iniciar sesión con Passkey",
    "checkEmailMagic": "¡Revise su correo para el enlace mágico!",
    "magicLinkError": "Por favor ingrese un correo válido para iniciar sesión con enlace mágico.",
    "createAccount": "Crear Cuenta",
    "creatingAccount": "Creando Cuenta...",
    "checkEmailConfirm": "¡Revise su correo para confirmar su cuenta!",
    "logInHere": "Inicie sesión aquí",
    "claimAccess": "Reclame su acceso",
    "getStartedFree": "Comience con su cuenta gratuita. No se requiere tarjeta de crédito.",
    "yourFullName": "Su Nombre Completo",
    "yourEmail": "Su Correo Electrónico",
    "createPassword": "Cree una Contraseña",
    "confirmYourPassword": "Confirme su Contraseña",
    "bySigningUp": "Al registrarse, acepta nuestros",
    "terms": "Términos de Servicio",
    "privacy": "Política de Privacidad",
    "and": "y",
    "backToLogin": "Volver al inicio de sesión",
    "enterVerifiedEmail": "Ingrese su correo verificado para recibir un enlace de recuperación seguro.",
    "sendResetLink": "Enviar Enlace de Restablecimiento",
    "resetLinkSent": "Enlace de Restablecimiento Enviado",
    "checkEmailReset": "Revise su correo para instrucciones sobre cómo restablecer su contraseña.",
    "setNewPassword": "Establecer Nueva Contraseña",
    "chooseStrongPassword": "Elija una contraseña segura para proteger su cuenta.",
    "newPassword": "Nueva Contraseña",
    "confirmPassword": "Confirmar Contraseña",
    "updatePassword": "Actualizar Contraseña",
    "passwordUpdated": "Contraseña actualizada exitosamente",
    "allSet": "¡Todo listo!",
    "passwordUpdatedDesc": "Su contraseña ha sido actualizada. Redirigiéndole a la página de inicio de sesión...",
    "goToLogin": "Ir a Iniciar Sesión",
    "secureWorkspace": "Asegure su",
    "workspace": "espacio de trabajo.",
    "secureDesc": "Establezca una contraseña robusta para proteger mejor sus datos, agentes y claves API.",
    "verifying": "Verificando enlace de restablecimiento...",
    "invalidLink": "Enlace de Restablecimiento Inválido",
    "requestNewLink": "Solicitar Nuevo Enlace de Restablecimiento",
    "shipNextSaaS": "Envíe su próximo SaaS",
    "minutesWithAI": "en minutos con IA.",
    "joinHighGrowth": "Únase a desarrolladores de alto crecimiento construyendo la próxima generación de aplicaciones inteligentes. Su stack está listo.",
    "launchBigIdea": "Lance su próxima",
    "ideaToday": "gran idea hoy.",
    "shipFaster": "Todo lo que necesita para enviar apps potenciadas por IA en días, no meses. Únase al 1% de desarrolladores que envían más rápido.",
    "dontWorry": "No se preocupe,",
    "gotYou": "nosotros le cubrimos.",
    "verifyIdentity": "Nos pasa a los mejores. Verificaremos su identidad y le devolveremos a construir en segundos.",
    "signUpWith": "Registrarse con",
    "loginWith": "Iniciar sesión con",
    "passkeyFailed": "El inicio de sesión con Passkey falló",
    "failedConnect": "Error al conectar con {provider}.",
    "mfaTitle": "Verificación de dos pasos",
    "mfaDesc": "Ingresa el código de 6 dígitos de tu aplicación de autenticación para completar el inicio de sesión.",
    "mfaVerify": "Verificar",
    "mfaVerifying": "Verificando...",
    "mfaSuccess": "¡Verificación exitosa!",
    "mfaInvalid": "Código inválido. Inténtalo de nuevo.",
    "mfaUseDifferent": "Usar otro método de inicio de sesión",
    "strengthTitle": "Fortaleza de contraseña",
    "strengthWeak": "Débil",
    "strengthFair": "Regular",
    "strengthGood": "Buena",
    "strengthStrong": "Fuerte",
    "brandingTitle": "No te preocupes,",
    "brandingHighlight": "te cubrimos.",
    "brandingDesc": "Nos pasa a los mejores. Verificaremos tu identidad y te devolveremos a construir en segundos.",
    "passkeyOptionsFailed": "Error al obtener opciones de autenticación",
    "passkeyVerifyFailed": "Error en verificación de autenticación",
    "Testimonials": {
      "0": {
        "author": "Sarah Chen",
        "role": "Líder de Producto en TechFlow",
        "body": "Este kit de inicio nos ahorró semanas de tiempo de desarrollo. Los diseños autenticados y componentes del panel están listos para producción."
      },
      "1": {
        "author": "Michael Ross",
        "role": "Líder Frontend en Designify",
        "body": "La atención al detalle en la UI es increíble. Los efectos de glassmorphism y animaciones hacen que nuestra app se sienta premium al instante."
      },
      "2": {
        "author": "Jessica Wu",
        "role": "Fundadora en ScaleAI",
        "body": "Finalmente, un starter de Next.js que realmente incluye todo lo que necesitas. Las integraciones de autenticación y pagos son impecables."
      },
      "3": {
        "author": "David Park",
        "role": "CTO en DevScale",
        "body": "La integración de la API fue perfecta. Migramos toda nuestra base de usuarios en menos de 4 horas. Es raro ver este nivel de calidad de código."
      },
      "4": {
        "author": "Elena Rodriguez",
        "role": "Indie Hacker",
        "body": "La mejor inversión para mi SaaS. El sistema de estilos vale por sí solo el precio. Lancé dos proyectos en un solo fin de semana."
      },
      "5": {
        "author": "James Wilson",
        "role": "Dev Senior en EnterpriseInc",
        "body": "La calidad del código es de primera. Completamente tipado, arquitectura limpia y fácil de extender. Ahora es nuestro starter interno estándar."
      }
    }
  },
  "Invite": {
    "title": "Invitación inválida",
    "description": "Este enlace de invitación es inválido o ha expirado."
  },
  "Contact": {
    "title": "Contáctanos",
    "metaTitle": "Contáctanos | {company}",
    "metaDescription": "Ponte en contacto con nuestro equipo para soporte o consultas.",
    "description": "¿Tienes alguna pregunta o comentario? Nos encantaría saber de ti.",
    "emailTitle": "Envíanos un correo",
    "emailDesc": "Nuestro equipo amable está aquí para ayudar.",
    "visitTitle": "Visítanos",
    "visitDesc": "Ven a saludar a nuestra oficina.",
    "visitAddress": "100 Smith Street<br />Collingwood VIC 3066 AU",
    "callTitle": "Llámanos",
    "callDesc": "Lun-Vie de 8am a 5pm.",
    "nameLabel": "Tu nombre",
    "namePlaceholder": "Juan Pérez",
    "emailLabel": "Correo electrónico",
    "emailPlaceholder": "tu@ejemplo.com",
    "subjectLabel": "Asunto",
    "subjectPlaceholder": "¿De qué se trata?",
    "messagePlaceholder": "Cuéntanos lo que piensas...",
    "submit": "Enviar mensaje",
    "success": "¡Mensaje enviado!",
    "successDesc": "Gracias por contactarnos. Te responderemos pronto.",
    "error": "Error al enviar el mensaje. Inténtalo de nuevo.",
    "sendTitle": "Envíanos un mensaje",
    "sendDesc": "¿Tienes una pregunta o propuesta? Rellena el formulario de abajo.",
    "sending": "Enviando...",
    "submitting": "Enviando...",
    "placeholders": {
      "name": "Juan Pérez",
      "email": "juan@ejemplo.com",
      "subject": "¿De qué se trata?",
      "message": "Cuéntanos..."
    },
    "messageLabel": "Mensaje",
    "labels": {
      "name": "Nombre",
      "email": "Correo electrónico",
      "subject": "Asunto",
      "message": "Mensaje"
    }
  },
  "Waitlist": {
    "title": "Únete a la lista de espera",
    "description": "Sé el primero en saber cuando lancemos.",
    "emailPlaceholder": "Ingresa tu correo",
    "join": "Unirse a la lista",
    "joining": "Uniéndose...",
    "success": "¡Estás en la lista!",
    "successDesc": "Te notificaremos tan pronto lancemos.",
    "addAnother": "Agregar otro correo",
    "errorJoin": "Error al unirse a la lista",
    "errorGeneric": "Ocurrió un error inesperado. Inténtalo de nuevo."
  },
  "Blog": {
    "title": "Blog",
    "description": "Insights, tutoriales y actualizaciones del equipo de {company}.",
    "noPosts": "No se encontraron posts. ¡Vuelve pronto!",
    "readMore": "Leer más",
    "back": "Volver al Blog",
    "metaTitle": "Blog | {company}",
    "metaDescription": "Insights, tutoriales y actualizaciones del equipo de {company}.",
    "postNotFound": "Post no encontrado",
    "backToBlog": "Volver al Blog"
  },
  "Legal": {
    "Cookies": {
      "title": "Política de Cookies",
      "description": "Aprende cómo usamos cookies para mejorar tu experiencia."
    },
    "Privacy": {
      "title": "Política de Privacidad",
      "description": "Lee nuestra Política de Privacidad para entender cómo recolectamos y usamos tus datos."
    },
    "Terms": {
      "title": "Términos de Servicio",
      "description": "Lee nuestros Términos de Servicio para entender las reglas de uso de nuestro sitio."
    },
    "lastUpdated": "Última actualización: ",
    "notPublished": "El {doc} no ha sido publicado aún.",
    "checkBack": "Por favor vuelve más tarde o contacta a soporte."
  },
  "Pricing": {
    "title": "Precios simples y transparentes",
    "description": "Elige el plan que se adapte a tus necesidades. Sin cargos ocultos.",
    "monthly": "Mensual",
    "yearly": "Anual",
    "lifetime": "De por vida",
    "perMonth": "/mes",
    "perYear": "/año",
    "oneTime": "pago único",
    "free": "Gratis",
    "popular": "Más popular",
    "getStarted": "Comenzar",
    "currentPlan": "Plan actual",
    "upgrade": "Mejorar plan",
    "savePercent": "Ahorra {percent}%",
    "errorCheckout": "Error al iniciar el pago",
    "errorGeneric": "Algo salió mal. Inténtalo de nuevo.",
    "ariaMonthly": "Cambiar a mensual",
    "ariaYearly": "Cambiar a anual",
    "Section": {
      "monthly": "Mensual",
      "yearly": "Anual",
      "mostPopular": "Más Popular",
      "lifetime": "Obtén oferta de por vida por solo {price}.",
      "ctaFree": "Comenzar Gratis",
      "ctaPaid": "Comenzar",
      "processing": "Procesando...",
      "savePercent": "Ahorra {percent}%"
    },
    "Tiers": {
      "free": {
        "name": "Gratis",
        "description": "Perfecto para empezar",
        "features": {
          "0": "Hasta 3 proyectos",
          "1": "Analíticas básicas",
          "2": "Soporte comunitario",
          "3": "1GB de almacenamiento"
        }
      },
      "starter": {
        "name": "Starter",
        "description": "Para indie hackers y fundadores solitarios.",
        "features": {
          "0": "Hasta 10 proyectos",
          "1": "Analíticas avanzadas",
          "2": "Soporte por email",
          "3": "5GB de almacenamiento",
          "4": "Dominios personalizados"
        }
      },
      "pro": {
        "name": "Pro",
        "description": "Para pequeñas agencias y equipos",
        "features": {
          "0": "Proyectos ilimitados",
          "1": "Analíticas avanzadas",
          "2": "Soporte prioritario por email",
          "3": "25GB de almacenamiento",
          "4": "Dominios personalizados",
          "5": "Acceso a API",
          "6": "Colaboración en equipo (hasta 5)"
        }
      }
    }
  },
  "Roi": {
    "hoursLabel": "Horas Ahorradas (por proyecto)",
    "hoursDesc": "Estima cuánto tiempo te ahorra la plantilla.",
    "rateLabel": "Tarifa por Hora ($)",
    "rateDesc": "Tu tarifa de facturación promedio.",
    "totalLabel": "Valor Total",
    "totalSavedDesc": "ahorrado por proyecto"
  },
  "Comparison": {
    "featureHeader": "Característica"
  },
  "FAQ": {
    "title": "Preguntas Frecuentes",
    "description": "Todo lo que necesitas saber sobre facturación y suscripciones.",
    "items": {
      "0": {
        "question": "¿Puedo cancelar en cualquier momento?",
        "answer": "Sí, puedes cancelar tu suscripción en cualquier momento. Incluso reembolsaremos tu último pago si no estás satisfecho dentro de los 14 días."
      },
      "1": {
        "question": "¿Ofrecen una prueba gratuita?",
        "answer": "Sí, ofrecemos una prueba gratuita de {days} días para el plan Pro. No se requiere tarjeta de crédito para empezar."
      },
      "2": {
        "question": "¿Qué métodos de pago aceptan?",
        "answer": "Aceptamos todas las tarjetas de crédito principales, PayPal y Apple Pay vía Stripe."
      },
      "3": {
        "question": "¿Puedo mejorar mi plan después?",
        "answer": "¡Absolutamente! Puedes mejorar o reducir tu plan en cualquier momento desde tu panel."
      },
      "4": {
        "question": "¿Ofrecen ofertas de por vida?",
        "answer": "¡Sí! Ofrecemos opciones de compra única de por vida para planes selectos. Revisa las tarjetas de precios para disponibilidad."
      },
      "5": {
        "question": "¿Qué incluye el stack inicial?",
        "answer": "Obtienes una app Next.js 14 completamente configurada con Autenticación (Supabase), Base de Datos (Drizzle), Pagos (Stripe/Lemon Squeezy), Marketing por correo y una librería completa de UI de Marketing/Panel."
      },
      "6": {
        "question": "¿Necesito saber TypeScript?",
        "answer": "Sí, todo el proyecto está escrito en TypeScript para seguridad de tipos y mejor experiencia de desarrollo. Si sabes React, aprender TS con este stack es muy intuitivo."
      },
      "7": {
        "question": "¿Puedo usar esto para proyectos ilimitados?",
        "answer": "¡Sí! Una vez compras la plantilla, puedes usarla para tantos proyectos personales o comerciales como quieras. No hay tarifas recurrentes para nosotros."
      },
      "8": {
        "question": "¿Cómo despliego esto?",
        "answer": "Recomendamos Vercel para el frontend/edge functions y Supabase para la base de datos. El stack viene con una guía de despliegue para estar en vivo en menos de 5 minutos."
      },
      "9": {
        "question": "¿Se actualiza regularmente?",
        "answer": "Sí, obtienes actualizaciones de por vida. Cuando lanzamos nuevas funciones o actualizamos a versiones más nuevas de Next.js, tendrás acceso al historial de cambios y guías de migración."
      }
    }
  },
  "Metadata": {
    "homeTitle": "La plataforma empresarial para crear SaaS con Agentes de IA",
    "pricingTitle": "Precios",
    "blogTitle": "Blog",
    "contactTitle": "Contáctanos",
    "loginTitle": "Iniciar sesión",
    "loginDesc": "Inicie sesión en su cuenta",
    "signupTitle": "Registrarse",
    "signupDesc": "Cree una nueva cuenta",
    "forgotPasswordTitle": "Olvidé mi contraseña",
    "forgotPasswordDesc": "Restablezca su contraseña",
    "resetPasswordTitle": "Restablecer Contraseña",
    "resetPasswordDesc": "Ingrese su nueva contraseña"
  },
  "Organization": {
    "inviteSubject": "Te han invitado a unirte a {orgName}",
    "inviteTitle": "¡Te han invitado!",
    "inviteBody": "<strong>{inviterName}</strong> te ha invitado a unirte a <strong>{orgName}</strong>.",
    "defaultInviter": "Un miembro del equipo",
    "inviteClick": "Haz clic en el botón de abajo para aceptar la invitación:",
    "acceptInvite": "Aceptar invitación",
    "inviteExpiry": "Esta invitación caduca en 7 días.",
    "createAccountHint": "Si no tienes una cuenta, podrás crear una."
  },
  "Pagination": {
    "previous": "Anterior",
    "next": "Siguiente",
    "morePages": "Más páginas",
    "previousLabel": "Ir a la página anterior",
    "nextLabel": "Ir a la página siguiente"
  },
  "CommandPalette": {
    "title": "Paleta de Comandos",
    "description": "Buscar un comando para ejecutar..."
  },
  "SuperAdmin": {
    "dashboard": {
      "title": "Panel de Administración",
      "description": "Bienvenido al área de administración."
    },
    "nav": {
      "menu": "Menú de Administración",
      "posts": "Entradas del Blog",
      "affiliates": "Afiliados",
      "conversations": "Conversaciones IA",
      "tickets": "Tickets de Soporte",
      "analytics": "Analíticas",
      "system": "Estado del Sistema",
      "legal": "Documentos Legales",
      "knowledgeBase": "Base de Conocimiento",
      "waitlist": "Lista de Espera",
      "contacts": "Envíos de Contacto",
      "users": "Usuarios",
      "organizations": "Organizaciones",
      "webhooks": "Webhooks"
    },
    "conversations": {
      "title": "Conversaciones IA",
      "description": "Monitorear y gestionar conversaciones de usuarios con el asistente de soporte IA",
      "stats": {
        "total": "Conversaciones Totales",
        "fromSupport": "De tickets de soporte",
        "active": "Activas",
        "live": "En vivo",
        "resolved": "Resueltas",
        "done": "Completadas",
        "escalated": "Escaladas",
        "actionReq": "Acción Req"
      },
      "panel": {
        "selectTitle": "Selecciona una conversación",
        "selectDesc": "Elige una conversación de la lista para ver detalles",
        "unknownUser": "Usuario Desconocido",
        "aiConversation": "Conversación IA",
        "justNow": "Justo ahora"
      }
    },
    "knowledgeBase": {
      "title": "Base de Conocimiento",
      "description": "Gestiona el conocimiento de la IA. Los documentos subidos aquí se incrustan automáticamente y se usan para respuestas RAG.",
      "metaTitle": "Base de Conocimiento | Admin",
      "metaDescription": "Gestionar documentos RAG para el agente de soporte IA."
    },
    "contacts": {
      "title": "Envíos de Contacto",
      "description": "Gestionar consultas entrantes ({count} total)",
      "metaTitle": "Envíos de Contacto | Admin",
      "metaDescription": "Gestionar mensajes del formulario de contacto",
      "table": {
        "status": "Estado",
        "sender": "Remitente",
        "subject": "Asunto",
        "date": "Fecha",
        "actions": "Acciones",
        "copyAll": "Copiar Todos los Correos",
        "empty": {
          "title": "Aún no hay mensajes",
          "description": "Los nuevos envíos del formulario de contacto aparecerán aquí. ¡Vuelve más tarde!"
        },
        "viewDetails": "Ver Detalles",
        "delete": "Eliminar",
        "copySuccess": "¡Correo copiado!",
        "copyAllSuccess": "¡{count} correos copiados!",
        "deleteConfirm": "¿Estás seguro de que quieres eliminar este envío?",
        "deleteSuccess": "Envío eliminado",
        "deleteError": "Error al eliminar"
      },
      "sheet": {
        "replyViaEmail": "Responder vía Email",
        "sender": "Remitente",
        "message": "Mensaje",
        "adminControls": "Controles de Admin",
        "status": "Estado",
        "internalNotes": "Notas Internas",
        "notesPlaceholder": "Añadir notas privadas aquí...",
        "cancel": "Cancelar",
        "save": "Guardar Cambios",
        "updateSuccess": "Envío actualizado",
        "updateError": "Error al actualizar",
        "statuses": {
          "new": "Nuevo",
          "read": "Leído",
          "replied": "Respondido",
          "archived": "Archivado"
        }
      }
    },
    "affiliates": {
      "title": "Gestión de Afiliados",
      "description": "Gestionar solicitudes de afiliados y pagos",
      "stats": {
        "total": "Total de Afiliados",
        "pendingApps": "Solicitudes Pendientes",
        "pendingPayouts": "Pagos Pendientes"
      },
      "tabs": {
        "applications": "Solicitudes",
        "payouts": "Pagos",
        "all": "Todos los Afiliados"
      },
      "applications": {
        "title": "Solicitudes de Afiliados",
        "description": "Revisar y aprobar nuevas solicitudes de afiliados.",
        "empty": "No se encontraron solicitudes pendientes.",
        "table": {
          "user": "Usuario",
          "code": "Código",
          "note": "Nota",
          "date": "Fecha",
          "actions": "Acciones"
        },
        "toast": {
          "approved": "Afiliado aprobado exitosamente",
          "rejected": "Afiliado rechazado",
          "error": "Error al actualizar la solicitud"
        }
      },
      "payouts": {
        "title": "Solicitudes de Pago",
        "description": "Procesar solicitudes de pago pendientes.",
        "empty": "No se encontraron pagos pendientes.",
        "table": {
          "affiliate": "Afiliado",
          "amount": "Monto",
          "method": "Método",
          "details": "Detalles",
          "date": "Solicitado",
          "action": "Acción",
          "process": "Procesar"
        },
        "toast": {
          "processed": "Pago procesado exitosamente",
          "error": "Error al procesar el pago"
        }
      },
      "all": {
        "title": "Todos los Afiliados",
        "description": "Ver todos los afiliados registrados y su estado.",
        "table": {
          "user": "Usuario",
          "code": "Código",
          "status": "Estado",
          "created": "Unido"
        }
      },
      "modals": {
        "approve": {
          "title": "Aprobar Afiliado",
          "description": "Establecer la tasa de comisión para este afiliado.",
          "rateLabel": "Tasa de Comisión (%)",
          "cancel": "Cancelar",
          "confirm": "Aprobar"
        },
        "reject": {
          "title": "Rechazar Solicitud",
          "description": "¿Estás seguro de que quieres rechazar esta solicitud?",
          "reasonLabel": "Razón (Opcional)",
          "placeholder": "¿Por qué se rechaza?",
          "cancel": "Cancelar",
          "confirm": "Rechazar"
        },
        "payout": {
          "title": "Procesar Pago",
          "description": "Introduzca los detalles de la transacción para marcar este pago como completo.",
          "txLabel": "ID de Transacción (Opcional)",
          "placeholder": "ej. tx_123456789",
          "cancel": "Cancelar",
          "confirm": "Marcar como Pagado"
        }
      },
      "errors": {
        "generic": "Algo salió mal. Por favor, inténtelo de nuevo."
      }
    },
    "posts": {
      "title": "Entradas del Blog",
      "description": "Administra el contenido de tu blog.",
      "create": "Crear Entrada",
      "table": {
        "title": "Título",
        "slug": "Slug",
        "status": "Estado",
        "date": "Fecha",
        "actions": "Acciones",
        "empty": "No se encontraron entradas.",
        "published": "Publicado",
        "draft": "Borrador",
        "deleteConfirm": "¿Estás seguro de que quieres eliminar \"{title}\"?",
        "deleteSuccess": "Entrada eliminada",
        "deleteError": "Error al eliminar la entrada"
      },
      "editor": {
        "createTitle": "Crear Nueva Entrada",
        "editTitle": "Editar Entrada",
        "description": "Escribe y publica contenido para tu blog.",
        "back": "Volver a Entradas",
        "titleLabel": "Título de la Entrada",
        "titlePlaceholder": "Ingresa el título",
        "slugLabel": "Slug",
        "excerptLabel": "Extracto",
        "excerptPlaceholder": "Breve resumen para SEO y vistas previas",
        "coverImageLabel": "URL de Imagen de Portada",
        "contentPlaceholder": "Empieza a escribir tu contenido increíble aquí (Markdown soportado)...",
        "published": "Publicado",
        "draft": "Borrador",
        "saveDraft": "Guardar Borrador",
        "updatePublish": "Actualizar y Publicar",
        "publish": "Publicar",
        "validationError": "Por favor completa título, slug y contenido",
        "publishSuccess": "¡Entrada publicada con éxito!",
        "draftSuccess": "¡Borrador guardado con éxito!",
        "saveError": "Error al guardar la entrada"
      }
    },
    "legal": {
      "title": "Generador Legal",
      "description": "Genera y gestiona documentos legales usando Gemini AI.",
      "tabs": {
        "privacy": "Política de Privacidad",
        "terms": "Términos de Servicio",
        "cookie": "Política de Cookies",
        "refund": "Política de Reembolso"
      },
      "toasts": {
        "saveSuccess": "Documento guardado exitosamente",
        "saveError": "Error al guardar documento",
        "generateSuccess": "Documento Generado",
        "generateDesc": "Nueva versión de {doc} creada con IA.",
        "generateError": "Generación Fallida",
        "generateErrorDesc": "Error al generar documento. Por favor, inténtelo de nuevo.",
        "publishSuccess": "Documento Publicado",
        "publishDesc": "{title} está ahora en vivo.",
        "publishError": "Publicación Fallida",
        "publishErrorDesc": "Error al publicar documento."
      },
      "editor": {
        "lastUpdated": "Versión {version} • Última actualización {date}",
        "noDoc": "Aún no se ha generado ningún documento",
        "published": "Publicado",
        "draft": "Borrador",
        "generate": "Generar con Gemini",
        "publish": "Publicar Ahora",
        "viewApi": "Ver API JSON",
        "editorLabel": "Editor",
        "autoSave": "Los cambios se guardan automáticamente al salir.",
        "previewLabel": "Vista Previa",
        "empty": "Aún no se ha generado ningún documento. Haz clic en el botón generar para crear uno usando IA."
      }
    },
    "analytics": {
      "title": "Panel de Analíticas",
      "description": "Uso de API en tiempo real y métricas de rendimiento.",
      "live": "En vivo",
      "charts": {
        "requests": "Total de Solicitudes",
        "count": "Conteo",
        "requestsOverTime": "Solicitudes a lo largo del tiempo",
        "topEndpoints": "Endpoints Principales",
        "noData": "No hay datos disponibles para este periodo"
      },
      "stats": {
        "totalRequests": "Total de Solicitudes",
        "allTime": "Todo el tiempo",
        "successRate": "Tasa de Éxito",
        "healthy": "Saludable",
        "needsAttention": "Necesita Atención",
        "issues": "Problemas Detectados",
        "avgResponseTime": "Tiempo de Respuesta Promedio",
        "fast": "Rápido",
        "slow": "Lento",
        "good": "Bueno",
        "degraded": "Degradado",
        "errors": "Conteo de Errores",
        "failedRequests": "Solicitudes fallidas"
      },
      "table": {
        "topUsers": "Usuarios Principales",
        "rank": "Rango",
        "userId": "ID de Usuario",
        "requests": "Solicitudes",
        "noData": "No se encontraron usuarios",
        "loadError": "Error al cargar datos analíticos"
      }
    },
    "system": {
      "title": "Estado del Sistema",
      "description": "Monitorear dependencias críticas del sistema",
      "refresh": "Actualizar",
      "overallHealth": "Salud General",
      "lastChecked": "Última comprobación",
      "uptime": "Tiempo de actividad",
      "error": "Error:",
      "dependencies": {
        "database": "Base de Datos",
        "redis": "Caché Redis",
        "paymentProvider": "Proveedor de Pagos",
        "backgroundJobs": "Trabajos en Segundo Plano"
      },
      "maintenance": {
        "title": "Acciones de Mantenimiento",
        "resetUsage": "Restablecer Uso de Créditos",
        "resetUsageDesc": "Activa manualmente el restablecimiento de créditos para todos los usuarios.",
        "triggerReset": "Activar Restablecimiento"
      },
      "systemInfo": {
        "title": "Información del Sistema",
        "version": "Versión",
        "environment": "Entorno"
      },
      "failedFetch": "Error al obtener estado del sistema"
    },
    "tickets": {
      "title": "Tickets de Soporte",
      "description": "Gestiona y responde a solicitudes de soporte de usuarios."
    },
    "organizations": {
      "title": "Organizaciones",
      "description": "Gestionar organizaciones y equipos.",
      "table": {
        "members": "Miembros",
        "actions": "Acciones",
        "organization": "Organización",
        "owner": "Propietario",
        "subscription": "Suscripción",
        "created": "Creado",
        "empty": "No se encontraron organizaciones.",
        "seats": "asientos",
        "copyId": "Copiar ID",
        "idCopied": "ID copiado al portapapeles",
        "viewDetails": "Ver Detalles",
        "delete": "Eliminar Organización",
        "deleteConfirmTitle": "¿Estás absolutamente seguro?",
        "deleteConfirmDesc": "Esta acción no se puede deshacer. Esto eliminará permanentemente la organización y todos los datos asociados.",
        "cancel": "Cancelar",
        "deleting": "Eliminando...",
        "deleteSuccess": "Organización eliminada exitosamente",
        "deleteError": "Error al eliminar la organización",
        "unknown": "Desconocido",
        "na": "N/A"
      },
      "descriptionWithCount": "Manage platform organizations and teams ({count} total)",
      "searchPlaceholder": "Buscar organizaciones...",
      "sheet": {
        "title": "Miembros de la Organización",
        "description": "Ver todos los miembros pertenecientes a esta organización.",
        "membersList": "Miembros ({count})",
        "empty": "No se encontraron miembros en esta organización.",
        "fetchError": "Error al obtener miembros",
        "loadError": "Error al cargar detalles de la organización",
        "unknownUser": "Usuario Desconocido"
      }
    },
    "users": {
      "title": "Usuarios",
      "description": "Gestionar usuarios y permisos.",
      "table": {
        "actions": "Acciones",
        "user": "Usuario",
        "subscription": "Suscripción",
        "joined": "Unido",
        "empty": "No se encontraron usuarios.",
        "copyId": "Copiar ID de Usuario",
        "impersonate": "Suplantar Usuario",
        "impersonateConfirmTitle": "Suplantar Usuario",
        "impersonateConfirmDesc": "Estás a punto de iniciar sesión como {email}. ¿Proceder?",
        "cancel": "Cancelar",
        "confirm": "Confirmar"
      },
      "searchPlaceholder": "Buscar usuarios..."
    },
    "waitlist": {
      "title": "Lista de Espera",
      "description": "Gestionar usuarios en la lista de espera.",
      "table": {
        "email": "Correo",
        "actions": "Acciones",
        "source": "Fuente",
        "signedUp": "Registrado",
        "empty": "Aún no hay registros en la lista de espera.",
        "copyAll": "Copiar todos los correos",
        "copy": "Copiar correo",
        "copySuccess": "Correo copiado al portapapeles",
        "copyAllSuccess": "{count} correos copiados al portapapeles",
        "remove": "Eliminar",
        "removedSuccess": "Entrada eliminada de la lista de espera",
        "removeError": "Error al eliminar la entrada"
      },
      "descriptionWithCount": "Gestionar registros de prelanzamiento ({count} total)",
      "fetchError": "Error al obtener la lista de espera"
    },
    "webhooks": {
      "title": "Webhooks",
      "description": "Monitorear y depurar eventos de webhooks.",
      "filters": {
        "title": "Filtros",
        "provider": "Proveedor",
        "allProviders": "Todos los Proveedores",
        "status": "Estado",
        "allStatuses": "Todos los Estados",
        "statusOptions": {
          "success": "Éxito",
          "failed": "Fallido",
          "pending": "Pendiente",
          "processing": "Procesando"
        }
      },
      "table": {
        "recent": "Webhooks Recientes",
        "provider": "Proveedor",
        "eventType": "Tipo de Evento",
        "status": "Estado",
        "attempts": "Intentos",
        "duration": "Duración",
        "created": "Creado",
        "actions": "Acciones",
        "empty": "No se encontraron webhooks",
        "retry": "Reintentar Webhook",
        "errorMessage": "Mensaje de Error",
        "eventId": "ID de Evento",
        "lastAttempt": "Último Intento"
      },
      "refresh": "Actualizar",
      "retryInitiated": "Reintento de webhook iniciado",
      "retryError": "Error al reintentar webhook",
      "loadError": "Error al cargar registros de webhook",
      "stats": {
        "total": "Webhooks Totales",
        "success": "Exitosos",
        "failed": "Fallidos",
        "pending": "Pendientes"
      }
    }
  },
  "Support": {
    "title": "Soporte",
    "tickets": {
      "title": "Tickets de Soporte",
      "description": "Ver y gestionar tus tickets de soporte",
      "trackDescription": "Rastrea y gestiona tus solicitudes de soporte.",
      "create": {
        "button": "Nuevo Ticket",
        "title": "Crear Ticket de Soporte",
        "description": "Describe tu problema y te responderemos lo antes posible.",
        "subject": "Asunto",
        "subjectPlaceholder": "Resumen breve del problema",
        "category": "Categoría",
        "priority": "Prioridad",
        "descriptionLabel": "Descripción",
        "descriptionPlaceholder": "Por favor proporciona detalles sobre tu problema...",
        "cancel": "Cancelar",
        "submit": "Enviar Ticket",
        "success": "Ticket creado exitosamente",
        "error": "Error al crear el ticket",
        "validation": {
          "subject": "Por favor ingresa un asunto",
          "description": "Por favor describe tu problema"
        },
        "categories": {
          "general": "General",
          "billing": "Facturación",
          "technical": "Técnico",
          "feature_request": "Solicitud de Función",
          "bug": "Reporte de Error"
        },
        "priorities": {
          "low": "Baja",
          "normal": "Normal",
          "high": "Alta",
          "urgent": "Urgente"
        }
      },
      "table": {
        "id": "ID",
        "subject": "Asunto",
        "status": "Estado",
        "priority": "Prioridad",
        "lastUpdated": "Última Actualización",
        "statusValues": {
          "open": "Abierto",
          "closed": "Cerrado",
          "unknown": "Desconocido"
        },
        "priorityValues": {
          "normal": "Normal"
        }
      }
    }
  }
} as const;

export default messages;
