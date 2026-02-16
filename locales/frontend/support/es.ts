/**
 * =============================================================================
 * FRONTEND LOCALE — Support Chat (es)
 * =============================================================================
 *
 * Módulo de traducciones al español para el widget de soporte.
 *
 * @module locales/frontend/support/es
 * =============================================================================
 */

const messages = {
  Support: {
    hero: {
      title: "¿Cómo podemos ayudar?",
      subtitle:
        "Documentación detallada, soporte de la comunidad y asistencia de IA/Humana.",
      searchPlaceholder: "Buscar ayuda...",
    },
    commonQueries: {
      title: "Preguntas Frecuentes",
      billing: "Facturación y Suscripciones",
      account: "Configuración de Cuenta",
      api: "Uso de API",
      integrations: "Integraciones",
    },
    contact: {
      title: "¿Aún necesitas ayuda?",
      subtitle: "Nuestro equipo de soporte está a un mensaje de distancia.",
      email: "Soporte por Email",
      chat: "Iniciar Chat",
    },
    chat: {
      title: "Agente de Soporte IA",
      subtitle: "Pregúntame cualquier cosa sobre AgentNative",
      placeholder: "Escribe tu mensaje...",
      thinking: "El agente está pensando...",
      poweredBy: "Desarrollado por AgentNative AI",
      welcomeUser: "¡Hola {name}! ¿Cómo puedo ayudarte hoy?",
      welcomeUserGeneric: "¡Hola! ¿Cómo puedo ayudarte hoy?",
      welcomeGuest:
        "¡Hola! Soy el bot de soporte de AgentNative. ¿Cómo puedo asistirte?",
      suggested: {
        pricing: "¿Cómo funcionan los precios?",
        features: "¿Qué características se incluyen?",
        deploy: "¿Cómo despliego mi aplicación?",
      },
      agentName: "Bot de Soporte",
      agentRole: "Asistente IA",
      humanRole: "Soporte Humano",
      statusInfo: {
        escalated: "El equipo responderá pronto",
        guest: "Modo invitado",
        online: "En línea ahora",
      },
      banners: {
        guest: "💬 Inicia sesión para guardar tu historial",
        escalated: "🎫 Escalado a soporte humano",
      },
      connecting: "Conectando con IA...",
      tryAgain: "Intentar de nuevo",
      newConversation: "Nueva Conversación",
      history: "Historial de Chat",
      clearHistory: "Borrar Historial",
      feedback: {
        title: "¿Fue útil?",
        up: "Sí",
        down: "No",
        thanks: "¡Gracias por tus comentarios!",
      },
      error: {
        generic: "Algo salió mal. Por favor intenta de nuevo.",
        limit:
          "Has alcanzado el límite de mensajes. Por favor actualiza para soporte ilimitado.",
        loadFailed: "Error al cargar la conversación",
        connectFailed: "Error al conectar al chat",
        recordingNotSupported:
          "Grabación de voz no soportada en este navegador",
        micAccessDenied: "Acceso al micrófono denegado",
        noMicFound: "No se encontró micrófono",
        httpsRequired: "Las funciones de voz requieren HTTPS",
        startRecordingFailed: "Error al iniciar grabación",
        transcriptionFailed: "Error en transcripción",
        sendFailed: "Error al enviar mensaje",
        generateVoiceFailed: "Error al generar voz",
      },
      input: {
        send: "Enviar Mensaje",
        attach: "Adjuntar Archivo",
      },
      status: {
        online: "En línea",
        typing: "Escribiendo...",
        offline: "Desconectado",
      },
      date: {
        justNow: "Justo ahora",
        hoursAgo: "Hace {hours}h",
        yesterday: "Ayer",
        daysAgo: "Hace {days}d",
      },
      guest: {
        preview: "Conversación de invitado",
      },
    },
    faq: {
      title: "Preguntas Frecuentes",
      viewAll: "Ver Todas las FAQs",
    },
    tickets: {
      title: "Tus Tickets",
      description: "Gestiona y rastrea tus solicitudes de soporte.",
      create: "Crear Ticket",
      id: "ID",
      subject: "Asunto",
      status: "Estado",
      priority: "Prioridad",
      lastUpdated: "Última Actualización",
      empty: "No se encontraron tickets de soporte.",
      createTitle: "Crear Ticket de Soporte",
      createDesc: "Describe tu problema y te responderemos.",
      subjectLabel: "Asunto",
      subjectPlaceholder: "Resumen breve del problema",
      messageLabel: "Mensaje",
      messagePlaceholder: "Por favor proporciona detalles sobre tu problema...",
      categoryLabel: "Categoría",
      submit: "Enviar Ticket",
      cancel: "Cancelar",
      success: "Ticket creado exitosamente",
      newTicket: "Nuevo Ticket",
      validation: {
        subjectRequired: "Por favor ingrese un asunto",
        descriptionRequired: "Por favor describa su problema",
      },
      createError: "Error al crear ticket",
      genericError: "Algo salió mal",
      detail: {
        title: "Detalles del Ticket",
        opened: "Abierto {date}",
        assignee: "Asignado a",
        unassigned: "Sin asignar",
        unknown: "Desconocido",
        user: "Usuario",
        supportAgent: "Agente de Soporte",
        customer: "Cliente",
        replyPlaceholder: "Escribe tu respuesta...",
        sendReply: "Enviar Respuesta",
        internalNote: "Nota Interna",
        replySuccess: "Respuesta agregada exitosamente",
        replyLabel: "Responder al ticket",
        attach: "Adjuntar archivos",
      },
      statusLabel: {
        open: "Abierto",
        closed: "Cerrado",
        pending: "Pendiente",
        resolved: "Resuelto",
        unknown: "Desconocido",
      },
      priorityLabel: {
        low: "Baja",
        normal: "Normal",
        high: "Alta",
        urgent: "Urgente",
      },
      categoryLabels: {
        general: "General",
        billing: "Facturación",
        technical: "Técnico",
        feature_request: "Solicitud de Función",
        bug: "Reporte de Error",
        select: "Seleccionar",
      },
    },
    serverActions: {
      invalidInput: "Entrada inválida",
      unauthorized: "Autenticación requerida",
      createError: "Error al crear ticket",
      fetchError: "Error al obtener tickets",
      notFound: "Ticket no encontrado",
      accessDenied: "Acceso denegado",
      fetchSingleError: "Error al obtener ticket",
      adminRequired: "Acceso de administrador requerido",
      noUpdates: "No se proporcionaron actualizaciones",
      updateError: "Error al actualizar ticket",
      adminInternalNotes:
        "Solo los administradores pueden publicar notas internas",
      replyError: "Error al agregar respuesta",
      conversationNotFound: "Conversación no encontrada",
      escalateError: "Error al escalar conversación",
      deleteConversationError: "Error al eliminar conversación",
      chatSubject: "Chat de Soporte",
      chatDescription: "Conversación de chat iniciada desde el widget",
      loadConversationError: "Error al cargar conversación",
    },
  },
} as const;

export default messages;
