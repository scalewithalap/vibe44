/**
 * =============================================================================
 * FRONTEND LOCALE — Support (es)
 * =============================================================================
 *
 * This module contains translations for the support center:
 * - Help Center Hero (hero)
 * - Ticket Categories (categories)
 * - Support Ticket Management (ticket)
 * - Live Chat (chat)
 *
 * @module locales/frontend/support/es
 * =============================================================================
 */

const messages = {
  Support: {
    hero: {
      badge: "Centro de Soporte",
      title: "¿Cómo podemos ayudarte?",
      description: "Busca en nuestra base de conocimientos o crea un ticket.",
      placeholder: "Buscar artículos...",
      popular: "Popular:",
      search: "Buscar",
    },
    categories: {
      title: "Explorar por Categoría",
      general: "General",
      technical: "Técnico",
      billing: "Facturación",
      account: "Cuenta",
    },
    ticket: {
      create: {
        title: "Crear Ticket de Soporte",
        description:
          "Describe tu problema y te responderemos lo antes posible.",
        subjectLabel: "Asunto",
        subjectPlaceholder: "Resumen breve del problema",
        categoryLabel: "Categoría",
        categoryPlaceholder: "Seleccionar categoría",
        priorityLabel: "Prioridad",
        priorityPlaceholder: "Seleccionar prioridad",
        messageLabel: "Mensaje",
        messagePlaceholder: "Describe tu problema en detalle...",
        attachmentsLabel: "Adjuntos (Opcional)",
        submit: "Enviar Ticket",
        submitting: "Enviando...",
        cancel: "Cancelar",
        success: "Ticket creado exitosamente",
        error: "Error al crear ticket",
      },
      list: {
        title: "Mis Tickets",
        description: "Rastrea el estado de tus solicitudes de soporte.",
        empty: "No se encontraron tickets.",
        create: "Nuevo Ticket",
        id: "ID del Ticket",
        subject: "Asunto",
        status: "Estado",
        created: "Creado",
        lastUpdate: "Última Actualización",
        priority: "Prioridad",
      },
      status: {
        open: "Abierto",
        in_progress: "En Progreso",
        resolved: "Resuelto",
        closed: "Cerrado",
      },
      priority: {
        low: "Baja",
        medium: "Media",
        high: "Alta",
        urgent: "Urgente",
      },
      detail: {
        back: "Volver a Tickets",
        reply: "Responder",
        close: "Cerrar Ticket",
        reopen: "Reabrir Ticket",
        messages: "Mensajes",
        replyPlaceholder: "Escribe tu respuesta...",
        sendReply: "Enviar Respuesta",
        sending: "Enviando...",
        notes: "Notas del Agente (Privado)",
        addNote: "Añadir Nota",
        notePlaceholder: "Nota interna...",
      },
    },
    chat: {
      title: "Chat de Soporte",
      subtitle: "Pregúntanos cualquier cosa, somos nosotros.",
      placeholder: "Escribe un mensaje...",
      send: "Enviar",
      connecting: "Conectando...",
      agent: "Agente de Soporte",
      you: "Tú",
      start: "Iniciar Chat",
      end: "Finalizar Chat",
      offline: "El soporte está actualmente offline.",
      greeting: "¡Hola! ¿En qué puedo ayudarte hoy?",
      minimize: "Minimizar",
      expand: "Expandir",
    },
    ai: {
      thinking: "IA pensando...",
      suggested: "Sugerido por IA:",
      feedback: "¿Fue útil esto?",
      thanks: "¡Gracias por tu feedback!",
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
      replyError: "Error al añadir respuesta",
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
