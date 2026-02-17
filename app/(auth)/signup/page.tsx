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
import { generatePageMetadata } from "@/lib/seo";

/**
 * Generate Metadata.
 */
export async function generateMetadata() {
  const t = await getTranslations("AuthHeader");
  return generatePageMetadata({
    title: t("signupTitle"),
    description: t("signupDesc"),
    noIndex: true,
  });
}

/**
 * Signup Page component.
 */
export default function SignupPage() {
  return <SignupForm />;
}
