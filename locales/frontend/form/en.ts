/**
 * =============================================================================
 * FRONTEND LOCALE — Form Validations (en)
 * =============================================================================
 *
 * This module contains validation error messages used by Zod schemas
 * and client-side form libraries.
 *
 * @module locales/frontend/form/en
 * =============================================================================
 */

const messages = {
  Validations: {
    // Generic / shared
    invalidInput: "Invalid input",
    forbidden: "Forbidden: You do not have permission to perform this action",
    emailInvalid: "Invalid email address!",

    // User schemas (getUserSchemas)
    nameMin: "Name must be at least 2 characters",
    nameTooLong: "Name is too long",
    nameRequired: "Name is required",

    // User profile (getUserProfileSchema)
    profileNameMin: "Name must be at least 3 characters",

    // Project schemas (getProjectSchemas)
    titleRequired: "Title is required",
    titleTooLong: "Title is too long",

    // Ticket schemas (getTicketSchemas)
    subjectTooShort: "Subject is too short",
    provideMoreDetail: "Please provide more detail",

    // Contact schemas (getContactSchemas)
    phoneTooLong: "Phone number is too long",
    subjectMin: "Subject must be at least 2 characters",
    subjectTooLong: "Subject is too long",
    messageMin: "Message must be at least 10 characters",
    messageTooLong: "Message is too long",

    // Legacy keys (used by client-side contact form)
    firstNameMin: "First Name is required!",
    firstNameMax: "First Name is too long!",
    lastNameMin: "Last Name is required!",
    lastNameMax: "Last Name is too long!",
    subjectMax: "Subject is too long!",
    messageMax: "Message is too long!",

    // Settings / Profile
    usernameMin: "Username must be at least 2 characters",
    usernameMax: "Username must not be longer than 30 characters",
    bioMin: "Bio must be at least 4 characters",
    bioMax: "Bio must not be longer than 160 characters",
    urlInvalid: "Please enter a valid URL",
    passwordMin: "Password must be at least 8 characters",
  },
} as const;

export default messages;
