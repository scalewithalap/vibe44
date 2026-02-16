/**
 * =============================================================================
 * SECURITY SETTINGS
 * =============================================================================
 *
 * UI Component.
 *
 * @see agentnative-frontend/SKILL.md for design system
 * =============================================================================
 */

"use client";

/**
 * =============================================================================
 * SECURITY SETTINGS COMPONENT
 * =============================================================================
 *
 * Wrapper that renders MFA and Passkey management sections
 * within the Settings → Security tab.
 * =============================================================================
 */

import { MfaSettings } from "@/components/dashboard/settings/mfa-settings";
import { PasskeySettings } from "@/components/dashboard/settings/passkey-settings";

/**
 * Security Settings component.
 */
export function SecuritySettings() {
  return (
    <div className="space-y-6">
      <MfaSettings />
      <PasskeySettings />
    </div>
  );
}
