/**
 * =============================================================================
 * FORGOT PASSWORD PAGE
 * =============================================================================
 *
 * Request interface for password reset links.
 *
 * @see "@/components/auth/forgot-password-form" for email submission logic.
 */

import { ForgotPasswordForm } from "@/components/auth/forms/forgot-password-form";
import { getTranslations } from "next-intl/server";
import { generatePageMetadata } from "@/lib/seo";

/**
 * Generate Metadata.
 */
export async function generateMetadata() {
  const t = await getTranslations("AuthHeader");
  return generatePageMetadata({
    title: t("forgotPasswordTitle"),
    description: t("forgotPasswordDesc"),
    noIndex: true,
  });
}

/**
 * Forgot Password Page component.
 */
export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
