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
import common from "./common/fr";
import dashboard from "./dashboard/fr";
import form from "./form/fr";
import legal from "./legal/fr";
import marketing from "./marketing/fr";
import navigation from "./navigation/fr";
import pages from "./pages/fr";
import seo from "./seo/fr";
import support from "./support/fr";

const messages = {
  ...admin,
  ...auth,
  ...common,
  ...dashboard,
  ...form,
  ...legal,
  ...marketing,
  ...navigation,
  ...pages,
  ...seo,
  ...support,
} as const;

export default messages;
