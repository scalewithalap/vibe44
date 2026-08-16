/**
 * =============================================================================
 * PROJECTS LOCALE (FR)
 * =============================================================================
 *
 * French translations for project management.
 */

export const messages = {
  Projects: {
    serverActions: {
      featureDisabled: "La gestion de projets n'est pas disponible",
      invalidInput: "Entrée invalide",
      unauthorized: "Non autorisé",
      createError: "Échec de la création du projet",
      notFound: "Projet introuvable",
      updateError: "Échec de la mise à jour du projet",
      deleteError: "Échec de la suppression du projet",
      fetchError: "Échec de la récupération des projets",
      fetchSingleError: "Échec de la récupération du projet",
      projectLimitReached:
        "Vous avez atteint la limite de projets de votre plan. Veuillez mettre à niveau pour en créer davantage.",
    },
  },
} as const;

export default messages;
