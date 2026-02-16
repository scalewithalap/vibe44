/**
 * =============================================================================
 * FRONTEND LOCALE — Pages (fr)
 * =============================================================================
 *
 * This module contains translations for specific public pages:
 * - Contact Page (Contact)
 * - Waitlist Page (Waitlist)
 * - Blog Pages (Blog)
 *
 * @module locales/frontend/pages/fr
 * =============================================================================
 */

const messages = {
  Contact: {
    title: "Contactez-nous",
    metaTitle: "Contactez-nous | {company}",
    metaDescription: "Contactez notre équipe pour du support ou des demandes.",
    description:
      "Vous avez une question ou un commentaire ? Nous aimerions vous entendre.",
    emailTitle: "Envoyez-nous un email",
    emailDesc: "Notre équipe amicale est là pour vous aider.",
    visitTitle: "Visitez-nous",
    visitDesc: "Venez dire bonjour à nos bureaux.",
    visitAddress: "100 Smith Street<br />Collingwood VIC 3066 AU",
    callTitle: "Appelez-nous",
    callDesc: "Lun-Ven de 8h à 17h.",
    nameLabel: "Votre nom",
    namePlaceholder: "Jean Dupont",
    emailLabel: "Email",
    emailPlaceholder: "vous@exemple.com",
    subjectLabel: "Sujet",
    subjectPlaceholder: "De quoi s'agit-il ?",
    messagePlaceholder: "Dites-nous ce que vous pensez...",
    submit: "Envoyer le message",
    success: "Message envoyé !",
    successDesc: "Merci de nous avoir contactés. Nous vous répondrons bientôt.",
    error: "Erreur lors de l'envoi du message. Veuillez réessayer.",
    errorGeneric: "Une erreur inattendue s'est produite. Veuillez réessayer.",
    sendTitle: "Envoyez-nous un message",
    sendDesc:
      "Vous avez une question ou une proposition ? Remplissez le formulaire ci-dessous.",
    sending: "Envoi...",
    submitting: "Envoi...",
    placeholders: {
      name: "Jean Dupont",
      firstName: "Jean",
      lastName: "Dupont",
      email: "jean@exemple.com",
      phone: "+1 (555) 000-0000",
      subject: "De quoi s'agit-il ?",
      message:
        "Dites-nous ce que vous pensez ou ce que vous avez besoin de savoir...",
    },
    messageLabel: "Message",
    labels: {
      name: "Nom",
      firstName: "Prénom",
      lastName: "Nom",
      email: "E-mail",
      phone: "Numéro de téléphone",
      subject: "Sujet",
      message: "Message",
    },
    agreeToTermsLabel: "J'accepte les",
    termsAndConditions: "Conditions Générales",
    agreeToTermsRequired: "Vous devez accepter les Conditions Générales",
    contactUsVia: "Contactez-nous via",
    servicesTitle: "Avec nos services, vous pouvez",
    services: {
      "0": "Améliorer l'utilisabilité de votre produit",
      "1": "Engager les utilisateurs à un niveau supérieur et surpasser vos concurrents",
      "2": "Réduire le temps d'intégration et améliorer les ventes",
      "3": "Équilibrer les besoins des utilisateurs avec vos objectifs commerciaux",
    },
    addresses: {
      usa: {
        country: "USA",
        line1: "280 W, 17th street",
        line2: "4th floor, Flat no: 407",
        line3: "New York, NY 10011",
      },
      india: {
        country: "Inde",
        line1: "508, 5th floor, B-wing",
        line2: "Lodha I-think Techno Campus",
        line3: "Kolshet Road, Thane West",
      },
    },
  },
  Waitlist: {
    title: "Rejoindre la liste d'attente",
    description: "Soyez le premier informé lors de notre lancement.",
    emailPlaceholder: "Entrez votre email",
    join: "Rejoindre la liste",
    joining: "Inscription...",
    success: "Vous êtes sur la liste !",
    successDesc: "Nous vous informerons dès le lancement.",
    addAnother: "Ajouter un autre email",
    errorJoin: "Erreur lors de l'inscription",
    errorGeneric: "Une erreur inattendue s'est produite. Veuillez réessayer.",
  },
  Blog: {
    title: "Blog",
    description:
      "Informations, tutoriels et mises à jour de l'équipe {company}.",
    noPosts: "Aucun article trouvé. Revenez bientôt !",
    readMore: "Lire la suite",
    back: "Retour au Blog",
    metaTitle: "Blog | {company}",
    metaDescription:
      "Informations, tutoriels et mises à jour de l'équipe {company}.",
    postNotFound: "Article non trouvé",
    backToBlog: "Retour au Blog",
  },
} as const;

export default messages;
