/**
 * =============================================================================
 * PROJECTS LOCALE (ES)
 * =============================================================================
 *
 * Spanish translations for project management.
 */

export const messages = {
  Projects: {
    serverActions: {
      featureDisabled: "La gestión de proyectos no está disponible",
      invalidInput: "Entrada inválida",
      unauthorized: "No autorizado",
      createError: "Error al crear el proyecto",
      notFound: "Proyecto no encontrado",
      updateError: "Error al actualizar el proyecto",
      deleteError: "Error al eliminar el proyecto",
      fetchError: "Error al obtener los proyectos",
      fetchSingleError: "Error al obtener el proyecto",
      projectLimitReached:
        "Has alcanzado el límite de proyectos de tu plan. Actualiza para crear más.",
    },
  },
} as const;

export default messages;
