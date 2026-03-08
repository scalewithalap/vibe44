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

import { SignupForm } from "@/components/auth/forms/signup-form";
import { WaitlistSignupForm } from "@/components/auth/forms/waitlist-signup-form";
import { getTranslations } from "next-intl/server";
import { generatePageMetadata } from "@/lib/seo";
import { isWaitlistEnabled } from "@/lib/config/app";

/**
 * Generate Metadata.
 */
export async function generateMetadata() {
  const t = await getTranslations(
    isWaitlistEnabled() ? "Waitlist" : "AuthHeader",
  );
  return generatePageMetadata({
    title: t(isWaitlistEnabled() ? "waitlistSignupTitle" : "signupTitle"),
    description: t(isWaitlistEnabled() ? "waitlistSignupDesc" : "signupDesc"),
    noIndex: true,
  });
}

/**
 * Signup Page component.
 */
export default function SignupPage() {
  if (isWaitlistEnabled()) {
    return <WaitlistSignupForm />;
  }
  return <SignupForm />;
}
