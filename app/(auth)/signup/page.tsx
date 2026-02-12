/**
 * =============================================================================
 * SIGNUP PAGE - SPLIT SCREEN LAYOUT
 * =============================================================================
 *
 * Registration point for new users with a modern split-screen design.
 * Left side: Branding, headline, and testimonial
 * Right side: Signup form
 *
 * @see "@/components/auth/signup-form" for form logic and validation.
 */

import { SignupForm } from "@/components/auth/signup-form";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    title: t("signupTitle"),
    description: t("signupDesc"),
  };
}

export default function SignupPage() {
  return <SignupForm />;
}
