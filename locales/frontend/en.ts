/**
 * =============================================================================
 * FRONTEND LOCALE (en)
 * =============================================================================
 *
 * This is the main entry point for English translations.
 * It aggregates all domain-specific modules into a single object
 * compatible with next-intl.
 *
 * @module locales/frontend/en
 * =============================================================================
 */

import superAdmin from "./super-admin/en";
import auth from "./auth/en";
import billing from "./billing/en";
import common from "./common/en";
import dashboard from "./dashboard/en";
import form from "./form/en";
import legal from "./legal/en";
import marketing from "./marketing/en";
import navigation from "./navigation/en";
import pages from "./pages/en";
import projects from "./projects/en";
import authHead from "./auth/header/en";
import support from "./support/en";
import onboarding from "./onboarding/en";

const messages = {
  ...common,
  ...navigation,
  ...auth,
  ...billing,
  ...pages,
  ...projects,
  ...marketing,
  ...dashboard,
  ...superAdmin,
  ...legal,
  ...form,
  ...authHead,
  ...support,
  ...onboarding,
} as const;

export default messages;
