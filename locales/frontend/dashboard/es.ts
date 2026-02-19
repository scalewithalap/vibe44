/**
 * =============================================================================
 * FRONTEND LOCALE — Dashboard (es)
 * =============================================================================
 *
 * This module contains translations for the authenticated user dashboard:
 * - Organization Management (Organization)
 * - Project Management (Projects)
 * - Sales Analytics (RecentSales)
 * - User Settings (Settings)
 * - API Key Management (ApiKeys)
 * - Affiliate Program (Affiliate)
 * - Dashboard Components (Components)
 *
 * @module locales/frontend/dashboard/es
 * =============================================================================
 */

const messages = {
  Organization: {
    switcher: {
      label: "Cambiar Organización",
      placeholder: "Buscar equipo...",
      empty: "No se encontró organización.",
      personal: "Cuenta Personal",
      teams: "Equipos",
      switched: "Organización cambiada",
      switchedPersonal: "Cambiado a cuenta personal",
      switchFailed: "Error al cambiar de organización",
      create: "Crear Organización",
    },
    members: {
      roles: {
        owner: "Propietario",
        admin: "Admin",
        member: "Miembro",
      },
      toasts: {
        roleUpdated: "Rol actualizado a {role}",
        roleUpdateFailed: "Error al actualizar rol",
        memberRemoved: "{name} ha sido eliminado",
        removeFailed: "Error al eliminar miembro",
      },
      you: "(tú)",
      actions: "Acciones",
      makeAdmin: "Hacer Admin",
      makeMember: "Hacer Miembro",
      removeFromTeam: "Eliminar del equipo",
      empty: "No hay miembros aún. Invita a alguien para comenzar.",
      title: "Miembros del Equipo",
      description: "Gestiona los miembros de tu equipo y sus roles.",
      invite: "Invitar Miembro",
    },
    invite: {
      title: "Invitar Miembro",
      description: "Invita a un nuevo miembro a tu organización.",
      emailLabel: "Correo electrónico",
      emailPlaceholder: "colega@ejemplo.com",
      roleLabel: "Rol",
      rolePlaceholder: "Seleccionar un rol",
      roleMember: "Miembro",
      roleAdmin: "Admin",
      adminDescription:
        "Los administradores pueden gestionar facturación y miembros.",
      cancel: "Cancelar",
      submit: "Enviar Invitación",
      validEmail: "Por favor, introduce un correo electrónico válido",
      configError: "Manejador de invitación no configurado",
      inviteFailed: "Error al enviar invitación",
      invited: "Invitación enviada exitosamente",
    },
    create: {
      title: "Crear Organización",
      description:
        "Añade una nueva organización para gestionar proyectos y miembros.",
      nameLabel: "Nombre de la Organización",
      namePlaceholder: "Acme Corp.",
      slugLabel: "Slug URL",
      slugPlaceholder: "acme-corp",
      uploadLogo: "Subir Logo",
      logoHelp: "Tamaño recomendado 256x256px.",
      submit: "Crear Organización",
      submitting: "Creando...",
      created: "Organización creada!",
      createFailed: "Error al crear la organización",
      genericError:
        "Ocurrió un error inesperado. Por favor, inténtalo de nuevo.",
      validation: {
        nameMin:
          "El nombre de la organización debe tener al menos 2 caracteres.",
        slugMin: "El slug debe tener al menos 2 caracteres.",
        slugRegex:
          "El slug solo puede contener letras minúsculas, números y guiones.",
      },
    },
    inviteCard: {
      title: "Invitación de Equipo",
      description: "Has sido invitado a unirte a <bold>{orgName}</bold>",
      joiningAs: "Uniéndose como",
      loginPrompt:
        "Por favor inicia sesión o regístrate para aceptar esta invitación.",
      login: "Iniciar Sesión",
      signup: "Registrarse",
      accept: "Aceptar",
      decline: "Rechazar",
      alert: "Lógica de aceptación por implementar",
    },
    emptyState: {
      title: "No hay organizaciones.",
      description: "Crea o únete a una organización para comenzar.",
      descriptionPro:
        "Las organizaciones son una función Pro. Actualiza para desbloquear la colaboración en equipo.",
      upgrade: "Actualizar a Pro",
    },
    dashboard: {
      title: "Organización",
      description: "Gestiona los miembros de tu equipo y sus permisos.",
      invite: "Invitar Miembro",
      membersTitle: "Miembros del Equipo",
      membersDescription:
        "{count, plural, =0 {Sin miembros} one {1 miembro} other {# miembros}} en tu organización",
      membersEmpty: "Aún no hay miembros",
      membersEmptyDesc: "Invita a miembros del equipo para empezar",
      searchPlaceholder: "Buscar miembros...",
      invitesTitle: "Invitaciones Pendientes",
      invitesDescription:
        "Invitaciones enviadas que aún no han sido aceptadas.",
      revoke: "Revocar",
      invitesEmpty: "No hay invitaciones pendientes.",
      invitedTime: "Invitado {time}",
      toasts: {
        ownerRoleError:
          "No se puede asignar el rol de propietario. Transfiere la propiedad en su lugar.",
        roleUpdateFailed: "Error al actualizar el rol",
        roleUpdated: "Rol actualizado exitosamente",
        removeFailed: "Error al eliminar miembro",
        memberRemoved: "Miembro eliminado",
        revokeFailed: "Error al revocar invitación",
        revoked: "Invitación revocada",
        inviteFailed: "Error al enviar invitación",
        invited: "Invitación enviada a {email}",
      },
      relativeTime: {
        today: "hoy",
        yesterday: "ayer",
        daysAgo: "hace {days} días",
      },
    },
    settings: {
      pageTitle: "Configuración de la Organización",
      noOrgSelected: "Ninguna Organización Seleccionada",
      noOrgDescription:
        "Por favor selecciona o crea una organización desde la barra lateral para gestionar la configuración.",
      loadError: "Error al cargar los detalles de la organización",
      tabs: {
        general: "General",
        members: "Miembros",
        billing: "Facturación",
        profile: "Perfil",
        security: "Seguridad",
        notifications: "Notificaciones",
        developer: "Desarrollador",
        activity: "Actividad",
      },
      general: {
        identityTitle: "Identidad de la Organización",
        identityDescription: "Gestiona el logo y nombre de tu organización.",
        nameLabel: "Nombre de la Organización",
        slugLabel: "Slug URL",
        slugHelp: "El slug no se puede cambiar después de la creación.",
        save: "Guardar Cambios",
        saving: "Guardando...",
        dangerZone: "Zona de Peligro",
        deleteWarning:
          "Eliminar esta organización es irreversible. Todos los proyectos y datos se perderán.",
        delete: "Eliminar Organización",
        deleteConfirmTitle: '¿Eliminar "{name}"?',
        deleteConfirmDescription:
          "Esta acción no se puede deshacer. Esto eliminará permanentemente tu organización, todos los miembros perderán acceso y todos los datos asociados serán eliminados de nuestros servidores.",
        deleteConfirm: "Sí, eliminar organización",
        deleting: "Eliminando...",
        cancel: "Cancelar",
        toasts: {
          updated: "Organización actualizada exitosamente",
          updateFailed: "Error al actualizar la organización",
          deleted: "Organización eliminada",
          deleteFailed: "Error al eliminar la organización",
          genericError: "Ocurrió un error inesperado",
        },
      },
      members: {
        title: "Miembros del Equipo",
        description:
          "Gestiona quién tiene acceso a esta organización. ({count} miembros)",
        empty: "No se encontraron miembros.",
        makeAdmin: "Hacer Admin",
        makeMember: "Hacer Miembro",
        remove: "Eliminar",
        you: "Tú",
        roles: {
          owner: "Propietario",
          admin: "Admin",
          member: "Miembro",
        },
        toasts: {
          removed: "Miembro eliminado",
          removeFailed: "Error al eliminar miembro",
          roleUpdated: "Rol actualizado",
          roleFailed: "Error al actualizar el rol",
          genericError: "Ocurrió un error inesperado",
        },
      },
      billing: {
        title: "Suscripción y Facturación",
        description: "Gestiona tu plan, métodos de pago y ver facturas.",
        portalTitle: "Portal de Facturación",
        portalDescription:
          "Actualiza el método de pago, ver facturas y gestiona tu suscripción.",
        openPortal: "Abrir Portal de Facturación",
        opening: "Abriendo...",
        footer:
          "El portal de facturación está impulsado por Stripe. Puedes actualizar tu método de pago de forma segura, descargar facturas y cancelar tu suscripción en cualquier momento.",
        toasts: {
          openFailed: "Error al abrir el portal de facturación",
        },
      },
    },
    inviteSubject: "Te han invitado a unirte a {orgName}",
    inviteTitle: "¡Te han invitado!",
    inviteBody:
      "<strong>{inviterName}</strong> te ha invitado a unirte a <strong>{orgName}</strong>.",
    defaultInviter: "Un miembro del equipo",
    inviteClick: "Haz clic en el botón de abajo para aceptar la invitación:",
    acceptInvite: "Aceptar invitación",
    inviteExpiry: "Esta invitación caduca en 7 días.",
    createAccountHint: "Si no tienes una cuenta, podrás crear una.",
    errors: {
      disabled: "Las organizaciones están deshabilitadas",
      upgradeRequired:
        "Actualiza al plan Pro para crear organizaciones con miembros del equipo",
      adminRequired: "Acceso de administrador requerido",
      ownerOnly: "Solo el propietario puede eliminar esta organización",
      notMember: "No eres miembro de esta organización",
      memberNotFound: "Miembro no encontrado",
      cannotChangeOwner: "No se puede cambiar el rol del propietario",
      cannotRemoveOwner:
        "No se puede eliminar al propietario de la organización",
      ownerCannotLeave:
        "El propietario no puede salir. Transfiere la propiedad o elimina la organización.",
      memberLimitReached:
        "Límite de miembros alcanzado ({limit}). Actualiza para añadir más.",
      alreadyMember: "El usuario ya es miembro",
      invitePending: "Invitación ya pendiente para este correo",
      inviteNotFound: "Invitación no encontrada",
      inviteStatus: "La invitación ha sido {status}",
      inviteExpired: "La invitación ha caducado",
      inviteEmailMismatch:
        "Esta invitación fue enviada a {email}. Por favor inicia sesión con ese correo.",
      memberCapacityReached:
        "La organización ha alcanzado su capacidad de miembros",
      signInRequired: "Por favor inicia sesión o crea una cuenta primero",
    },
  },
  Dashboard: {
    Analytics: {
      title: "Analítica",
      description: "Métricas detalladas de rendimiento e información",
    },
    Overview: {
      title: "Panel de Control",
      description:
        "Resumen de las métricas de rendimiento e información de tu negocio.",
    },
    serverActions: {
      metrics: {
        revenue: "Ingresos",
        activity: "Actividad",
        transactions: "Transacciones",
        avgOrder: "Orden Promedio",
      },
      sales: {
        subscription: "Suscripción",
        unknown: "Desconocido",
        status: {
          success: "Exitoso",
          processing: "Procesando",
          failed: "Fallido",
        },
      },
      days: {
        sun: "Dom",
        mon: "Lun",
        tue: "Mar",
        wed: "Mié",
        thu: "Jue",
        fri: "Vie",
        sat: "Sáb",
      },
    },
    Projects: {
      title: "Proyectos",
      description: "Gestiona y organiza tus proyectos.",
      newProject: "Nuevo Proyecto",
      createTitle: "Crear Proyecto",
      createDesc: "Añade un nuevo proyecto a tu espacio de trabajo.",
      editTitle: "Editar Proyecto",
      editDesc: "Actualizar detalles del proyecto.",
      placeholders: {
        name: "Nombre del Proyecto",
        desc: "Descripción del Proyecto",
        search: "Buscar proyectos...",
      },
      buttons: {
        create: "Crear Proyecto",
        save: "Guardar Cambios",
        edit: "Editar",
        delete: "Eliminar",
        cancel: "Cancelar",
      },
      toasts: {
        created: "Proyecto creado exitosamente",
        deleted: "Proyecto eliminado",
        updated: "Proyecto actualizado",
        titleRequired: "El título es obligatorio",
        createFailed: "Error al crear el proyecto",
        deleteFailed: "Error al eliminar el proyecto",
        updateFailed: "Error al actualizar el proyecto",
        genericError: "Algo salió mal",
      },
      empty: "No se encontraron proyectos",
      emptySearch: "No hay proyectos que coincidan con tu búsqueda",
      openMenu: "Abrir menú",
      created: "Creado {date}",
      updated: "Actualizado {date}",
      time: {
        justNow: "Recién",
        minutesAgo: "hace {count}m",
        hoursAgo: "hace {count}h",
        daysAgo: "hace {count}d",
        unknown: "Desconocido",
      },
    },
    RecentSales: {
      title: "Productos Más Vendidos",
      description: "Hiciste {count} ventas este mes.",
      viewAll: "Ver Todo",
      noSalesTitle: "Sin ventas recientes",
      noSalesDescription:
        "Aún no has realizado ninguna venta. Las transacciones aparecerán aquí una vez que ocurran.",
      headers: {
        product: "Producto",
        category: "Categoría",
        stock: "Inventario",
        trend: "Tendencia",
        price: "Precio",
        date: "Fecha",
      },
      stockStatus: {
        inStock: "En Stock",
        lowStock: "Poco Stock",
        outOfStock: "Agotado",
        unknown: "Desconocido",
      },
      categoryFallback: "General",
      altAvatar: "Avatar",
    },
    Settings: {
      title: "Configuración",
      description:
        "Gestiona tus datos personales, plan de suscripción y preferencias de seguridad.",
      deleteAccount: {
        title: "Eliminar Cuenta",
        description:
          "Esta acción no se puede deshacer. Esto eliminará permanentemente tu cuenta y borrará tus datos de nuestros servidores.",
        button: "Eliminar Cuenta",
        confirmPlaceholder: 'Escribe "{email}" para confirmar',
        dangerZoneTitle: "Zona de Peligro",
        dangerZoneDesc: "Acciones Permanentes",
      },
      profile: {
        title: "Perfil",
        desc: "Información Públicamente Disponible",
        fullName: "Nombre Completo",
        bio: "Biografía",
        bioDesc: "Cuéntanos un poco sobre ti.",
        save: "Guardar Cambios",
        saving: "Guardando...",
        placeholders: {
          username: "vibecoder",
          bio: "Programo cosas.",
        },
        avatar: {
          uploadNew: "Subir nuevo",
          uploading: "Subiendo...",
          remove: "Eliminar",
          helper: "JPG, PNG, WebP o GIF. Máx 5MB.",
          toasts: {
            invalidType: "Tipo de archivo inválido. Usa JPEG, PNG, WebP o GIF.",
            tooLarge: "Archivo muy grande. Máximo 5MB para avatares.",
            updated: "Avatar actualizado exitosamente",
            uploadFailed: "Error al subir avatar",
            removed: "Avatar eliminado",
            removeFailed: "Error al eliminar avatar",
          },
        },
      },
      otherInfo: {
        title: "Otra Información",
        desc: "Información Inmutable",
        email: "Correo",
        emailDesc: "El correo electrónico no se puede cambiar manualmente.",
        emailProvider: "Correo",
        signedInVia: "Iniciado sesión vía",
        preferences: "Tus Preferencias",
        experience: "Experiencia",
        usage: "Uso",
        goals: "Objetivos",
      },
      toasts: {
        profileUpdated: "Perfil actualizado correctamente",
        updateFailed: "Error al actualizar el perfil",
        genericError: "Algo salió mal",
        emailMismatch: "La confirmación del correo no coincide",
        accountDeleted: "Cuenta eliminada. Redirigiendo...",
        deleteFailed: "Error al eliminar la cuenta",
      },
      Notifications: {
        title: "Preferencias de correo",
        subtitle: "Notificaciones y alertas",
        security: {
          title: "Correos de seguridad",
          description: "Alertas importantes sobre la seguridad de su cuenta.",
        },
        marketing: {
          title: "Correos de marketing",
          description:
            "Reciba correos sobre nuevos productos, funciones y ofertas.",
        },
        updates: {
          title: "Actualizaciones de productos",
          description: "Manténgase al día con las últimas funciones y mejoras.",
        },
        digest: {
          title: "Resumen semanal",
          description: "Obtenga un resumen semanal de su actividad.",
        },
        toasts: {
          updateFailed: "Error al actualizar las preferencias",
        },
      },
    },
    ApiKeys: {
      cardTitle: "Claves API",
      cardDesc: "Acceso de Desarrollador",
      title: "Clave API Creada",
      yourKey: "Tu Clave API",
      createTitle: "Crear Clave API",
      createDesc: "Dale un nombre descriptivo a tu clave.",
      placeholder: "ej. Backend Producción",
      copyKeyDesc: "Copia tu clave ahora. ¡No podrás verla de nuevo!",
      empty: {
        title: "Aun no hay claves API",
        desc: "Crea una para comenzar",
      },
      buttons: {
        createNew: "Crear Nueva Clave",
        done: "Listo",
        cancel: "Cancelar",
        create: "Crear Clave",
      },
      toasts: {
        copied: "Copiado al portapapeles",
        revoked: "Clave API revocado",
        created: "¡Clave API creada!",
        deleteFailed: "Error al eliminar clave",
        createFailed: "Error al crear clave",
        nameRequired: "Por favor ingresa un nombre para la clave",
        genericError: "Algo salió mal",
      },
      keyNameLabel: "Nombre de la Clave",
    },
    Affiliate: {
      dashboard: {
        title: "Panel de Afiliados",
        description: "Rastrea tus referidos y ganancias",
      },
      referralLink: "Tu Enlace de Referido",
      referralDesc: "Comparte este enlace para ganar comisiones.",
      copyToast: "¡Enlace copiado al portapapeles!",
      payoutHistory: "Historial de Pagos",
      stats: {
        totalClicks: "Total Clics",
        conversions: "Conversiones",
        conversionRate: "{rate}% tasa de conversión",
        totalEarnings: "Ganancias Totales",
        pendingEarnings: "Ganancias Pendientes",
        readyForPayout: "Listo para pago",
        minPayout: "Min ${amount} para pago",
      },
      payoutDesc: "Historial de pagos de comisiones",
      payoutEmpty:
        "Aún no hay pagos. ¡Empieza a referir para ganar comisiones!",
      table: {
        date: "Fecha",
        amount: "Cantidad",
        status: "Estado",
      },
      application: {
        underReview: "Solicitud en Revisión",
        programTitle: "Programa de Afiliados",
        reviewDesc: "Estamos revisando tu solicitud. Te responderemos pronto.",
        rejectedDesc: "Tu solicitud no fue aprobada.",
        programDesc:
          "Las organizaciones son mejores con amigos. Refiere y gana 20% de comisión.",
        benefits: {
          commission: "20% Comisión Recurrente",
          payouts: "Pagos Mensuales Confiables",
          analytics: "Analíticas en Tiempo Real",
        },
        buttons: {
          reapply: "Volver a aplicar",
          join: "Unirse al Programa",
        },
        toasts: {
          submitted: "¡Solicitud enviada con éxito!",
        },
      },
      errors: {
        pending: "Solicitud ya pendiente",
        alreadyApproved: "Ya es un afiliado aprobado",
        notApproved: "No es un afiliado aprobado",
        minPayout: "El pago mínimo es de $50",
      },
    },
    Components: {
      datePicker: {
        pickDate: "Selecciona una fecha",
      },
      chart: {
        loading: "Cargando gráfico...",
      },
    },
  },
  Checkout: {
    guest: {
      title: "Completa tu compra",
      description:
        "Introduce tus datos para crear una cuenta y proceder al pago.",
      labels: {
        name: "Nombre Completo",
        email: "Correo Electrónico",
      },
      placeholders: {
        name: "Juan Pérez",
        email: "juan@ejemplo.com",
      },
      disclaimer:
        "Crearemos una cuenta segura para ti. Recibirás un correo para establecer tu contraseña después del pago.",
      submit: "Proceder al Pago",
      processing: "Procesando...",
      loginLink: "¿Ya tienes cuenta? Iniciar Sesión",
      errors: {
        exists: "La cuenta ya existe. Por favor inicia sesión.",
      },
    },
    success: {
      title: "¡Bienvenido a {planName}!",
      description:
        "Tu pago fue exitoso y tu cuenta ha sido actualizada. Ahora tienes acceso completo a todas las funciones de {planName}.",
      guest: {
        title: "Revisa tu correo",
        description:
          "Hemos enviado un enlace para restablecer tu contraseña a tu correo. Por favor establece tu contraseña para acceder a tu panel de cuenta de forma segura.",
      },
      actions: {
        dashboard: "Ir al Panel",
        receipt: "Ver Recibo",
      },
    },
  },
  Billing: {
    title: "Facturación",
    description: "Gestiona tu suscripción, métodos de pago y facturas.",
    actions: {
      cancel: "Cancelar Suscripción",
      upgrade: "Mejorar Plan",
      managePayment: "Gestionar Métodos de Pago",
      openingPortal: "Abriendo Portal...",
      download: "Descargar",
      filter: "Filtrar",
    },
    cancelModal: {
      title: "¿Estás seguro?",
      description:
        "Tu suscripción permanecerá activa hasta el final de tu período de facturación actual. Después de eso, serás degradado al plan Gratuito.",
      confirm: "Sí, Cancelar",
      cancel: "Mantener Suscripción",
    },
    status: {
      canceling: "Cancelando",
      active: "Activo",
      pastDue: "Vencido",
      unpaid: "Impago",
      expiringBanner:
        "Tu suscripción termina el {date}. Serás degradado al plan Gratuito después de esta fecha.",
    },
    overview: {
      title: "Resumen de Suscripción",
      currentPlan: "Plan Actual",
      planDesc: "Estás en el Plan <bold>{plan}</bold>.",
      nextBilling: "Próxima facturación: <mono>{date}</mono>.",
    },
    usage: {
      title: "Límites de Uso",
      apiCalls: "Llamadas API/día",
      storage: "Almacenamiento",
    },
    history: {
      title: "Historial de Facturación",
      table: {
        date: "Fecha",
        desc: "Descripción",
        amount: "Cantidad",
        status: "Estado",
        invoice: "Factura",
      },
      empty: "Aún no hay facturas",
    },
    paymentMethod: {
      title: "Método de Pago",
      debit: "DÉBITO",
    },
    empty: {
      title: "Sin datos de facturación",
      description: "Por favor contacta soporte si crees que esto es un error.",
    },
    toasts: {
      cancelSuccess: "Suscripción cancelada exitosamente",
      cancelFailed: "Error al cancelar suscripción",
      openPortalFailed: "Error al abrir portal de facturación",
      loadFailed: "Error al cargar datos de facturación",
      downloading: "Descargando factura {id}...",
      filterComingSoon: "Filtro próximamente",
      genericError: "Algo salió mal",
    },
  },
  Security: {
    Mfa: {
      title: "Autenticación de Dos Factores",
      descriptionEnabled:
        "Tu cuenta está protegida con autenticación de dos factores basada en TOTP.",
      descriptionDisabled:
        "Añade una capa extra de seguridad con una app autenticadora.",
      active: "Activo",
      buttons: {
        enable: "Habilitar MFA",
        disable: "Deshabilitar",
        disabling: "Deshabilitando...",
        verify: "Verificar y Habilitar",
        verifying: "Verificando...",
        cancel: "Cancelar",
      },
      enrollment: {
        title: "Habilitar Autenticación de Dos Factores",
        description:
          "Escanea el código QR abajo con tu app autenticadora, luego ingresa el código de 6 dígitos para verificar.",
        manualEntry: "¿No puedes escanear? Ingresa este secreto manualmente:",
        enterCode: "Ingresa el código de 6 dígitos de tu app:",
      },
      disableDialog: {
        title: "¿Deshabilitar Autenticación de Dos Factores?",
        description:
          "Esto eliminará la capa de seguridad extra de tu cuenta. Puedes volver a habilitarla en cualquier momento.",
      },
      toasts: {
        enrollStartFailed: "Error al iniciar registro MFA",
        enabled: "¡MFA habilitado exitosamente!",
        invalidCode: "Código de verificación inválido",
        disableFailed: "Error al deshabilitar MFA",
        disabled: "MFA ha sido deshabilitado",
      },
    },
    Passkeys: {
      title: "Passkeys",
      description:
        "Inicia sesión con biometría, llaves de seguridad o el autenticador integrado de tu dispositivo.",
      buttons: {
        add: "Añadir Passkey",
        registering: "Registrando...",
        remove: "Eliminar Passkey",
        removing: "Eliminando...",
        cancel: "Cancelar",
      },
      empty: {
        title: "No hay passkeys registrados.",
        description: "Añade un passkey para iniciar sesión sin contraseña.",
      },
      list: {
        unnamed: "Passkey sin nombre",
        added: "Añadido {date}",
        lastUsed: "Último uso {date}",
        neverUsed: "Nunca usado",
        renameTitle: "Renombrar",
        deleteTitle: "Eliminar",
      },
      deleteDialog: {
        title: "¿Eliminar Passkey?",
        description:
          '¿Eliminar "{name}"? Ya no podrás usarlo para iniciar sesión.',
      },
      toasts: {
        registered: "¡Passkey registrado exitosamente!",
        registerFailed: "Error al registrar passkey",
        removed: "Passkey eliminado",
        removeFailed: "Error al eliminar passkey",
        renamed: "Passkey renombrado",
        renameFailed: "Error al renombrar",
      },
    },
    ActivityLogs: {
      title: "Registros de Actividad",
      subtitle: "Seguridad y Eventos",
      empty: {
        title: "Sin actividad reciente",
        description: "Tus acciones recientes aparecerán aquí",
      },
      status: {
        warning: "Advertencia",
        success: "Éxito",
      },
      time: {
        justNow: "Recién",
        minsAgo: "hace {count} mins",
        hoursAgo: "hace {count} horas",
        daysAgo: "hace {count} días",
      },
    },
  },
} as const;

export default messages;
