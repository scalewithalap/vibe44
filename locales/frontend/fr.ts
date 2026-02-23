/**
 * =============================================================================
 * FRONTEND LOCALE (fr)
 * =============================================================================
 *
 * This is the main entry point for French translations.
 * It aggregates all domain-specific modules into a single object
 * compatible with next-intl.
 *
 * @module locales/frontend/fr
 * =============================================================================
 */

import admin from "./admin/fr";
import auth from "./auth/fr";
import billing from "./billing/fr";
import common from "./common/fr";
import dashboard from "./dashboard/fr";
import form from "./form/fr";
import legal from "./legal/fr";
import marketing from "./marketing/fr";
import navigation from "./navigation/fr";
import pages from "./pages/fr";
import projects from "./projects/fr";
import authHead from "./auth/header/fr";
import support from "./support/fr";
import onboarding from "./onboarding/fr";

const messages = {
  ...common,
  ...navigation,
  ...auth,
  ...pages,
  ...projects,
  ...marketing,
  ...dashboard,
  ...admin,
  ...legal,
  ...form,
  ...authHead,
  ...support,
  ...onboarding,
  Billing: {
    ...dashboard.Billing,
    ...billing.Billing,
  },
} as const;

export default messages;
