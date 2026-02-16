/**
 * =============================================================================
 * ONBOARDING
 * =============================================================================
 *
 * Layout component for this route.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

/**
 * =============================================================================
 * ONBOARDING LAYOUT
 * =============================================================================
 *
 * Minimal layout for onboarding flow.
 * Now header-free as per user request (Step 62).
 * =============================================================================
 */

import * as React from "react";

interface OnboardingLayoutProps {
  children: React.ReactNode;
}

/**
 * Onboarding Layout component.
 */
export default function OnboardingLayout({ children }: OnboardingLayoutProps) {
  return (
    <div className="min-h-screen w-full">
      {/* Main content - Centered and clean */}
      <main className="flex min-h-screen font-body flex-col items-center justify-center">
        {children}
      </main>
    </div>
  );
}
