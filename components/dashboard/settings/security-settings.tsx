/**
 * =============================================================================
 * SECURITY SETTINGS
 * =============================================================================
 *
 * UI Component.
 *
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
import { PasswordSettings } from "@/components/dashboard/settings/password-settings";

/**
 * Security Settings component.
 */
export function SecuritySettings() {
  return (
    <div className="space-y-4">
      <PasswordSettings />
      <MfaSettings />
      <PasskeySettings />
    </div>
  );
}
