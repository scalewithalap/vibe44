/**
 * =============================================================================
 * FRONTEND LOCALE — Form (fr)
 * =============================================================================
 *
 * This module contains translations for form validations:
 * - Field required messages
 * - Format validation (email, password)
 * - Length constraints
 *
 * @module locales/frontend/form/fr
 * =============================================================================
 */

const messages = {
  Validations: {
    required: "Ce champ est requis !",
    emailInvalid: "Adresse email invalide !",
    nameMin: "Le nom doit comporter au moins 2 caractères",
    nameTooLong: "Le nom est trop long",
    nameRequired: "Le nom est requis",
    usernameMin: "Le nom d'utilisateur doit comporter au moins 2 caractères",
    usernameRegex:
      "Le nom d'utilisateur ne peut contenir que des lettres, des chiffres et des tirets bas",
    websiteInvalid: "URL de site web invalide",
    descriptionTooLong: "La description est trop longue",
    emailRequired: "L'email est requis",
    passwordMin: "Le mot de passe doit comporter au moins 8 caractères",
    passwordRequired: "Le mot de passe est requis",
    projectNameMin: "Le nom du projet doit comporter au moins 2 caractères",
    projectNameRequired: "Le nom du projet est requis",
    projectDescTooLong: "La description du projet est trop longue",
    subjectMin: "Le sujet doit comporter au moins 5 caractères",
    subjectRequired: "Le sujet est requis",
    categoryRequired: "La catégorie est requise",
    priorityRequired: "La priorité est requise",
    messageMin: "Le message doit comporter au moins 10 caractères",
    messageRequired: "Le message est requis",
    messageTooLong: "Le message est trop long",
    ticketIdRequired: "L'ID du ticket est requis",
    ratingRequired: "La note est requise",
    commentTooLong: "Le commentaire est trop long",
    phoneTooShort: "Numéro de téléphone trop court",
    phoneTooLong: "Numéro de téléphone trop long",
    phoneInvalid: "Numéro de téléphone invalide",
  },
} as const;

export default messages;
