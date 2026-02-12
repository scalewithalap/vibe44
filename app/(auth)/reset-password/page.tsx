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

import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    title: t("resetPasswordTitle"),
    description: t("resetPasswordDesc"),
  };
}

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
