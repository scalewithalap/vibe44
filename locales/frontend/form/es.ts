/**
 * =============================================================================
 * FRONTEND LOCALE — Form Validations (es)
 * =============================================================================
 *
 * This module contains validation error messages used by Zod schemas
 * and client-side form libraries.
 *
 * @module locales/frontend/form/es
 * =============================================================================
 */

const messages = {
  Validations: {
    // Genérico / compartido
    invalidInput: "Entrada inválida",
    forbidden: "Prohibido: No tienes permiso para realizar esta acción",
    emailInvalid: "¡Dirección de correo inválida!",

    // Esquemas de usuario (getUserSchemas)
    nameMin: "El nombre debe tener al menos 2 caracteres",
    nameTooLong: "El nombre es demasiado largo",
    nameRequired: "El nombre es obligatorio",

    // Perfil de usuario (getUserProfileSchema)
    profileNameMin: "El nombre debe tener al menos 3 caracteres",

    // Esquemas de proyecto (getProjectSchemas)
    titleRequired: "El título es obligatorio",
    titleTooLong: "El título es demasiado largo",

    // Esquemas de tickets (getTicketSchemas)
    subjectTooShort: "El asunto es demasiado corto",
    provideMoreDetail: "Por favor proporciona más detalle",

    // Esquemas de contacto (getContactSchemas)
    phoneTooLong: "El número de teléfono es demasiado largo",
    subjectMin: "El asunto debe tener al menos 2 caracteres",
    subjectTooLong: "El asunto es demasiado largo",
    messageMin: "El mensaje debe tener al menos 10 caracteres",
    messageTooLong: "El mensaje es demasiado largo",

    // Claves heredadas (formulario de contacto del lado del cliente)
    firstNameMin: "¡El nombre es obligatorio!",
    firstNameMax: "¡El nombre es demasiado largo!",
    lastNameMin: "¡El apellido es obligatorio!",
    lastNameMax: "¡El apellido es demasiado largo!",
    subjectMax: "¡El asunto es demasiado largo!",
    messageMax: "¡El mensaje es demasiado largo!",

    // Settings / Profile
    usernameMin: "El nombre de usuario debe tener al menos 2 caracteres",
    usernameMax: "El nombre de usuario no debe tener más de 30 caracteres",
    bioMin: "La biografía debe tener al menos 4 caracteres",
    bioMax: "La biografía no debe tener más de 160 caracteres",
    urlInvalid: "Por favor, introduce una URL válida",
    passwordMin: "La contraseña debe tener al menos 8 caracteres",
  },
} as const;

export default messages;
