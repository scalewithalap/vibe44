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

import admin from "./admin/en";
import auth from "./auth/en";
import common from "./common/en";
import dashboard from "./dashboard/en";
import form from "./form/en";
import legal from "./legal/en";
import marketing from "./marketing/en";
import navigation from "./navigation/en";
import pages from "./pages/en";
import seo from "./seo/en";
import support from "./support/en";

const messages = {
  ...common,
  ...navigation,
  ...auth,
  ...pages,
  ...marketing,
  ...dashboard,
  ...admin,
  ...legal,
  ...form,
  ...seo,
  ...support,
} as const;

export default messages;
