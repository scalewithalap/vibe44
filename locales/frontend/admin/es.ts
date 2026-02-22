/**
 * =============================================================================
 * FRONTEND LOCALE — Admin (es)
 * =============================================================================
 *
 * This module contains translations for the super-admin dashboard:
 * - Super Admin Dashboard (SuperAdmin)
 * - User Impersonation actions (Impersonation)
 *
 * @module locales/frontend/admin/es
 * =============================================================================
 */

const messages = {
  SuperAdmin: {
    dashboard: {
      title: "Panel de Administración",
      description: "Bienvenido al área de administración.",
    },
    nav: {
      menu: "Menú de Administración",
      posts: "Entradas del Blog",
      blogCategories: "Categorías del Blog",
      conversations: "Conversaciones IA",
      tickets: "Tickets de Soporte",
      analytics: "Analíticas",
      legal: "Documentos Legales",
      knowledgeBase: "Base de Conocimiento",
      waitlist: "Lista de Espera",
      contacts: "Envíos de Contacto",
      users: "Usuarios",
      organizations: "Organizaciones",
      webhooks: "Webhooks",
    },

    /** Notificaciones de Admin */
    notifications: {
      newSupportRequest: "Nueva Solicitud de Soporte",
      newMessage: 'Nuevo mensaje de {name}: "{preview}..."',
      view: "Ver",
      dismiss: "Descartar",
    },

    /** Gestión de categorías del blog */
    blogCategories: {
      title: "Categorías del Blog",
      description: "Organiza tus entradas del blog con categorías.",
      create: "Nueva Categoría",
      table: {
        icon: "Icono",
        empty: "Sin categorías aún. Crea la primera.",
        edit: "Editar categoría",
        delete: "Eliminar categoría",
        deleteConfirm: '¿Estás seguro de que quieres eliminar "{name}"?',
        deleteSuccess: "Categoría eliminada",
        deleteError: "Error al eliminar categoría",
      },
      dialog: {
        createTitle: "Crear Categoría",
        editTitle: "Editar Categoría",
        createDescription:
          "Añade una nueva categoría para organizar tus entradas.",
        editDescription: "Actualiza los detalles de la categoría.",
        namePlaceholder: "ej. Tecnología",
        slugPlaceholder: "ej. tecnologia",
        iconLabel: "Icono (emoji)",
        iconPlaceholder: "ej. 🚀",

        validationError: "Nombre y slug son obligatorios.",
        createSuccess: "¡Categoría creada!",
        updateSuccess: "¡Categoría actualizada!",
        saveError: "Error al guardar categoría",
      },
    },
    conversations: {
      title: "Conversaciones IA",
      description:
        "Monitorear y gestionar conversaciones de usuarios con el asistente de soporte IA",
      stats: {
        total: "Conversaciones Totales",
        fromSupport: "De tickets de soporte",
        live: "En vivo",
        escalated: "Escaladas",
        actionReq: "Acción Req",
      },
      panel: {
        selectTitle: "Selecciona una conversación",
        selectDesc: "Elige una conversación de la lista para ver detalles",
        aiConversation: "Conversación IA",

        noSelection: "Selecciona una conversación para ver",
      },
    },
    knowledgeBase: {
      title: "Base de Conocimiento",
      description:
        "Gestiona el conocimiento de la IA. Los documentos subidos aquí se incrustan automáticamente y se usan para respuestas RAG.",
      metaTitle: "Base de Conocimiento | Admin",
      metaDescription: "Gestionar documentos RAG para el agente de soporte IA.",
      searchPlaceholder: "Buscar documentos...",
      deleteSuccess: "Documento eliminado",
      deleteError: "Error al eliminar documento",
      deleteConfirmAlert:
        "¿Estás seguro de que quieres eliminar este documento?",
      statusSuccess: "Estado actualizado",
      statusError: "Error al actualizar estado",
      editor: {
        titleLabel: "Título",
        titlePlaceholder: "ej. Cómo crear una cuenta",
        contentLabel: "Contenido",
        createSuccess: "Documento creado exitosamente",
        updateSuccess: "Documento actualizado exitosamente",
        saveError: "Error al guardar documento",

        createTitle: "Nuevo Documento",
        editTitle: "Editar Documento",
        createDescription:
          "Crea una nueva entrada para la base de conocimiento.",
        editDescription:
          "Actualiza el contenido y la configuración del documento.",
        write: "Escribir",
        selectPlaceholder: "Seleccionar uno",
        contentPlaceholder: "Soporta **markdown**, listas, encabezados, etc.",
        visible: "Visible",
        hidden: "Oculto",
        noContent: "Sin contenido para previsualizar",
        aiHint:
          "La IA usará este contenido para responder preguntas de usuarios. Sé detallado y preciso.",
      },
      categories: {},
      empty: {
        title: "No se encontraron documentos",
        searchDescription: "Intenta ajustar tus términos de búsqueda",
        createDescription: "Comienza añadiendo un nuevo documento",
        action: "Crea tu primer documento",
      },
      card: {
        activate: "Activar",
        deactivate: "Desactivar",
        inactiveBadge: "INACTIVO",
        chars: "{count} cars",
        updatedPrefix: "Actualizado {time}",
      },
      filter: {
        title: "Categorías",
        allDocuments: "Todos los Documentos",
      },
    },
    contacts: {
      title: "Envíos de Contacto",
      description: "Gestionar consultas entrantes ({count} total)",
      metaTitle: "Envíos de Contacto | Admin",
      metaDescription: "Gestionar mensajes del formulario de contacto",
      table: {
        sender: "Remitente",
        copyAll: "Copiar Todos los Correos",
        empty: {
          title: "Aún no hay mensajes",
          description:
            "Los nuevos envíos del formulario de contacto aparecerán aquí. ¡Vuelve más tarde!",
        },
        viewDetails: "Ver Detalles",
        copySuccess: "¡Correo copiado!",
        copyAllSuccess: "¡{count} correos copiados!",
        deleteConfirm: "¿Estás seguro de que quieres eliminar este envío?",
        deleteSuccess: "Envío eliminado",
        deleteError: "Error al eliminar",
      },
      sheet: {
        sender: "Remitente",
        adminControls: "Controles de Admin",
        updateError: "Error al actualizar",
        statuses: {
          new: "Nuevo",
          read: "Leído",
          replied: "Respondido",
          archived: "Archivado",
        },
      },
    },
    affiliates: {
      title: "Gestión de Afiliados",
      description: "Gestionar solicitudes de afiliados y pagos",
      stats: {
        total: "Total de Afiliados",
        pendingApps: "Solicitudes Pendientes",
        pendingPayouts: "Pagos Pendientes",
      },
      tabs: {
        applications: "Solicitudes",
        payouts: "Pagos",
        all: "Todos los Afiliados",
      },
      applications: {
        title: "Solicitudes de Afiliados",
        description: "Revisar y aprobar nuevas solicitudes de afiliados.",
        empty: "No se encontraron solicitudes pendientes.",
        table: {
          code: "Código",
          note: "Nota",
        },
        toast: {
          approved: "Afiliado aprobado exitosamente",
          rejected: "Afiliado rechazado",
          error: "Error al actualizar la solicitud",
        },
      },
      payouts: {
        title: "Solicitudes de Pago",
        description: "Procesar solicitudes de pago pendientes.",
        empty: "No se encontraron pagos pendientes.",
        table: {
          affiliate: "Afiliado",
          method: "Método",
          details: "Detalles",
          date: "Solicitado",
          action: "Acción",
          process: "Procesar",
        },
        toast: {
          processed: "Pago procesado exitosamente",
          error: "Error al procesar el pago",
        },
      },
      all: {
        title: "Todos los Afiliados",
        description: "Ver todos los afiliados registrados y su estado.",
        table: {
          code: "Código",
          created: "Unido",
        },
      },
      modals: {
        approve: {
          title: "Aprobar Afiliado",
          description: "Establecer la tasa de comisión para este afiliado.",
          rateLabel: "Tasa de Comisión (%)",
          confirm: "Aprobar",
        },
        reject: {
          title: "Rechazar Solicitud",
          description: "¿Estás seguro de que quieres rechazar esta solicitud?",
          reasonLabel: "Razón (Opcional)",
          placeholder: "¿Por qué se rechaza?",
          confirm: "Rechazar",
        },
        payout: {
          title: "Procesar Pago",
          description:
            "Introduzca los detalles de la transacción para marcar este pago como completo.",
          txLabel: "ID de Transacción (Opcional)",
          placeholder: "ej. tx_123456789",
          confirm: "Marcar como Pagado",
        },
      },
      errors: {},
    },
    posts: {
      title: "Entradas del Blog",
      description: "Administra el contenido de tu blog.",
      create: "Crear Entrada",
      table: {
        empty: "No se encontraron entradas.",
        deleteConfirm: '¿Estás seguro de que quieres eliminar "{title}"?',
        deleteSuccess: "Entrada eliminada",
        deleteError: "Error al eliminar la entrada",
      },
      editor: {
        createTitle: "Crear Nueva Entrada",
        editTitle: "Editar Entrada",
        description: "Escribe y publica contenido para tu blog.",
        back: "Volver a Entradas",
        titleLabel: "Título de la Entrada",
        titlePlaceholder: "Ingresa el título",
        slugPlaceholder: "slug-url-entrada",
        excerptLabel: "Extracto",
        excerptPlaceholder: "Breve resumen para SEO y vistas previas",
        coverImageLabel: "URL de Imagen de Portada",
        coverImagePlaceholder: "https://...",
        contentPlaceholder:
          "Empieza a escribir tu contenido increíble aquí (Markdown soportado)...",
        categoryPlaceholder: "Seleccionar una categoría",
        noCategory: "Sin Categoría",
        saveDraft: "Guardar Borrador",
        updatePublish: "Actualizar y Publicar",
        publish: "Publicar",
        validationError: "Por favor completa título, slug y contenido",
        publishSuccess: "¡Entrada publicada con éxito!",
        draftSuccess: "¡Borrador guardado con éxito!",
        saveError: "Error al guardar la entrada",
        toolbar: {
          bold: "Negrita",
          italic: "Cursiva",
          unorderedList: "Lista desordenada",
          orderedList: "Lista ordenada",
          link: "Enlace",
          image: "Imagen",
          codeBlock: "Bloque de código",
        },
      },
    },
    legal: {
      title: "Generador Legal",
      description: "Genera y gestiona documentos legales usando Gemini AI.",
      tabs: {
        privacy: "Política de Privacidad",
        terms: "Términos de Servicio",
        refund: "Política de Reembolso",
      },
      toasts: {
        saveSuccess: "Documento guardado exitosamente",
        saveError: "Error al guardar documento",
        generateSuccess: "Documento Generado",
        generateDesc: "Nueva versión de {doc} creada con IA.",
        generateError: "Generación Fallida",
        generateErrorDesc:
          "Error al generar documento. Por favor, inténtelo de nuevo.",
        publishSuccess: "Documento Publicado",
        publishDesc: "{title} está ahora en vivo.",
        publishError: "Publicación Fallida",
        publishErrorDesc: "Error al publicar documento.",
      },
      editor: {
        lastUpdated: "Versión {version} • Última actualización {date}",
        noDoc: "Aún no se ha generado ningún documento",
        generate: "Generar con Gemini",
        publish: "Publicar Ahora",
        viewApi: "Ver API JSON",
        editorLabel: "Editor",
        autoSave: "Los cambios se guardan automáticamente al salir.",
        empty:
          "Aún no se ha generado ningún documento. Haz clic en el botón generar para crear uno usando IA.",
      },
    },
    analytics: {
      title: "Panel de Analíticas",
      description: "Uso de API en tiempo real y métricas de rendimiento.",
      live: "En vivo",
      charts: {
        requests: "Total de Solicitudes",
        count: "Conteo",
        requestsOverTime: "Solicitudes a lo largo del tiempo",
        topEndpoints: "Endpoints Principales",
        noData: "No hay datos disponibles para este periodo",
      },
      stats: {
        totalRequests: "Total de Solicitudes",
        allTime: "Todo el tiempo",
        successRate: "Tasa de Éxito",
        healthy: "Saludable",
        needsAttention: "Necesita Atención",
        issues: "Problemas Detectados",
        avgResponseTime: "Tiempo de Respuesta Promedio",
        fast: "Rápido",
        slow: "Lento",
        good: "Bueno",
        degraded: "Degradado",
        errors: "Conteo de Errores",
        failedRequests: "Solicitudes fallidas",
      },
      table: {
        topUsers: "Usuarios Principales",
        rank: "Rango",
        userId: "ID de Usuario",
        requests: "Solicitudes",
        noData: "No se encontraron usuarios",
        loadError: "Error al cargar datos analíticos",
      },
    },
    system: {
      title: "Estado del Sistema",
      description: "Monitorear dependencias críticas del sistema",
      overallHealth: "Salud General",
      lastChecked: "Última comprobación",
      uptime: "Tiempo de actividad",
      error: "Error:",
      dependencies: {
        database: "Base de Datos",
        redis: "Caché Redis",
        paymentProvider: "Proveedor de Pagos",
        backgroundJobs: "Trabajos en Segundo Plano",
      },
      maintenance: {
        title: "Acciones de Mantenimiento",
        resetUsage: "Restablecer Uso de Créditos",
        resetUsageDesc:
          "Activa manualmente el restablecimiento de créditos para todos los usuarios.",
        triggerReset: "Activar Restablecimiento",
      },
      systemInfo: {
        title: "Información del Sistema",
        version: "Versión",
        environment: "Entorno",
      },
      failedFetch: "Error al obtener estado del sistema",
      statusMessages: {
        databaseUnreachable: "Base de datos inaccesible",
        redisNotConfigured:
          "Redis no configurado (limitación de tasa desactivada)",
        redisStatus: "Redis devolvió {status}",
        redisUnreachable: "Redis inaccesible",
        missingEnvVars: "Faltan variables de entorno: {vars}",
        providerActive: "Proveedor: {provider}",
        qstashNotConfigured:
          "QStash no configurado (tareas programadas desactivadas)",
        qstashKeysMissing: "Claves de firma de QStash no configuradas",
      },
    },
    tickets: {
      title: "Tickets de Soporte",
      description: "Gestiona y responde a solicitudes de soporte de usuarios.",
    },
    organizations: {
      title: "Organizaciones",
      description: "Gestionar organizaciones y equipos.",
      table: {
        empty: "No se encontraron organizaciones.",
        seats: "asientos",
        copyId: "Copiar ID",
        idCopied: "ID copiado al portapapeles",
        viewDetails: "Ver Detalles",
        deleteConfirmTitle: "¿Estás absolutamente seguro?",
        deleteConfirmDesc:
          "Esta acción no se puede deshacer. Esto eliminará permanentemente la organización y todos los datos asociados.",
        deleteSuccess: "Organización eliminada exitosamente",
      },
      descriptionWithCount:
        "Gestionar organizaciones y equipos de la plataforma ({count} total)",
      searchPlaceholder: "Buscar organizaciones...",
      sheet: {
        title: "Miembros de la Organización",
        description:
          "Ver todos los miembros pertenecientes a esta organización.",
        membersList: "Miembros ({count})",
        empty: "No se encontraron miembros en esta organización.",
        fetchError: "Error al obtener miembros",
      },
    },
    users: {
      title: "Usuarios",
      description: "Gestionar usuarios y permisos.",
      table: {
        joined: "Unido",
        empty: "No se encontraron usuarios.",
        copyId: "Copiar ID de Usuario",
        impersonate: "Suplantar Usuario",
        impersonateConfirmTitle: "Suplantar Usuario",
        impersonateConfirmDesc:
          "Estás a punto de iniciar sesión como {email}. ¿Proceder?",
        copyIdSuccess: "ID de usuario copiado al portapapeles",
        impersonateSuccess: "Suplantación iniciada",
        impersonateError: "Error al suplantar usuario",
        unnamedUser: "Usuario sin nombre",
        thisUser: "este usuario",
      },
      searchPlaceholder: "Buscar usuarios...",
    },

    webhooks: {
      title: "Registros de Webhooks",
      loadError: "Error al cargar los registros de webhooks",
      retryInitiated: "Reintento iniciado",
      retryError: "Error al reintentar el webhook",
      stats: {
        total: "Total de Webhooks",
      },
      filters: {
        provider: "Proveedor",
        allProviders: "Todos los Proveedores",
        allStatuses: "Todos los Estados",
        statusOptions: {},
      },
      table: {
        recent: "Registros Recientes",
        provider: "Proveedor",
        eventType: "Tipo de Evento",
        attempts: "Intentos",
        duration: "Duración",
        empty: "No se encontraron registros de webhooks",
        errorMessage: "Mensaje de Error",
        eventId: "ID del Evento",
        lastAttempt: "Último Intento",
      },
      providers: {
        stripe: "Stripe",
        polar: "Polar",
        lemonsqueezy: "Lemon Squeezy",
        creem: "Creem",
        dodo: "Dodo",
      },
      status: {},
    },
  },
  Impersonation: {
    banner: "⚠️ Suplantando: {email}",
    stop: "Detener suplantación",
    errorSelf: "No puedes suplantarte a ti mismo.",
    errorAdmin: "No puedes suplantar a otro super-administrador.",
    stopSuccess: "Suplantación detenida",
    stopError: "Error al detener suplantación",
    alreadyImpersonating:
      "Ya estás suplantando a un usuario. Detén la sesión actual primero.",
    targetUserNotFound: "Usuario objetivo no encontrado",
    startError: "Error al iniciar suplantación",
    noActiveSession: "No hay sesión de suplantación activa",
    userNoLongerExists: "El usuario suplantado ya no existe",
    fetchProfileError: "Error al obtener perfil del usuario suplantado",
    fetchAuthUserError:
      "Error al obtener datos de autenticación del usuario suplantado",
    superAdminRequired: "Acceso de super-administrador requerido",
  },
  Admin: {
    serverActions: {
      fetchUsersError: "Error al obtener usuarios",
      fetchOrgsError: "Error al obtener organizaciones",
      orgNotFound: "Organización no encontrada",
      fetchAppsError: "Error al obtener solicitudes",
      affiliateNotFound: "Afiliado no encontrado",
      approveAffiliateError: "Error al aprobar afiliado",
      rejectAffiliateError: "Error al rechazar afiliado",
      fetchPayoutsError: "Error al obtener pagos",
      processPayoutError: "Error al procesar pago",
      fetchHealthError: "Error al obtener estado del sistema",
      qstashNotConfigured: "QStash no configurado",
      qstashError: "Error de QStash: {status}",
      resetUsageError: "Error al activar restablecimiento de uso",
      fetchApiStatsError: "Error al obtener estadísticas de uso de API",
      fetchConversationsError: "Error al obtener conversaciones",
      conversationNotFound: "Conversación no encontrada",
      fetchConversationError: "Error al obtener conversación",
      invalidStatus: "Estado inválido. Debe ser: active, resolved o escalated",
      updateConversationError: "Error al actualizar conversación",
      messageContentRequired: "Contenido del mensaje requerido",
      sendReplyError: "Error al enviar respuesta",
      fetchTicketsError: "Error al obtener tickets de soporte",
      ticketNotFound: "Ticket no encontrado",
      fetchTicketError: "Error al obtener ticket",
      fetchPostsError: "Error al obtener entradas",
      createPostError: "Error al crear entrada",
      postNotFound: "Entrada no encontrada",
      fetchPostError: "Error al obtener entrada",
      updatePostError: "Error al actualizar entrada",
      deletePostError: "Error al eliminar entrada",
      fetchCategoriesError: "Error al obtener categorías",
      createCategoryError: "Error al crear categoría",
      categoryNotFound: "Categoría no encontrada",
      internalServerError: "Error interno del servidor",
      documentIdRequired: "ID de documento requerido",
      invalidDocumentId: "ID de documento inválido",
      fetchLegalDocsError: "Error al obtener documentos legales",
      invalidDocType: "Tipo de documento inválido",
      generateDocError: "Error al generar documento",
      fetchWebhookLogsError: "Error al obtener registros de webhook",
      fetchWebhookStatsError: "Error al obtener estadísticas de webhook",
      webhookNotFound: "Registro de webhook no encontrado",
      retryFailedOnly: "Solo se pueden reintentar webhooks fallidos",
      unknownProvider: "Proveedor desconocido: {provider}",
      retryError: "Reintento fallido",
      retryWebhookError: "Error al reintentar webhook",
    },
  },
} as const;

export default messages;
