/**
 * =============================================================================
 * LOGIN PAGE
 * =============================================================================
 *
 * Entry point for existing users.
 *
 * @see "@/components/auth/login-form" for the main form logic.
 */

import { LoginForm } from "@/components/auth/login-form";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    title: t("loginTitle"),
    description: t("loginDesc"),
  };
}

export default function LoginPage() {
  return <LoginForm />;
}
