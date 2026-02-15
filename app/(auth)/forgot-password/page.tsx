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
import { generatePageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const t = await getTranslations("Metadata");
  return generatePageMetadata({
    title: t("forgotPasswordTitle"),
    description: t("forgotPasswordDesc"),
    noIndex: true,
  });
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
