/**
 * =============================================================================
 * FRONTEND LOCALE — Form Validations (fr)
 * =============================================================================
 *
 * This module contains validation error messages used by Zod schemas
 * and client-side form libraries.
 *
 * @module locales/frontend/form/fr
 * =============================================================================
 */

const messages = {
  Validations: {
    // Generic / shared
    invalidInput: "Entrée invalide",
    forbidden:
      "Interdit : Vous n'avez pas la permission d'effectuer cette action",
    emailInvalid: "Adresse email invalide !",

    // User schemas (getUserSchemas)
    nameMin: "Le nom doit comporter au moins 2 caractères",
    nameTooLong: "Le nom est trop long",
    nameRequired: "Le nom est requis",

    // User profile (getUserProfileSchema)
    profileNameMin: "Le nom doit comporter au moins 3 caractères",

    // Project schemas (getProjectSchemas)
    titleRequired: "Le titre est requis",
    titleTooLong: "Le titre est trop long",

    // Ticket schemas (getTicketSchemas)
    subjectTooShort: "Le sujet est trop court",
    provideMoreDetail: "Veuillez fournir plus de détails",

    // Contact schemas (getContactSchemas)
    phoneTooLong: "Le numéro de téléphone est trop long",
    subjectMin: "Le sujet doit comporter au moins 2 caractères",
    subjectTooLong: "Le sujet est trop long",
    messageMin: "Le message doit comporter au moins 10 caractères",
    messageTooLong: "Le message est trop long",

    // Legacy keys (used by client-side contact form)
    firstNameMin: "Le prénom est requis !",
    firstNameMax: "Le prénom est trop long !",
    lastNameMin: "Le nom est requis !",
    lastNameMax: "Le nom est trop long !",
    subjectMax: "Le sujet est trop long !",
    messageMax: "Le message est trop long !",

    // Settings / Profile
    usernameMin: "Le nom d'utilisateur doit comporter au moins 2 caractères",
    usernameMax: "Le nom d'utilisateur ne doit pas dépasser 30 caractères",
    bioMin: "La bio doit comporter au moins 4 caractères",
    bioMax: "La bio ne doit pas dépasser 160 caractères",
    urlInvalid: "Veuillez entrer une URL valide",
    passwordMin: "Le mot de passe doit comporter au moins 8 caractères",
  },
} as const;

export default messages;
