/**
 * =============================================================================
 * RESET PASSWORD PAGE
 * =============================================================================
 *
 * Final step in the password recovery flow where the user enters a new password.
 * Users arrive here via a magic link with a token.
 *
 * @see "@/components/auth/reset-password-form" for validation and submission.
 */

import { ResetPasswordForm } from "@/components/auth/forms/reset-password-form";
import { getTranslations } from "next-intl/server";
import { generatePageMetadata } from "@/lib/seo";

/**
 * Generate Metadata.
 */
export async function generateMetadata() {
  const t = await getTranslations("AuthHeader");
  return generatePageMetadata({
    title: t("resetPasswordTitle"),
    description: t("resetPasswordDesc"),
    noIndex: true,
  });
}

/**
 * Reset Password Page component.
 */
export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
