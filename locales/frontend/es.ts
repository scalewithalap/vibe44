/**
 * =============================================================================
 * FRONTEND LOCALE (es)
 * =============================================================================
 *
 * This is the main entry point for Spanish translations.
 * It aggregates all domain-specific modules into a single object
 * compatible with next-intl.
 *
 * @module locales/frontend/es
 * =============================================================================
 */

import admin from "./admin/es";
import auth from "./auth/es";
import billing from "./billing/es";
import common from "./common/es";
import dashboard from "./dashboard/es";
import form from "./form/es";
import legal from "./legal/es";
import marketing from "./marketing/es";
import navigation from "./navigation/es";
import pages from "./pages/es";
import projects from "./projects/es";
import authHead from "./auth/header/es";
import support from "./support/es";
import onboarding from "./onboarding/es";

const messages = {
  ...common,
  ...navigation,
  ...auth,
  ...billing,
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
