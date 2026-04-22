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
    newConversationDefaultTitle: "Nueva conversación",
    hero: {
      title: "¿Cómo podemos ayudar?",
      subtitle:
        "Documentación detallada, soporte de la comunidad y asistencia de IA/Humana.",
      searchPlaceholder: "Buscar ayuda...",
    },
    search: {
      placeholder: "Buscar artículos de ayuda...",
      noResults: 'No se encontraron artículos para "{query}"',
      popularTopics: "Temas Populares",
      topics: {
        gettingStarted: "Primeros Pasos",
        api: "API",
      },
    },
    commonQueries: {
      title: "Preguntas Frecuentes",
      billing: "Facturación y Suscripciones",
      account: "Configuración de Cuenta",
      api: "Uso de API",
    },
    contact: {
      title: "¿Aún necesitas ayuda?",
      subtitle: "Nuestro equipo de soporte está a un mensaje de distancia.",
      email: "Soporte por Email",
      chat: "Iniciar Chat",
    },
    chat: {
      title: "Agente de Soporte IA",
      subtitle: "Pregúntame cualquier cosa sobre {app_name}",
      poweredBy: "Desarrollado por",
      welcomeUser: "¡Hola {name}! ¿Cómo puedo ayudarte?",
      welcomeUserGeneric: "¡Hola! ¿Cómo puedo ayudarte?",
      welcomeGuest:
        "¡Hola! Soy el bot de soporte de {app_name}. ¿Cómo puedo asistirte?",
      suggested: {
        pricing: "¿Cómo funcionan los precios?",
        features: "¿Qué características se incluyen?",
      },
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
      feedback: {
        title: "¿Fue útil?",
      },
      error: {
        loadFailed: "Error al cargar conversación",
        limit:
          "Has alcanzado el límite de mensajes. Por favor actualiza para soporte ilimitado.",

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
      input: {},
      status: {},
      date: {
        justNow: "Justo ahora",
        minutesAgo: "Hace {minutes}m",
        hoursAgo: "Hace {hours}h",
        yesterday: "Ayer",
        daysAgo: "Hace {days}d",
      },
      guest: {
        preview: "Conversación de invitado",
      },
      statusLabel: {
        active: "Activo",
        resolved: "Resuelto",
        pending: "Pendiente",
        escalated: "Escalado",
      },
      defaultTitle: "Conversación con IA",
      toggleChat: "Alternar chat",
      startChat: "Iniciar Chat",
      startChatDesc: "Inicie una nueva conversación con IA.",
      searchHelp: "Buscar Ayuda",
      searchHelpDesc: "Encuentra respuestas en nuestra documentación.",
      recentConversations: "Conversaciones Recientes",
      today: "Hoy",
      startConversation: "Iniciar una Conversación",
      startConversationDesc:
        "¡Pregúntame cualquier cosa! Puedo ayudar con facturación, problemas técnicos o solicitudes de funciones.",
      supportTeam: "Equipo de Soporte",
      aiAssistant: "Asistente IA",
      stopSpeaking: "Dejar de hablar",
      readAloud: "Leer en voz alta",
      listening: "Escuchando...",
      transcribing: "Transcribiendo...",
      stopRecording: "Detener Grabación",
      startRecording: "Iniciar Grabación",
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
      priority: "Prioridad",
      category: "Categoría",
      lastUpdated: "Última Actualización",
      empty: "No se encontraron tickets de soporte.",
      createTitle: "Crear Ticket de Soporte",
      createDesc: "Describe tu problema y te responderemos.",
      subjectPlaceholder: "Resumen breve del problema",
      messagePlaceholder: "Por favor proporciona detalles sobre tu problema...",
      submit: "Enviar Ticket",
      success: "Ticket creado exitosamente",
      validation: {
        subjectRequired: "Por favor ingrese un asunto",
        replyRequired: "Por favor ingrese una respuesta",
        replyTooLong: "La respuesta es demasiado larga (máx. 5000 caracteres)",
      },
      createError: "Error al crear ticket",
      cancel: "Cancelar",
      subject: "Asunto",
      genericError: "Algo salió mal. Por favor, inténtelo de nuevo.",
      notAvailable: "Tickets no disponibles",
      detail: {
        title: "Detalles del Ticket",
        opened: "Abierto {date}",
        assignee: "Asignado a",
        supportAgent: "Agente de Soporte",
        customer: "Cliente",
        replyPlaceholder: "Escribe tu respuesta...",
        sendReply: "Enviar Respuesta",
        replySent: "Respuesta enviada exitosamente",
        replyError: "Error al enviar respuesta",
        replyLabel: "Responder al ticket",
        attach: "Adjuntar archivos",
        uploading: "Subiendo...",
        attachments: "Adjuntos",
        selectFiles: "Seleccionar archivos",
        dragAndDrop: "Arrastre y suelte archivos aquí",
        maxFiles: "Máximo {max} archivos",
        fileSize: "Máximo {size}MB por archivo",
        fileTooLarge: "El archivo es demasiado grande (máx. 10MB)",
        uploadSuccess: "Archivo subido exitosamente",
        uploadError: "Error al subir el archivo",
        // Actions
        actions: "Acciones",
        closeTicket: "Cerrar Ticket",
        archiveTicket: "Archivar Ticket",
        unarchiveTicket: "Desarchivar Ticket",
        deleteTicket: "Eliminar Ticket",
        markResolved: "Marcar como Resuelto",
        updateStatus: "Actualizar Estado",
        updatePriority: "Actualizar Prioridad",
        // Confirmation dialogs
        confirmCloseTitle: "Cerrar Ticket",
        confirmClose:
          "¿Estás seguro de que deseas cerrar este ticket? El usuario ya no podrá responder.",
        confirmArchiveTitle: "Archivar Ticket",
        confirmArchive:
          "Este ticket será archivado y ocultado de la lista de tickets. Esta acción puede ser revertida por un administrador de base de datos.",
        confirmUnarchiveTitle: "Desarchivar Ticket",
        confirmUnarchive:
          "Este ticket será movido de nuevo a la lista de tickets activos.",
        confirmDeleteTitle: "Eliminar Ticket",
        confirmDelete:
          "Esta acción es permanente y no se puede deshacer. Se eliminarán todos los mensajes y archivos adjuntos.",
        // Success messages
        ticketClosed: "Ticket cerrado exitosamente",
        ticketArchived: "Ticket archivado exitosamente",
        ticketUnarchived: "Ticket desarchivado exitosamente",
        ticketDeleted: "Ticket eliminado permanentemente",
        statusUpdated: "Estado actualizado exitosamente",
        priorityUpdated: "Prioridad actualizada exitosamente",
        // Error messages
        closeError: "Error al cerrar ticket",
        archiveError: "Error al archivar ticket",
        unarchiveError: "Error al desarchivar ticket",
        deleteError: "Error al eliminar ticket",
        updateError: "Error al actualizar ticket",
        // Closed state
        ticketClosedMessage:
          "Este ticket está cerrado. No se pueden agregar más respuestas.",
      },
      statusLabel: {
        open: "Abierto",
        in_progress: "En Progreso",
        waiting: "En Espera",
        resolved: "Resuelto",
        closed: "Cerrado",
        pending: "Pendiente",
        unknown: "Desconocido",
      },
      priorityLabel: {
        low: "Baja",
        normal: "Normal",
        high: "Alta",
        urgent: "Urgente",
        select: "Seleccionar Prioridad",
      },
      categoryLabels: {
        feature_request: "Solicitud de Función",
        bug: "Reporte de Error",
        billing: "Facturación",
        technical: "Técnico",
        general: "General",
      },
      filterStatus: "Estado",
      filterPriority: "Prioridad",
      filterCategory: "Categoría",
      filterAll: "Todos",
      filterClear: "Limpiar",
      showArchived: "Ver Archivados",
      hideArchived: "Ocultar Archivados",
      searchPlaceholder: "Buscar por asunto, ID o nombre...",
      exportCSV: "Exportar a CSV",
      exportSuccess: "Exportación a CSV iniciada",
    },
    serverActions: {
      unauthorized: "Autenticación requerida",
      notFound: "Recurso no encontrado",
      createError: "Error al crear ticket",
      fetchError: "Error al obtener tickets",
      accessDenied: "Acceso denegado",
      conversationNotFound: "Conversación no encontrada",
      fetchSingleError: "Error al obtener ticket",
      invalidInput: "Entrada proporcionada inválida",
      loadConversationError: "Error al cargar conversación",
      noUpdates: "No se proporcionaron actualizaciones",
      updateError: "Error al actualizar ticket",
      adminInternalNotes:
        "Solo los administradores pueden publicar notas internas",
      replyError: "Error al agregar respuesta",

      escalateError: "Error al escalar conversación",
      deleteError: "Error al archivar ticket",
      deleteConversationError: "Error al eliminar conversación",
      chatSubject: "Chat de Soporte",
      escalatedFromAi: "Ticket escalado desde conversación de IA",
      chatDescription: "Conversación de chat iniciada desde el widget",

      processMessageError: "Error al procesar mensaje",
      noAudioFile: "No se proporcionó archivo de audio",
      invalidAudioFormat:
        "Formato de audio inválido. Soportados: webm, mp3, wav, ogg, m4a",
      audioTooLarge: "Archivo de audio demasiado grande. Máximo 10MB.",
      transcriptionError:
        "No se pudo transcribir el audio. Inténtalo de nuevo.",
      transcriptionFailed: "Error en la transcripción de audio",
      voiceGenerationError: "Error al generar voz",
      voiceStreamError: "Error al generar flujo de voz",
      sttNotAvailable:
        "La conversión de voz a texto no está disponible con el proveedor de voz actual",
      createConversationError: "Error al crear conversación",
    },
    chatResponses: {
      escalationSuccess:
        "Te he conectado con nuestro equipo de soporte humano. Un agente de soporte responderá en breve. ¡Gracias por tu paciencia!",
      escalationOffline:
        "Nuestro equipo de soporte está actualmente fuera de línea. Nuestro horario oficial es de 9:00 AM - 6:00 PM IST (lunes a viernes).\n\nSin embargo, puedo crear un ticket de soporte ahora mismo. Describe tu problema o pregunta en detalle y nuestro equipo responderá tan pronto como estén en línea. Alternativamente, envíanos un email a {email}.",
      escalationDeclined:
        "¡No hay problema! Estoy encantado de seguir ayudándote. ¿En qué más puedo asistirte?",
      confirmationQuestion:
        "¿Te gustaría que te conecte con un agente de soporte humano? Pueden ayudar con problemas más complejos. Solo responde 'sí' o 'no'.",
      offlineTicketMessage:
        "Nuestro equipo de soporte está actualmente fuera de línea. Nuestro horario oficial es de 9:00 AM - 6:00 PM IST (lunes a viernes). Sin embargo, puedo crear un ticket de soporte ahora mismo. Describe tu problema o pregunta en detalle y nuestro equipo responderá tan pronto como estén en línea. Alternativamente, envíanos un email a {email}",
      ticketConfirmation:
        "¡Tu ticket de soporte ha sido creado exitosamente! 🎫\n\nNuestro equipo de soporte revisará tu solicitud y te enviará un email a {email} lo antes posible durante el horario laboral (9:00 AM - 6:00 PM IST, lunes a viernes).\n\n¿Hay algo más en lo que pueda ayudarte mientras tanto?",
    },
  },
} as const;

export default messages;
