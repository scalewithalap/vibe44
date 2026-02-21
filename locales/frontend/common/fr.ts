/**
 * =============================================================================
 * FRONTEND LOCALE — Common (fr)
 * =============================================================================
 *
 * This module contains shared translations used across the application:
 * - Common actions (buttons, labels)
 * - Navigation elements (Sidebar, Navbar)
 * - Documentation UI (Docs)
 * - Error pages (NotFound, Error)
 * - Site structure (Footer)
 * - System pages (ApiDocs, SystemStatus)
 *
 * @module locales/frontend/common/fr
 * =============================================================================
 */

const messages = {
  Common: {
    getStarted: "Commencer",
    signUp: "S'inscrire",
    logIn: "Se connecter",
    submit: "Envoyer",
    cancel: "Annuler",
    save: "Enregistrer",
    delete: "Supprimer",
    edit: "Modifier",
    close: "Fermer",
    back: "Retour",
    next: "Suivant",
    copyCode: "Copier le code",
    loading: "Chargement...",
    error: "Une erreur est survenue",
    success: "Succès !",
    tryAgain: "Réessayer",
    viewAll: "Tout voir",
    logoAlt: "Logo {app_name}",
    previousSlide: "Diapositive précédente",
    nextSlide: "Diapositive suivante",
    openMenu: "Ouvrir le menu",
    changeLanguage: "Changer de langue",
    more: "Plus",
    pagination: "Pagination",
    breadcrumb: "Fil d'ariane",
    toggleSidebar: "Basculer la barre latérale",
    toggleTheme: "Changer de thème",
    saveChanges: "Enregistrer les modifications",

    Labels: {
      actions: "Actions",
      status: "Statut",
      date: "Date",
      email: "E-mail",
      user: "Utilisateur",
      category: "Catégorie",
      amount: "Montant",
      subject: "Sujet",
      slug: "Slug",
      preview: "Aperçu",
      published: "Publié",
      draft: "Brouillon",
    },
    Status: {
      success: "Succès",
      pending: "En attente",
      active: "Actif",
      failed: "Échoué",
      processing: "En cours",
      resolved: "Résolu",
    },
    Roles: {
      admin: "Administrateur",
      owner: "Propriétaire",
      member: "Membre",
      free: "Gratuit",
      superAdmin: "Super Admin",
    },
    errorGeneric: "Une erreur est survenue. Veuillez réessayer.",
  },
  serverErrors: {
    unauthorized: "Non autorisé",
    forbidden: "Interdit : Accès refusé",
    invalidInput: "Entrée invalide",
    adminRequired: "Accès administrateur requis",
    apiKeyLimit: "Maximum 10 clés API autorisées",
    apiKeyNotFound: "Clé API non trouvée",
    profileNotFound: "Profil non trouvé",
    checkoutFreeTier: "Impossible de créer le paiement pour le plan gratuit",
    noSubscription: "Aucun abonnement trouvé",
    priceNotConfigured: "Prix non configuré",
    checkoutCreateFailed: "Échec de la création de la session de paiement",
    portalCreateFailed: "Échec de la création du portail",
    csrfInvalid: "Jeton CSRF invalide",
    csrfRefresh: "Veuillez actualiser la page et réessayer.",
    notFound: "Non trouvé",
    generic: "Une erreur inattendue s'est produite",
    rateLimit: "Trop de requêtes. Veuillez réessayer plus tard.",
    invalidEmail: "Adresse email invalide",
    emailRegistered: "Email déjà enregistré",
    userNotFound: "Utilisateur introuvable",
    invalidFile: "Type de fichier invalide. Autorisé : {types}",
    fileTooLarge: "Fichier trop volumineux. Maximum {max} MB.",
    deleteFailed: "Échec de la suppression de l'élément",
    updateFailed: "Échec de la mise à jour de l'élément",
    createFailed: "Échec de la création de l'élément",
    fetchFailed: "Échec de la récupération des données",
    uploadFailed: "Échec du traitement du téléchargement",
    emailMismatch: "L'email de confirmation ne correspond pas",
    invalidRequest: "Requête invalide",
    generateUrlFailed: "Échec de la génération de l'URL de téléchargement",
    invoiceNotFound: "Facture non trouvée",
    generatePdfFailed: "Échec de la génération du PDF de la facture",
    documentNotFound: "Document non trouvé",
    publishFailed: "Échec de la publication du document",
    unpublishFailed: "Échec de la dépublication du document",
    invalidJson: "Charge utile JSON invalide",
    receiverNotConfigured: "Récepteur QStash non configuré",
    invalidSignature: "Non autorisé - Signature invalide",
    missingTaskType: "Type de tâche manquant dans la charge utile",
    unknownTaskType: "Type de tâche inconnu : {type}",
    taskFailed: "Échec de l'exécution de la tâche",
  },
  Time: {
    justNow: "À l'instant",
    minutesAgo: "il y a {count} min",
    hoursAgo: "il y a {count} heure{s}",
    daysAgo: "il y a {count} jour{s}",
    unknown: "Inconnu",
  },
  Error: {
    title: "Erreur du Tableau de Bord",
    description:
      "Nous n'avons pas pu charger cette section de votre tableau de bord.",
    fallback: "Une erreur inattendue s'est produite.",
    summary: "Résumé",
    tryAgain: "Réessayer",
  },
} as const;

export default messages;
