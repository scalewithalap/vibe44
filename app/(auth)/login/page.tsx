/**
 * =============================================================================
 * LOGIN PAGE
 * =============================================================================
 *
 * Entry point for existing users.
 *
 * @see "@/components/auth/login-form" for the main form logic.
 */

import { LoginForm } from "@/components/auth/forms/login-form";
import { getTranslations } from "next-intl/server";
import { generatePageMetadata } from "@/lib/seo";

/**
 * Generate Metadata.
 */
export async function generateMetadata() {
  const t = await getTranslations("AuthHeader");
  return generatePageMetadata({
    title: t("loginTitle"),
    description: t("loginDesc"),
    noIndex: true,
  });
}

/**
 * Login Page component.
 */
export default function LoginPage() {
  return <LoginForm />;
}
