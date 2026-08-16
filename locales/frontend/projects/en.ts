/**
 * =============================================================================
 * PROJECTS LOCALE (EN)
 * =============================================================================
 *
 * English translations for project management.
 */

export const messages = {
  Projects: {
    serverActions: {
      featureDisabled: "Project management is not available",
      invalidInput: "Invalid input",
      unauthorized: "Unauthorized",
      createError: "Failed to create project",
      notFound: "Project not found",
      updateError: "Failed to update project",
      deleteError: "Failed to delete project",
      fetchError: "Failed to fetch projects",
      fetchSingleError: "Failed to fetch project",
      projectLimitReached:
        "You've reached the project limit for your plan. Please upgrade to create more.",
    },
  },
} as const;

export default messages;
