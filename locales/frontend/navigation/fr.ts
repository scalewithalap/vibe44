/**
 * =============================================================================
 * FRONTEND LOCALE — Navigation (fr)
 * =============================================================================
 *
 * This module contains translations for navigation components:
 * - Pagination controls
 * - Command Palette (CMDK)
 *
 * @module locales/frontend/navigation/fr
 * =============================================================================
 */

const messages = {
  Pagination: {
    previous: "Précédent",
    next: "Suivant",
    morePages: "Plus de pages",
    previousLabel: "Aller à la page précédente",
    nextLabel: "Aller à la page suivante",
  },
  CommandPalette: {
    title: "Palette de commandes",
    description: "Rechercher une commande à exécuter...",
  },
} as const;

export default messages;
