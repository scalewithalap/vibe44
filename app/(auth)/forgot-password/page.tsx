/**
 * =============================================================================
 * FORGOT PASSWORD PAGE
 * =============================================================================
 *
 * Request interface for password reset links.
 *
 * @see "@/components/auth/forgot-password-form" for email submission logic.
 */

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations("Metadata");

  return {
    title: t("forgotPasswordTitle"),
    description: t("forgotPasswordDesc"),
  };
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
