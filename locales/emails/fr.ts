/**
 * =============================================================================
 * EMAIL LOCALE — French (fr)
 * =============================================================================
 *
 * French translations for transactional email templates.
 * Structure must mirror en.ts exactly. See en.ts for variable documentation.
 *
 * @module locales/emails/fr
 * =============================================================================
 */

const messages = {
  /** E-mail de bienvenue envoyé après l'inscription */
  welcome: {
    subject: "Bienvenue sur {{appName}} ! 🎉",
    previewText: "Bienvenue ! Voici comment commencer.",
    heading: "Bienvenue sur {{appName}} ! 🎉",
    greeting: "Bonjour {{name}},",
    body: [
      "Merci de vous être inscrit ! Nous sommes ravis de vous accueillir. Votre compte est prêt à l'emploi.",
      "Voici comment commencer :",
    ],
    steps: [
      { number: 1, text: "Complétez votre profil" },
      { number: 2, text: "Explorez le tableau de bord" },
      { number: 3, text: "Découvrez nos fonctionnalités" },
    ],
    primaryCta: "Accéder au tableau de bord →",
    footer:
      "Si vous avez des questions, répondez simplement à cet e-mail — nous sommes toujours ravis de vous aider !",
    signOff: "Cordialement,\nL'équipe {{appName}}",
  },

  /** E-mail de réinitialisation de mot de passe */
  passwordReset: {
    subject: "Réinitialisez votre mot de passe {{appName}}",
    previewText: "Instructions de réinitialisation du mot de passe.",
    heading: "Réinitialisez votre mot de passe",
    greeting: "Bonjour {{name}},",
    body: [
      "Nous avons reçu une demande de réinitialisation de votre mot de passe. Si vous n'avez pas fait cette demande, vous pouvez ignorer cet e-mail.",
      "Cliquez sur le bouton ci-dessous pour définir un nouveau mot de passe. Ce lien expirera dans {{expiresIn}} minutes.",
    ],
    primaryCta: "Réinitialiser le mot de passe →",
    footer:
      "Si vous n'avez pas demandé de réinitialisation de mot de passe, ignorez cet e-mail ou contactez le support si vous avez des inquiétudes.",
    signOff: "L'équipe sécurité de {{appName}}",
  },

  /** Confirmation d'abonnement */
  subscriptionConfirmed: {
    subject: "Vous êtes maintenant sur {{appName}} {{planName}} ! 🚀",
    previewText: "Votre abonnement est actif. Voici ce qui est inclus.",
    heading: "Abonnement confirmé ! 🚀",
    greeting: "Bonjour {{name}},",
    body: [
      "Bonne nouvelle ! Votre abonnement {{planName}} est maintenant actif.",
      "Votre plan : {{planName}}\nFacturation : {{amount}}/{{interval}}\nProchaine date de facturation : {{nextBillingDate}}",
    ],
    steps: [
      { number: 1, text: "Toutes les fonctionnalités principales" },
      { number: 2, text: "Support prioritaire" },
      { number: 3, text: "Analyses avancées" },
      { number: 4, text: "Et bien plus encore..." },
    ],
    primaryCta: "Gérer l'abonnement →",
    footer:
      "Vous pouvez gérer votre abonnement, mettre à jour vos moyens de paiement ou annuler à tout moment depuis les paramètres de votre compte.",
    signOff: "Merci pour votre soutien !\nL'équipe {{appName}}",
  },

  /** Reçu de paiement */
  paymentReceipt: {
    subject: "Reçu de paiement de {{appName}}",
    previewText: "Votre paiement a été traité avec succès.",
    heading: "Reçu de paiement",
    greeting: "Bonjour {{name}},",
    body: [
      "Nous avons reçu votre paiement. Voici les détails :",
      "Montant : {{amount}}\nDate : {{date}}\nDescription : {{description}}\nFacture n° : {{invoiceNumber}}",
    ],
    primaryCta: "Voir le reçu →",
    footer: "Conservez cet e-mail pour vos archives.",
    signOff: "L'équipe facturation de {{appName}}",
  },

  /** Rappel d'expiration d'essai */
  trialExpiring: {
    subject: "Votre essai {{appName}} se termine dans {{daysLeft}} jours",
    previewText:
      "Ne perdez pas l'accès ! Passez au supérieur avant l'expiration de votre essai.",
    heading: "Votre essai se termine bientôt",
    greeting: "Bonjour {{name}},",
    body: [
      "Votre essai gratuit de {{planName}} se termine dans {{daysLeft}} jours ({{expirationDate}}).",
      "Pour conserver l'accès complet à toutes les fonctionnalités, passez à un plan payant avant l'expiration de votre essai.",
    ],
    steps: [
      { number: 1, text: "Conservez toutes vos données et paramètres" },
      {
        number: 2,
        text: "Continuez à utiliser les fonctionnalités premium",
      },
      { number: 3, text: "Débloquez le support prioritaire" },
    ],
    primaryCta: "Passer au supérieur →",
    secondaryCta: "Comparer les plans",
    footer:
      "Des questions sur la mise à niveau ? Répondez simplement à cet e-mail — nous sommes ravis de vous aider !",
    signOff: "L'équipe {{appName}}",
  },

  /** Notification admin du formulaire de contact */
  contactNotification: {
    subject: "Nouveau message du formulaire de contact",
    previewText: "Un nouveau message a été reçu via le formulaire de contact.",
    heading: "Nouveau message de contact",
    greeting: "Bonjour,",
    body: ["Un nouveau message a été soumis via le formulaire de contact."],
    footer:
      "Ceci est une notification automatique de votre formulaire de contact.",
    signOff: "Notifications {{appName}}",
  },

  /** E-mail de confirmation d'achat de produit numérique */
  purchaseConfirmation: {
    subject: "Votre achat {{appName}} — {{productName}}",
    previewText:
      "Votre achat est confirmé. Téléchargez vos fichiers ci-dessous.",
    heading: "Achat confirmé ! 🎉",
    greeting: "Bonjour {{name}},",
    body: [
      "Merci d'avoir acheté {{productName}} ! Votre paiement a été traité avec succès.",
      "Ce lien de téléchargement expire dans {{hours}} heures. Après cela, vous pouvez demander un nouveau lien depuis votre page de confirmation d'achat.",
    ],
    primaryCta: "Télécharger {{fileName}} →",
    footer:
      "Si vous avez des questions sur cet achat, répondez à cet e-mail ou contactez notre équipe de support.",
    signOff: "L'équipe {{appName}}",
  },

  /** E-mail de notification d'approbation de liste d'attente */
  waitlistApproved: {
    subject: "Vous êtes accepté ! Bienvenue sur {{appName}} 🎉",
    previewText: "Votre demande de liste d'attente a été approuvée !",
    heading: "Vous êtes approuvé ! 🎉",
    greeting: "Bonjour {{name}},",
    body: [
      "Bonne nouvelle ! Votre demande pour rejoindre la liste d'attente a été approuvée. Vous avez maintenant un accès complet pour créer votre compte et commencer à utiliser la plateforme.",
      "Cliquez sur le bouton ci-dessous pour vous connecter et commencer :",
    ],
    primaryCta: "Se connecter →",
    footer:
      "Si vous ne vous êtes pas inscrit à la liste d'attente, vous pouvez ignorer cet e-mail.",
    signOff: "Bienvenue à bord !\nL'équipe {{appName}}",
  },
} as const;

export default messages;
